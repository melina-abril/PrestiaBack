import { Router } from 'express';
import { z } from 'zod';
import { parse } from '../../shared/http/validation.js';
import { contactHoneypotSchema, contactRequestSchema } from './contact.schemas.js';
import { contactService } from './contact.service.js';

export const contactRouter = Router();
const ipSchema = z.string().min(1);

/** POST /api/contacto: el campo trampa se descarta sin guardar ni validar los demás campos. */
contactRouter.post('/', async (req, res) => {
  const { web } = parse(contactHoneypotSchema, req.body);
  if (web?.trim()) {
    res.status(201).json(contactService.discardHoneypot());
    return;
  }

  const request = parse(contactRequestSchema, req.body);
  const ip = parse(ipSchema, req.ip ?? req.socket.remoteAddress ?? '');
  res.status(201).json(await contactService.create(request, ip));
});
