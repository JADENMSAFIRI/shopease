export const REACTION_TYPES = {
  HELPFUL: 1,
  FUNNY: 2,
  LOVE: 3,
  ANGRY: 4,
} as const;

export const REACTION_EMOJIS = {
  [REACTION_TYPES.HELPFUL]: '👍',
  [REACTION_TYPES.FUNNY]: '😄',
  [REACTION_TYPES.LOVE]: '❤️',
  [REACTION_TYPES.ANGRY]: '😠',
} as const;

export type ReactionType = typeof REACTION_TYPES[keyof typeof REACTION_TYPES];
