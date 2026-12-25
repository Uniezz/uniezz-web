import {
  Building2,
  ChartColumn,
  Coins,
  Flag,
  GraduationCap,
  MapPin,
  Megaphone,
  MessageCircle,
  Newspaper,
  ScrollText,
  ShieldCheck,
  Trophy,
  Users,
} from 'lucide-react';
import { type NavGroup, type NavItem, type WithRoles } from '@/@types';
import { can } from './roles';

// The web is for staff only; students use the mobile app. Each tool needs one of its permissions.
const MODERATION_NAV: NavItem[] = [
  {
    to: '/moderation',
    labelKey: 'moderation.reports',
    leftIcon: Flag,
    exact: true,
    permissions: ['reports', 'verifications', 'images', 'housing', 'faq'],
  },
  {
    to: '/moderation/dorms',
    labelKey: 'moderation.dorms',
    leftIcon: Building2,
    permissions: ['housing'],
  },
  {
    to: '/moderation/universities',
    labelKey: 'moderation.universities',
    leftIcon: GraduationCap,
    permissions: ['universities'],
  },
  {
    to: '/moderation/roles',
    labelKey: 'roles.title',
    leftIcon: ShieldCheck,
    permissions: ['roles'],
  },
  {
    to: '/moderation/stats',
    labelKey: 'stats.title',
    leftIcon: ChartColumn,
    permissions: ['audit'],
  },
  {
    to: '/moderation/log',
    labelKey: 'moderation.log',
    leftIcon: ScrollText,
    permissions: ['audit'],
  },
  {
    to: '/moderation/challenges',
    labelKey: 'moderation.challenges',
    leftIcon: Trophy,
    permissions: ['rewards'],
  },
  {
    to: '/moderation/coins',
    labelKey: 'coinAdmin.title',
    leftIcon: Coins,
    permissions: ['rewards'],
  },
  {
    to: '/moderation/campaigns',
    labelKey: 'campaigns.title',
    leftIcon: Megaphone,
    permissions: ['campaigns'],
  },
  {
    to: '/moderation/meetups',
    labelKey: 'meetups.title',
    leftIcon: MapPin,
    permissions: ['meetups'],
  },
];

const STUDENTS_NAV: NavItem = {
  to: '/connections/students',
  labelKey: 'app.students',
  leftIcon: Users,
};

const FEED_NAV: NavItem = { to: '/feed', labelKey: 'feed.title', leftIcon: Newspaper };

const CHAT_NAV: NavItem = { to: '/chat', labelKey: 'chat.title', leftIcon: MessageCircle };

/** The moderation tools the profile's role allows. */
export const moderationNav = (profile: WithRoles) =>
  MODERATION_NAV.filter(({ permissions = [] }) =>
    permissions.some((permission) => can(profile, permission)),
  );

/** `chatEnabled`: the `chat` feature flag. */
export const getNavigationGroups = (profile: WithRoles, chatEnabled: boolean): NavGroup[] => [
  { items: moderationNav(profile) },
  {
    section: 'people',
    items: chatEnabled ? [FEED_NAV, CHAT_NAV, STUDENTS_NAV] : [FEED_NAV, STUDENTS_NAV],
  },
];

// Selecting the current tab clears carried-over return paths and conversation filters.
export const RESET_TAB_SEARCH = {
  postFrom: undefined,
  chatType: undefined,
  conversationId: undefined,
};
