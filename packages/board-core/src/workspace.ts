import { type Store, Text } from '@blocksuite/store';
import { TestWorkspace } from '@blocksuite/store/test';
import {
  BroadcastChannelAwarenessSource,
  IndexedDBBlobSource,
  IndexedDBDocSource,
} from '@blocksuite/sync';
import { t } from '@thinkboard/i18n';

import { getThinkBoardStoreManager } from './extensions.js';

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

  dispose() {
    this.collection.dispose();
  }
}
