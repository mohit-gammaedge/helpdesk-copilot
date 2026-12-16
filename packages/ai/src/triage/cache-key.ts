import { createHash } from 'node:crypto';
import { TRIAGE_PROMPT_VERSION } from './prompt.js';

// "Refund  NAHI mila" aur "refund nahi mila" ek hi ticket maane jayenge
export function normalizeTicketText(subject: string, body: string) {
  return `${subject}\n${body}`.toLowerCase().replace(/\s+/g, ' ').trim();
}

export function triageCacheKey(subject: string, body: string, promptVersion = TRIAGE_PROMPT_VERSION) {
  const hash = createHash('sha256')
    .update(`${promptVersion}\n${normalizeTicketText(subject, body)}`)
    .digest('hex');
  return `triage:${hash}`;
}