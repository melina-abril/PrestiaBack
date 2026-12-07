import type { Timestamp } from 'firebase-admin/firestore';
import { db } from '../../config/database.js';
import type { ContactReason } from './contact.schemas.js';

export interface ContactMessageDocument {
  name: string;
  email: string;
  phone: string | null;
  reason: ContactReason;
  message: string;
  privacyAccepted: true;
  privacyAcceptedAt: Timestamp;
  ip: string;
  status: 'NUEVO';
  createdAt: Timestamp;
}

export type ContactMessage = ContactMessageDocument & { id: string };
export const CONTACT_MESSAGES_COLLECTION = { collectionName: 'contactMessages' } as const;

const collection = () => db.collection(CONTACT_MESSAGES_COLLECTION.collectionName);

export const contactRepository = {
  /** La consulta por IP evita depender de un índice compuesto que la base no declara. */
  async insertIfWithinRateLimit(id: string, document: ContactMessageDocument, since: number): Promise<boolean> {
    return db.runTransaction(async (transaction): Promise<boolean> => {
      const existing = await transaction.get(collection().where('ip', '==', document.ip));
      const recentCount = existing.docs.filter((snapshot): boolean => {
        const stored = snapshot.data() as ContactMessageDocument;
        return stored.createdAt.toMillis() >= since;
      }).length;
      if (recentCount >= 3) return false;
      transaction.create(collection().doc(id), document);
      return true;
    });
  },
};
