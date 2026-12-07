/** Casilla de atención. El envío externo de correo queda simulado hasta integrar un proveedor. */
export const contactInbox = process.env.CONTACT_INBOX?.trim() ?? '';
