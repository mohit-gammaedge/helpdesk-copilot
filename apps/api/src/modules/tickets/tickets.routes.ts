import { Router } from 'express';
import {
  CreateMessageSchema,
  CreateTicketSchema,
  ListTicketsQuerySchema,
  UpdateTicketSchema,
} from '@helpdesk/shared';
import { authenticate, requireRole } from '../../middlewares/auth.js';
import { validateBody } from '../../middlewares/validate.js';
import * as tickets from './tickets.service.js';

export const ticketsRouter = Router();

ticketsRouter.use(authenticate); // is router ke saare routes ke liye login zaroori

ticketsRouter.post('/', requireRole('customer'), validateBody(CreateTicketSchema), async (req, res) => {
  res.status(201).json(await tickets.createTicket(req.user!, req.body));
});

ticketsRouter.get('/stats', async (req, res) => {
  res.json(await tickets.ticketStats(req.user!));
});

ticketsRouter.get('/', async (req, res) => {
  // Express 5 mein req.query read-only hai, isliye yahin parse karte hain
  const query = ListTicketsQuerySchema.parse(req.query);
  res.json(await tickets.listTickets(req.user!, query));
});

ticketsRouter.get('/:id', async (req, res) => {
  res.json(await tickets.getTicket(req.user!, req.params.id));
});

// ticketsRouter.patch(
//   '/:id',
//   requireRole('agent', 'admin'),
//   validateBody(UpdateTicketSchema),
//   async (req, res) => {
//     res.json(await tickets.updateTicket(req.params.id, req.body));
//   },
// );

// ticketsRouter.post('/:id/messages', validateBody(CreateMessageSchema), async (req, res) => {
//   res.status(201).json(await tickets.addMessage(req.user!, req.params.id, req.body));
// });

ticketsRouter.patch(
  '/:id',
  requireRole('agent', 'admin'),
  validateBody(UpdateTicketSchema),
  async (req, res) => {
    const { id } = req.params as { id: string };
    res.json(await tickets.updateTicket(id, req.body));
  },
);

ticketsRouter.post('/:id/messages', validateBody(CreateMessageSchema), async (req, res) => {
  const { id } = req.params as { id: string };
  res.status(201).json(await tickets.addMessage(req.user!, id, req.body));
});

ticketsRouter.post('/:id/retriage', requireRole('agent', 'admin'), async (req, res) => {
  const { id } = req.params as { id: string };
  res.status(202).json(await tickets.retriageTicket(id));
});