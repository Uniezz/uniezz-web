import { ShieldCheck, Users } from 'lucide-react';
import { type NavGroup, type NavItem } from '@/@types';

// The web is for moderators and admins only; students use the mobile app.
export const STAFF_NAV: NavItem[] = [
  { to: '/moderation', labelKey: 'moderation.title', leftIcon: ShieldCheck },
  { to: '/connections/students', labelKey: 'app.students', leftIcon: Users },
];

export const NAV_GROUPS: NavGroup[] = [{ items: STAFF_NAV }];

// Selecting the current tab clears carried-over return paths and conversation filters.
export const RESET_TAB_SEARCH = {
  postFrom: undefined,
  chatType: undefined,
  conversationId: undefined,
};
