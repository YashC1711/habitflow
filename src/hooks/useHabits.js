import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from './useAuthContext';
import { BADGE_DEFINITIONS, XP_REWARDS } from '../lib/constants';
import { format, isToday, differenceInDays, subDays } from 'date-fns';
import toast from 'react-hot-toast';

export const useHabits = () => {
  const { user, refreshProfile } = useAuth();
  const [habits, setHabits] = useState([]);
  const [todayLogs, setTodayLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchHabits = useCallback(async () => {
    if (!user) return;
    const { data, error } = await supabase
      .from('habits')
      .select('*')
      .eq('user_id', user.id)
      .eq('is_archived', false)
      .order('order_index');
    if (!error) setHabits(data || []);
  }, [user]);

  const fetchTodayLogs = useCallback(async () => {
    if (!user) return;
    const today = format(new Date(), 'yyyy-MM-dd');
    const { data, error } = await supabase
      .from('habit_logs')
      .select('*')
      .eq('user_id', user.id)
      .eq('completed_date', today);
    if (!error) setTodayLogs(data || []);
  }, [user]);

  useEffect(() => {
    if (user) {
      setLoading(true);
      Promise.all([fetchHabits(), fetchTodayLogs()]).finally(() => setLoading(false));
    }
  }, [user, fetchHabits, fetchTodayLogs]);

  const isCompletedToday = (habitId) => todayLogs.some(l => l.habit_id === habitId);

  const toggleHabit = async (habitId) => {
    const today = format(new Date(), 'yyyy-MM-dd');
    const completed = isCompletedToday(habitId);

    if (completed) {
      const { error } = await supabase
        .from('habit_logs')
        .delete()
        .eq('habit_id', habitId)
        .eq('completed_date', today);
      if (!error) {
        setTodayLogs(prev => prev.filter(l => l.habit_id !== habitId));
        await updateStreak(habitId, false);
      }
    } else {
      const { data, error } = await supabase
        .from('habit_logs')
        .insert({ habit_id: habitId, user_id: user.id, completed_date: today })
        .select()
        .single();
      if (!error) {
        setTodayLogs(prev => [...prev, data]);
        await updateStreak(habitId, true);
        await awardXP(XP_REWARDS.complete_habit);
        await checkAndAwardBadges(habitId);
      }
    }
    await fetchHabits();
  };

  const updateStreak = async (habitId, increment) => {
    const habit = habits.find(h => h.id === habitId);
    if (!habit) return;

    if (increment) {
      // Check if yesterday was completed to continue streak
      const yesterday = format(subDays(new Date(), 1), 'yyyy-MM-dd');
      const { data } = await supabase
        .from('habit_logs')
        .select('id')
        .eq('habit_id', habitId)
        .eq('completed_date', yesterday)
        .single();

      const newStreak = data ? habit.current_streak + 1 : 1;
      const newLongest = Math.max(newStreak, habit.longest_streak);

      await supabase.from('habits').update({
        current_streak: newStreak,
        longest_streak: newLongest,
        total_completions: habit.total_completions + 1,
      }).eq('id', habitId);
    } else {
      await supabase.from('habits').update({ current_streak: Math.max(0, habit.current_streak - 1) }).eq('id', habitId);
    }
  };

  const awardXP = async (amount) => {
    await supabase.rpc('increment_xp', { user_id: user.id, amount });
    await refreshProfile();
  };

  const checkAndAwardBadges = async (habitId) => {
    await fetchHabits();
    const habit = habits.find(h => h.id === habitId);
    if (!habit) return;

    const streakMilestones = { 3: 'streak_3', 7: 'streak_7', 21: 'streak_21', 30: 'streak_30', 100: 'streak_100' };
    const currentStreak = habit.current_streak + 1;

    for (const [milestone, badgeType] of Object.entries(streakMilestones)) {
      if (currentStreak >= parseInt(milestone)) {
        await tryAwardBadge(badgeType, habitId);
      }
    }

    if (habit.total_completions === 0) await tryAwardBadge('first_completion', habitId);
    if (habits.filter(h => !h.is_archived).length >= 5) await tryAwardBadge('collector_5', null);
  };

  const tryAwardBadge = async (badgeType, habitId) => {
    const def = BADGE_DEFINITIONS.find(b => b.type === badgeType);
    if (!def) return;

    const { error } = await supabase.from('badges').insert({
      user_id: user.id,
      badge_type: badgeType,
      badge_name: def.name,
      badge_emoji: def.emoji,
      habit_id: habitId,
    }).select().single();

    if (!error) {
      toast.success(`🏆 Badge earned: ${def.emoji} ${def.name}!`, { duration: 4000 });
      await awardXP(def.xp);
    }
  };

  const createHabit = async (habitData) => {
    const { data, error } = await supabase
      .from('habits')
      .insert({ ...habitData, user_id: user.id, order_index: habits.length })
      .select()
      .single();
    if (!error) { setHabits(prev => [...prev, data]); return { data, error: null }; }
    return { data: null, error };
  };

  const updateHabit = async (habitId, updates) => {
    const { data, error } = await supabase.from('habits').update(updates).eq('id', habitId).select().single();
    if (!error) setHabits(prev => prev.map(h => h.id === habitId ? data : h));
    return { data, error };
  };

  const deleteHabit = async (habitId) => {
    const { error } = await supabase.from('habits').update({ is_archived: true }).eq('id', habitId);
    if (!error) setHabits(prev => prev.filter(h => h.id !== habitId));
    return { error };
  };

  const getLogsForRange = async (startDate, endDate) => {
    const { data, error } = await supabase
      .from('habit_logs')
      .select('*')
      .eq('user_id', user.id)
      .gte('completed_date', format(startDate, 'yyyy-MM-dd'))
      .lte('completed_date', format(endDate, 'yyyy-MM-dd'));
    return { data: data || [], error };
  };

  const todayProgress = habits.length > 0
    ? Math.round((todayLogs.length / habits.length) * 100)
    : 0;

  return {
    habits, todayLogs, loading, todayProgress,
    isCompletedToday, toggleHabit, createHabit, updateHabit, deleteHabit,
    fetchHabits, fetchTodayLogs, getLogsForRange,
  };
};
