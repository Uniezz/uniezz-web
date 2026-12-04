import { CircleHelp, Flag, Image, ScrollText, ShieldCheck, Trophy, Users } from 'lucide-react';
import { type NavGroup, type NavItem } from '@/@types';

// The web is for moderators and admins only; students use the mobile app.
const MODERATION_NAV: NavItem[] = [
  { to: '/moderation', labelKey: 'moderation.reports', leftIcon: Flag, exact: true },
  { to: '/moderation/images', labelKey: 'moderation.images', leftIcon: Image },
  { to: '/moderation/faq', labelKey: 'faq.title', leftIcon: CircleHelp },
];

const ADMIN_NAV: NavItem[] = [
  { to: '/moderation/moderators', labelKey: 'moderation.moderators', leftIcon: ShieldCheck },
  { to: '/moderation/log', labelKey: 'moderation.log', leftIcon: ScrollText },
  { to: '/moderation/challenges', labelKey: 'moderation.challenges', leftIcon: Trophy },
];

const STUDENTS_NAV: NavItem = {
  to: '/connections/students',
  labelKey: 'app.students',
  leftIcon: Users,
};

/** The moderation tools a moderator gets; an admin also gets the admin-only ones. */
export const moderationNav = (admin: boolean) =>
  admin ? [...MODERATION_NAV, ...ADMIN_NAV] : MODERATION_NAV;

export const getNavigationGroups = (admin: boolean): NavGroup[] => [
  { items: moderationNav(admin) },
  { section: 'students', items: [STUDENTS_NAV] },
];

// A phone has no sidebar: its tab bar opens moderation, whose tabs switch the tools.
export const BOTTOM_TABS: NavItem[] = [
  { to: '/moderation', labelKey: 'moderation.title', leftIcon: ShieldCheck },
  STUDENTS_NAV,
];

// Selecting the current tab clears carried-over return paths and conversation filters.
export const RESET_TAB_SEARCH = {
  postFrom: undefined,
  chatType: undefined,
  conversationId: undefined,
};
