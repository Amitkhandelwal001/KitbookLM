// Daily limits per user. Notes and podcasts are unlimited on purpose.
export const DAILY_LIMITS = {
  chat: { max: 50, label: 'AI chat messages' },
  video: { max: 10, label: 'video highlights' },
} as const;

// The daily count starts again at midnight in this time zone
export const LIMIT_TIME_ZONE = 'Asia/Kolkata';

// Longest reply GPT may write, in tokens (1 token is about 4 English characters)
export const MAX_REPLY_TOKENS = { chat: 1000, video: 2000 } as const;
