import { contactInbox } from '../../config/contact.js';
import { newId, nowTimestamp } from '../../shared/db/db-utils.js';
import { HttpError } from '../../shared/errors/http-errors.js';
import { contactRepository, type ContactMessageDocument } from './contact.repository.js';
import type { ContactRequest, ContactResponse } from './contact.schemas.js';

const confirmation: ContactResponse = { message: 'Hemos recibido tu mensaje.' };

/** La integración con el proveedor de correo es externa y permanece simulada. */
const notifyContactTeam = async (document: ContactMessageDocument): Promise<void> => {
  if (!contactInbox) throw new Error('CONTACT_INBOX no está configurada.');
  const subject = `[Contacto] ${document.reason} · ${document.name}`;
  // Sustituir por el proveedor de correo cuando esté disponible; no registrar el mensaje ni los datos personales.
  console.info('Envío de correo simulado:', { inbox: contactInbox, subject });
};

export const contactService = {
  async create(request: ContactRequest, ip: string): Promise<ContactResponse> {
    const now = nowTimestamp();
    const document: ContactMessageDocument = {
      name: request.name,
      email: request.email,
      phone: request.phone || null,
      reason: request.reason,
      message: request.message,
      privacyAccepted: true,
      privacyAcceptedAt: now,
      ip,
      status: 'NUEVO',
      createdAt: now,
    };

    const saved = await contactRepository.insertIfWithinRateLimit(newId(), document, Date.now() - 60 * 60 * 1000);
    if (!saved) {
      throw Reflect.construct(HttpError, [429, 'CONTACT_RATE_LIMIT', 'Puedes enviar hasta tres mensajes por hora. Inténtalo más tarde.']);
    }

    try {
      await notifyContactTeam(document);
    } catch (error: unknown) {
      console.error('No se pudo avisar al equipo de atención sobre un mensaje guardado.', error);
    }
    return confirmation;
  },

  discardHoneypot(): ContactResponse {
    return confirmation;
  },
};
