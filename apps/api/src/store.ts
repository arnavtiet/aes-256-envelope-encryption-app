import { TxSecureRecord } from '@repo/crypto';

// In-memory store
const store = new Map<string, TxSecureRecord>();

export const db = {
    save: (record: TxSecureRecord) => {
        store.set(record.id, record);
        return record;
    },
    get: (id: string) => {
        return store.get(id);
    }
};
