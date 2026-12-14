import { db } from '../firebase';
import { writeBatch } from 'firebase/firestore';

export const FIRESTORE_BATCH_LIMIT = 450;

/**
 * Commits an arbitrary list of `(batch) => void` Firestore write operations
 * in safe chunks below Firestore's 500-operation per-batch limit.
 */
export async function commitOperationsInChunks(operations = []) {
  if (!Array.isArray(operations) || operations.length === 0) return;
  for (let i = 0; i < operations.length; i += FIRESTORE_BATCH_LIMIT) {
    const batch = writeBatch(db);
    operations.slice(i, i + FIRESTORE_BATCH_LIMIT).forEach((op) => op(batch));
    await batch.commit();
  }
}
