export const THINKBOARD_BACKUP_FORMAT = 'thinkboard-backup' as const;
export const THINKBOARD_BACKUP_VERSION = 1 as const;

export interface ThinkBoardBlobEntry {
  type: string;
  dataBase64: string;
}

export interface ThinkBoardBoardBackupEntry {
  originalId: string;
  title: string;
  createDate: number;
  yjsUpdateBase64: string;
}

export interface ThinkBoardBackupFile {
  format: typeof THINKBOARD_BACKUP_FORMAT;
  version: typeof THINKBOARD_BACKUP_VERSION;
  kind: 'board' | 'workspace';
  exportedAt: string;
  app: 'ThinkBoard';
  boards: ThinkBoardBoardBackupEntry[];
  blobs: Record<string, ThinkBoardBlobEntry>;
}

export function bytesToBase64(bytes: Uint8Array): string {
  const CHUNK = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += CHUNK) {
    binary += String.fromCharCode(...bytes.subarray(i, i + CHUNK));
  }
  return btoa(binary);
}

export function base64ToBytes(b64: string): Uint8Array {
  const binary = atob(b64);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    out[i] = binary.charCodeAt(i);
  }
  return out;
}

export function parseThinkBoardBackup(raw: string): ThinkBoardBackupFile {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error('INVALID_JSON');
  }

  if (!parsed || typeof parsed !== 'object') {
    throw new Error('INVALID_FORMAT');
  }
  const obj = parsed as Record<string, unknown>;
  if (
    obj.format !== THINKBOARD_BACKUP_FORMAT ||
    obj.version !== THINKBOARD_BACKUP_VERSION ||
    !Array.isArray(obj.boards) ||
    obj.boards.length === 0
  ) {
    throw new Error('UNSUPPORTED_BACKUP');
  }

  const boards: ThinkBoardBoardBackupEntry[] = [];
  for (const item of obj.boards) {
    if (!item || typeof item !== 'object') throw new Error('INVALID_BOARD_ENTRY');
    const b = item as Record<string, unknown>;
    if (typeof b.yjsUpdateBase64 !== 'string' || !b.yjsUpdateBase64) {
      throw new Error('MISSING_BOARD_DATA');
    }
    boards.push({
      originalId: typeof b.originalId === 'string' ? b.originalId : '',
      title: typeof b.title === 'string' && b.title.trim() ? b.title.trim() : 'Untitled Board',
      createDate: typeof b.createDate === 'number' ? b.createDate : Date.now(),
      yjsUpdateBase64: b.yjsUpdateBase64,
    });
  }

  const blobs: Record<string, ThinkBoardBlobEntry> = {};
  if (obj.blobs && typeof obj.blobs === 'object') {
    for (const [key, val] of Object.entries(obj.blobs as Record<string, unknown>)) {
      if (
        val &&
        typeof val === 'object' &&
        typeof (val as Record<string, unknown>).dataBase64 === 'string'
      ) {
        const entry = val as Record<string, unknown>;
        blobs[key] = {
          type:
            typeof entry.type === 'string'
              ? entry.type
              : 'application/octet-stream',
          dataBase64: entry.dataBase64 as string,
        };
      }
    }
  }

  return {
    format: THINKBOARD_BACKUP_FORMAT,
    version: THINKBOARD_BACKUP_VERSION,
    kind: obj.kind === 'workspace' ? 'workspace' : 'board',
    exportedAt:
      typeof obj.exportedAt === 'string'
        ? obj.exportedAt
        : new Date().toISOString(),
    app: 'ThinkBoard',
    boards,
    blobs,
  };
}
