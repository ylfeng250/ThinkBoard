import { type Store, Text } from '@blocksuite/store';
import { TestWorkspace } from '@blocksuite/store/test';
import {
  BroadcastChannelAwarenessSource,
  IndexedDBBlobSource,
  IndexedDBDocSource,
} from '@blocksuite/sync';
import { t } from '@thinkboard/i18n';
import * as Y from 'yjs';

import {
  base64ToBytes,
  bytesToBase64,
  parseThinkBoardBackup,
  THINKBOARD_BACKUP_FORMAT,
  THINKBOARD_BACKUP_VERSION,
  type ThinkBoardBackupFile,
  type ThinkBoardBlobEntry,
  type ThinkBoardBoardBackupEntry,
} from './backup.js';
import { getThinkBoardStoreManager } from './extensions.js';
import { isParadigmBoardId } from './templates/index.js';

export type BoardMeta = {
  id: string;
  title: string;
  createDate: number;
};

const DB_NAME = 'thinkboard-workspace-v1';

async function waitFor<T>(
  fn: () => T | null | undefined,
  timeout = 3000
): Promise<T | null> {
  const start = performance.now();
  while (performance.now() - start < timeout) {
    const val = fn();
    if (val) return val;
    await new Promise(r => setTimeout(r, 25));
  }
  return null;
}

export class ThinkBoardWorkspace {
  readonly collection: TestWorkspace;

  constructor(dbName = DB_NAME) {
    const storeManager = getThinkBoardStoreManager();
    this.collection = new TestWorkspace({
      id: dbName,
      docSources: { main: new IndexedDBDocSource(dbName) },
      blobSources: { main: new IndexedDBBlobSource(dbName) },
      awarenessSources: [new BroadcastChannelAwarenessSource(dbName)],
    });
    this.collection.storeExtensions = storeManager.get('store');
  }

  async init() {
    this.collection.start();
    await this.collection.waitForSynced();
    this.collection.meta.initialize();
  }

  listBoards(): BoardMeta[] {
    return this.collection.meta.docMetas
      .map(m => ({
        id: m.id,
        title: m.title || t('common.untitledBoard'),
        createDate: m.createDate || Date.now(),
      }))
      .sort((a, b) => a.createDate - b.createDate);
  }

  async createBoard(title: string, id?: string): Promise<{ meta: BoardMeta; store: Store }> {
    const doc = this.collection.createDoc(id);
    this.collection.meta.setDocMeta(doc.id, {
      title,
      createDate: Date.now(),
    });
    const store = doc.getStore({ id: doc.id });
    store.load(() => {
      const rootId = store.addBlock('affine:page', {
        title: new Text(title),
      });
      store.addBlock('affine:surface', {}, rootId);
    });
    store.resetHistory();
    await this.collection.waitForSynced();
    return {
      meta: {
        id: doc.id,
        title,
        createDate: Date.now(),
      },
      store,
    };
  }

  async openBoard(id: string): Promise<Store | null> {
    const doc = this.collection.getDoc(id);
    if (!doc) return null;
    const store = doc.getStore({ id });
    store.load();
    await this.collection.waitForSynced();
    await waitFor(() => store.root, 2500);
    if (!store.root) {
      const meta = this.collection.meta.getDocMeta(id);
      const rootId = store.addBlock('affine:page', {
        title: new Text(meta?.title || t('common.untitledBoard')),
      });
      store.addBlock('affine:surface', {}, rootId);
    }
    return store;
  }

  renameBoard(id: string, title: string) {
    this.collection.meta.setDocMeta(id, { title });
    const doc = this.collection.getDoc(id);
    const store = doc?.getStore({ id });
    if (store?.root) {
      const rootModel = store.root as any;
      if (rootModel.props?.title?.replace) {
        const cur = rootModel.props.title.toString();
        if (cur !== title) {
          rootModel.props.title.replace(0, cur.length, title);
        }
      }
    }
  }

  deleteBoard(id: string) {
    this.collection.removeDoc(id);
  }

  private collectBlobIdsFromStore(store: Store): string[] {
    const ids = new Set<string>();
    for (const flavour of ['affine:image', 'affine:attachment']) {
      for (const block of store.getBlocksByFlavour(flavour)) {
        const sourceId = (block.model as any)?.props?.sourceId;
        if (typeof sourceId === 'string' && sourceId) {
          ids.add(sourceId);
        }
      }
    }
    return [...ids];
  }

  private async readBlobsMap(
    blobIds: Iterable<string>
  ): Promise<Record<string, ThinkBoardBlobEntry>> {
    const blobs: Record<string, ThinkBoardBlobEntry> = {};
    for (const key of blobIds) {
      try {
        const blob = await this.collection.blobSync.get(key);
        if (!blob) continue;
        const buf = new Uint8Array(await blob.arrayBuffer());
        blobs[key] = {
          type: blob.type || 'application/octet-stream',
          dataBase64: bytesToBase64(buf),
        };
      } catch {
        // skip unreadable blob
      }
    }
    return blobs;
  }

  /**
   * Export a single board losslessly (full Yjs CRDT state + referenced binary blobs).
   */
  async exportBoardBackup(id: string): Promise<ThinkBoardBackupFile> {
    const store = await this.openBoard(id);
    if (!store) throw new Error(`Board not found: ${id}`);
    const doc = this.collection.getDoc(id);
    if (!doc) throw new Error(`Doc not found: ${id}`);

    const meta = this.collection.meta.getDocMeta(id);
    const title = meta?.title || t('common.untitledBoard');
    const update = Y.encodeStateAsUpdate(doc.spaceDoc);
    const blobIds = this.collectBlobIdsFromStore(store);
    const blobs = await this.readBlobsMap(blobIds);

    return {
      format: THINKBOARD_BACKUP_FORMAT,
      version: THINKBOARD_BACKUP_VERSION,
      kind: 'board',
      exportedAt: new Date().toISOString(),
      app: 'ThinkBoard',
      boards: [
        {
          originalId: id,
          title,
          createDate: meta?.createDate || Date.now(),
          yjsUpdateBase64: bytesToBase64(update),
        },
      ],
      blobs,
    };
  }

  /**
   * Export all user boards and populated paradigm boards into one portable backup file.
   */
  async exportWorkspaceBackup(): Promise<ThinkBoardBackupFile> {
    const allMetas = this.listBoards();
    const entries: ThinkBoardBoardBackupEntry[] = [];
    const blobIdSet = new Set<string>();

    for (const meta of allMetas) {
      const store = await this.openBoard(meta.id);
      const doc = this.collection.getDoc(meta.id);
      if (!store || !doc) continue;

      // Skip un-opened paradigm boards that only contain empty page+surface shells
      if (isParadigmBoardId(meta.id)) {
        const hasBlocks =
          store.getBlocksByFlavour('affine:note').length > 0 ||
          store.getBlocksByFlavour('affine:frame').length > 0 ||
          store.getBlocksByFlavour('affine:bookmark').length > 0 ||
          store.getBlocksByFlavour('affine:embed-html').length > 0 ||
          store.getBlocksByFlavour('affine:image').length > 0;
        if (!hasBlocks) continue;
      }

      for (const bid of this.collectBlobIdsFromStore(store)) {
        blobIdSet.add(bid);
      }

      const update = Y.encodeStateAsUpdate(doc.spaceDoc);
      entries.push({
        originalId: meta.id,
        title: meta.title,
        createDate: meta.createDate,
        yjsUpdateBase64: bytesToBase64(update),
      });
    }

    const blobs = await this.readBlobsMap(blobIdSet);
    return {
      format: THINKBOARD_BACKUP_FORMAT,
      version: THINKBOARD_BACKUP_VERSION,
      kind: 'workspace',
      exportedAt: new Date().toISOString(),
      app: 'ThinkBoard',
      boards: entries,
      blobs,
    };
  }

  /**
   * Restore one or more boards from a `.thinkboard.json` backup file (non-destructive).
   */
  async importBackup(rawJson: string): Promise<{
    kind: 'board' | 'workspace';
    restored: BoardMeta[];
    blobCount: number;
  }> {
    const backup = parseThinkBoardBackup(rawJson);

    // 1. Restore referenced binary blobs first so images/attachments render immediately
    let blobCount = 0;
    for (const [key, entry] of Object.entries(backup.blobs)) {
      const bytes = base64ToBytes(entry.dataBase64);
      const blob = new Blob([bytes.buffer as ArrayBuffer], { type: entry.type });
      await this.collection.blobSync.set(key, blob);
      blobCount += 1;
    }

    // 2. Restore each board as a new independent doc in IndexedDB
    const restored: BoardMeta[] = [];
    for (const entry of backup.boards) {
      const bytes = base64ToBytes(entry.yjsUpdateBase64);
      const doc = this.collection.createDoc();
      const createDate = Date.now();
      this.collection.meta.setDocMeta(doc.id, {
        title: entry.title,
        createDate,
      });

      const store = doc.getStore({ id: doc.id });
      store.load(() => {
        Y.applyUpdate(doc.spaceDoc, bytes);
      });
      store.resetHistory();

      restored.push({
        id: doc.id,
        title: entry.title,
        createDate,
      });
    }

    await this.collection.waitForSynced();
    return {
      kind: backup.kind,
      restored,
      blobCount,
    };
  }

  dispose() {
    this.collection.dispose();
  }
}
