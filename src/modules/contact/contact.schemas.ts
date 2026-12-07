import { z } from 'zod';

export const CONTACT_REASONS = ['DUDA_COMPARADOR', 'DATOS_PERSONALES', 'ENTIDAD', 'OTRO'] as const;
export type ContactReason = (typeof CONTACT_REASONS)[number];

/** Se comprueba antes que el resto del formulario para descartar envíos automatizados. */
export const contactHoneypotSchema = z.object({
  web: z.string().optional(),
});

export const contactRequestSchema = z.object({
  name: z.string({ error: 'Ingresa tu nombre.' }).trim().min(2, 'Usa al menos 2 caracteres.').max(60, 'Usa hasta 60 caracteres.'),
  email: z.email({ error: 'Ingresa un correo válido.' }),
  phone: z.union([z.literal(''), z.string().regex(/^\+?[0-9]{9,15}$/, 'Ingresa entre 9 y 15 dígitos, con + inicial opcional.')]).optional(),
  reason: z.enum(CONTACT_REASONS, { error: 'Selecciona un motivo válido.' }),
  message: z.string({ error: 'Ingresa un mensaje.' }).trim().min(20, 'Usa al menos 20 caracteres.').max(1000, 'Usa hasta 1.000 caracteres.'),
  privacyAccepted: z.literal(true, { error: 'Acepta la política de privacidad.' }),
  web: z.string().optional(),
});
export type ContactRequest = z.output<typeof contactRequestSchema>;

export interface ContactResponse {
  message: string;
}
