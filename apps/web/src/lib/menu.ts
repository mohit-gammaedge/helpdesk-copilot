import {
  Activity, Archive, BookOpen, CircleCheck, Inbox, LayoutDashboard, Loader, Ticket, User,
  type LucideIcon,
} from 'lucide-react';
import type { Role } from '../types';

export type MenuItem = { label: string; to: string; icon: LucideIcon; roles: Role[]; badge?: string };
export type MenuSection = { title: string; items: MenuItem[] };

const all: Role[] = ['customer', 'agent', 'admin'];
const staff: Role[] = ['agent', 'admin'];

export const menu: MenuSection[] = [
  {
    title: 'Menu',
    items: [{ label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard, roles: all }],
  },
  {
    title: 'Tickets',
    items: [
      { label: 'My Tickets', to: '/tickets', icon: Ticket, roles: ['customer'] },
      { label: 'All Tickets', to: '/tickets', icon: Ticket, roles: staff },
      { label: 'Open', to: '/tickets/open', icon: Inbox, roles: all },
      { label: 'In Progress', to: '/tickets/in-progress', icon: Loader, roles: all },
      { label: 'Resolved', to: '/tickets/resolved', icon: CircleCheck, roles: all },
      { label: 'Closed', to: '/tickets/closed', icon: Archive, roles: all },
    ],
  },
  {
    title: 'Support',
    items: [
      // { label: 'Knowledge Base', to: '/knowledge-base', icon: BookOpen, roles: staff, badge: 'Soon' },
            { label: 'Knowledge Base', to: '/knowledge-base', icon: BookOpen, roles: staff },
      { label: 'Analytics', to: '/analytics', icon: Activity, roles: ['admin'], badge: 'Soon' },
    ],
  },
  {
    title: 'Account',
    items: [{ label: 'Profile', to: '/profile', icon: User, roles: all }],
  },
];