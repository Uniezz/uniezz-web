import {
  CircleHelp,
  Flag,
  Image,
  MessageCircle,
  ScrollText,
  ShieldCheck,
  Trophy,
  Users,
} from 'lucide-react';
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

const CHAT_NAV: NavItem = { to: '/chat', labelKey: 'chat.title', leftIcon: MessageCircle };

/** The moderation tools a moderator gets; an admin also gets the admin-only ones. */
export const moderationNav = (admin: boolean) =>
  admin ? [...MODERATION_NAV, ...ADMIN_NAV] : MODERATION_NAV;

/** `chatEnabled`: the `chat` feature flag. */
export const getNavigationGroups = (admin: boolean, chatEnabled: boolean): NavGroup[] => [
  { items: moderationNav(admin) },
  { section: 'people', items: chatEnabled ? [CHAT_NAV, STUDENTS_NAV] : [STUDENTS_NAV] },
];

// A phone has no sidebar: its tab bar opens moderation, whose tabs switch the tools.
export const getBottomTabs = (chatEnabled: boolean): NavItem[] => [
  { to: '/moderation', labelKey: 'moderation.title', leftIcon: ShieldCheck },
  ...(chatEnabled ? [CHAT_NAV] : []),
  STUDENTS_NAV,
];

// Selecting the current tab clears carried-over return paths and conversation filters.
export const RESET_TAB_SEARCH = {
  postFrom: undefined,
  chatType: undefined,
  conversationId: undefined,
};
