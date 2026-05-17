export const CATEGORIES = [
  { id: 'health', label: 'Health', emoji: '💪', color: '#22c55e' },
  { id: 'mindfulness', label: 'Mindfulness', emoji: '🧘', color: '#8b5cf6' },
  { id: 'learning', label: 'Learning', emoji: '📚', color: '#3b82f6' },
  { id: 'fitness', label: 'Fitness', emoji: '🏃', color: '#f97316' },
  { id: 'nutrition', label: 'Nutrition', emoji: '🥗', color: '#84cc16' },
  { id: 'sleep', label: 'Sleep', emoji: '😴', color: '#06b6d4' },
  { id: 'social', label: 'Social', emoji: '🤝', color: '#ec4899' },
  { id: 'creativity', label: 'Creativity', emoji: '🎨', color: '#f59e0b' },
  { id: 'finance', label: 'Finance', emoji: '💰', color: '#10b981' },
  { id: 'general', label: 'General', emoji: '⭐', color: '#6366f1' },
];

export const BADGE_DEFINITIONS = [
  { type: 'first_completion', name: 'First Step', emoji: '🌱', description: 'Complete your first habit', xp: 50 },
  { type: 'streak_3', name: 'On a Roll', emoji: '🔥', description: '3-day streak', xp: 100 },
  { type: 'streak_7', name: 'Week Warrior', emoji: '⚡', description: '7-day streak', xp: 250 },
  { type: 'streak_21', name: 'Habit Formed', emoji: '💎', description: '21-day streak', xp: 500 },
  { type: 'streak_30', name: 'Monthly Master', emoji: '👑', description: '30-day streak', xp: 1000 },
  { type: 'streak_100', name: 'Century Club', emoji: '🏆', description: '100-day streak', xp: 5000 },
  { type: 'perfect_week', name: 'Perfect Week', emoji: '🌟', description: 'Complete all habits for 7 days', xp: 300 },
  { type: 'early_bird', name: 'Early Bird', emoji: '🌅', description: 'Complete a habit before 8 AM', xp: 150 },
  { type: 'collector_5', name: 'Habit Collector', emoji: '🎯', description: 'Track 5 habits simultaneously', xp: 200 },
  { type: 'social_butterfly', name: 'Social Butterfly', emoji: '🦋', description: 'Add your first friend', xp: 100 },
];

export const LEVEL_THRESHOLDS = [
  0, 100, 250, 500, 1000, 2000, 3500, 5500, 8000, 11000, 15000,
  20000, 26000, 33000, 41000, 50000, 60000, 71000, 83000, 96000, 110000
];

export const getLevelFromXP = (xp) => {
  let level = 1;
  for (let i = 0; i < LEVEL_THRESHOLDS.length; i++) {
    if (xp >= LEVEL_THRESHOLDS[i]) level = i + 1;
    else break;
  }
  return Math.min(level, 20);
};

export const getXPForNextLevel = (level) => LEVEL_THRESHOLDS[Math.min(level, 19)];
export const getXPForCurrentLevel = (level) => LEVEL_THRESHOLDS[Math.max(level - 1, 0)];

export const LEVEL_TITLES = [
  '', 'Seedling', 'Sprout', 'Sapling', 'Explorer', 'Achiever',
  'Warrior', 'Champion', 'Legend', 'Titan', 'Master',
  'Grandmaster', 'Sage', 'Elite', 'Mythic', 'Divine',
  'Celestial', 'Eternal', 'Immortal', 'Transcendent', 'Ascendant'
];

export const XP_REWARDS = {
  complete_habit: 20,
  perfect_day: 50,
  streak_bonus_7: 30,
  streak_bonus_30: 100,
};

export const HABIT_EMOJIS = [
  '💪', '🏃', '🧘', '📚', '🥗', '😴', '💧', '🎨', '🎸', '🎯',
  '🌱', '🏊', '🚴', '🧠', '✍️', '🎵', '🌞', '❤️', '🧹', '💻',
  '📝', '🍎', '☕', '🌿', '🏋️', '🤸', '🧗', '🎭', '🌊', '⭐',
];

export const HABIT_COLORS = [
  '#ef4444', '#f97316', '#f59e0b', '#eab308', '#84cc16', '#22c55e',
  '#10b981', '#06b6d4', '#3b82f6', '#6366f1', '#8b5cf6', '#a855f7',
  '#ec4899', '#f43f5e', '#14b8a6', '#0ea5e9',
];
