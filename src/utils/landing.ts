export const LANDING_FAQ_KEYS = ['faqOne', 'faqTwo', 'faqThree'] as const;

// Targets and rewards mirror the backend: 3 likes, 1 reply, 1 post pay 10 coins a day.
export const LANDING_QUESTS = [
  { key: 'questLike', progress: '3/3', done: true },
  { key: 'questReply', progress: '1/1', done: true },
  { key: 'questPost', progress: '0/1', done: false },
] as const;

export const LANDING_MOTION_QUERY =
  '(min-height: 640px) and (prefers-reduced-motion: no-preference)';
