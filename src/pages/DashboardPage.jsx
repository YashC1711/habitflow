import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { format, subDays, startOfWeek, eachDayOfInterval, isSameDay, startOfMonth, endOfMonth, eachWeekOfInterval } from 'date-fns';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Flame, Trophy, Target, TrendingUp, Star, Zap } from 'lucide-react';
import { useAuth } from '../hooks/useAuthContext';
import { useHabits } from '../hooks/useHabits';
import { getLevelFromXP, getXPForNextLevel, getXPForCurrentLevel, LEVEL_TITLES } from '../lib/constants';

const ProgressRing = ({ progress, size = 120, strokeWidth = 10, color = '#6366f1' }) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (progress / 100) * circumference;

  return (
    <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
      <circle cx={size/2} cy={size/2} r={radius} stroke="rgba(255,255,255,0.06)" strokeWidth={strokeWidth} fill="none"/>
      <circle cx={size/2} cy={size/2} r={radius} stroke={color} strokeWidth={strokeWidth} fill="none"
        strokeDasharray={circumference} strokeDashoffset={offset}
        strokeLinecap="round" style={{ transition: 'stroke-dashoffset 0.8s cubic-bezier(0.4,0,0.2,1)' }}
      />
    </svg>
  );
};

const StatCard = ({ icon: Icon, label, value, color, delay = 0 }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
    transition={{ delay, duration: 0.4 }}
    className="card"
    style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: 16 }}
  >
    <div style={{
      width: 48, height: 48, borderRadius: 12, background: `${color}20`,
      display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
    }}>
      <Icon size={22} color={color} />
    </div>
    <div>
      <div style={{ fontSize: 24, fontWeight: 800, fontFamily: 'var(--font-display)', color: 'var(--text-primary)' }}>{value}</div>
      <div style={{ fontSize: 13, color: 'var(--text-secondary)', fontWeight: 500 }}>{label}</div>
    </div>
  </motion.div>
);

const WeeklyChart = ({ getLogsForRange, habits }) => {
  const [data, setData] = useState([]);

  useEffect(() => {
    const load = async () => {
      const end = new Date();
      const start = subDays(end, 6);
      const { data: logs } = await getLogsForRange(start, end);
      const days = eachDayOfInterval({ start, end });
      const chartData = days.map(day => {
        const dayLogs = logs.filter(l => l.completed_date === format(day, 'yyyy-MM-dd'));
        return {
          name: format(day, 'EEE'),
          completed: dayLogs.length,
          total: habits.length,
          rate: habits.length > 0 ? Math.round((dayLogs.length / habits.length) * 100) : 0,
          isToday: isSameDay(day, new Date()),
        };
      });
      setData(chartData);
    };
    if (habits.length > 0) load();
  }, [habits, getLogsForRange]);

  const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
      <div className="card" style={{ padding: '10px 14px', fontSize: 13 }}>
        <div style={{ fontWeight: 700, marginBottom: 4 }}>{label}</div>
        <div style={{ color: 'var(--accent-light)' }}>{payload[0]?.value}% completion</div>
        <div style={{ color: 'var(--text-muted)' }}>{payload[0]?.payload?.completed}/{payload[0]?.payload?.total} habits</div>
      </div>
    );
  };

  return (
    <div className="card" style={{ padding: '24px' }}>
      <h3 style={{ fontFamily: 'var(--font-display)', marginBottom: 20, fontSize: 16 }}>7-Day Overview</h3>
      <ResponsiveContainer width="100%" height={160}>
        <BarChart data={data} barSize={28}>
          <XAxis dataKey="name" tick={{ fill: 'var(--text-muted)', fontSize: 12 }} axisLine={false} tickLine={false} />
          <YAxis hide domain={[0, 100]} />
          <Tooltip content={<CustomTooltip />} cursor={false} />
          <Bar dataKey="rate" radius={[6, 6, 0, 0]}>
            {data.map((entry, i) => (
              <Cell key={i} fill={entry.isToday ? '#6366f1' : entry.rate >= 80 ? '#22c55e' : entry.rate >= 40 ? '#f59e0b' : '#1e2d45'} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

const MonthlyHeatmap = ({ getLogsForRange, habits }) => {
  const [heatData, setHeatData] = useState({});

  useEffect(() => {
    const load = async () => {
      const end = new Date();
      const start = subDays(end, 89); // 3 months
      const { data: logs } = await getLogsForRange(start, end);
      const map = {};
      logs.forEach(l => {
        if (!map[l.completed_date]) map[l.completed_date] = 0;
        map[l.completed_date]++;
      });
      setHeatData(map);
    };
    if (habits.length > 0) load();
  }, [habits, getLogsForRange]);

  const days = Array.from({ length: 90 }, (_, i) => subDays(new Date(), 89 - i));
  const maxCount = habits.length || 1;

  const getColor = (count) => {
    if (!count) return 'var(--bg-elevated)';
    const pct = count / maxCount;
    if (pct >= 1) return '#6366f1';
    if (pct >= 0.7) return '#818cf8';
    if (pct >= 0.4) return '#a5b4fc';
    return '#c7d2fe20';
  };

  return (
    <div className="card" style={{ padding: '24px' }}>
      <h3 style={{ fontFamily: 'var(--font-display)', marginBottom: 20, fontSize: 16 }}>90-Day Heatmap</h3>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 3 }}>
        {days.map((day, i) => {
          const key = format(day, 'yyyy-MM-dd');
          const count = heatData[key] || 0;
          return (
            <div key={i} title={`${format(day, 'MMM d')}: ${count}/${maxCount} habits`}
              style={{
                width: 10, height: 10, borderRadius: 2,
                background: getColor(count), cursor: 'default',
                transition: 'transform 0.15s', flexShrink: 0,
              }}
              onMouseEnter={e => e.target.style.transform = 'scale(1.4)'}
              onMouseLeave={e => e.target.style.transform = 'scale(1)'}
            />
          );
        })}
      </div>
      <div style={{ display: 'flex', gap: 6, marginTop: 12, alignItems: 'center' }}>
        <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Less</span>
        {['var(--bg-elevated)', '#c7d2fe20', '#a5b4fc', '#818cf8', '#6366f1'].map((c, i) => (
          <div key={i} style={{ width: 10, height: 10, borderRadius: 2, background: c }} />
        ))}
        <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>More</span>
      </div>
    </div>
  );
};

const XPBar = ({ profile }) => {
  const xp = profile?.xp || 0;
  const level = getLevelFromXP(xp);
  const currentLevelXP = getXPForCurrentLevel(level);
  const nextLevelXP = getXPForNextLevel(level);
  const progress = nextLevelXP > 0 ? ((xp - currentLevelXP) / (nextLevelXP - currentLevelXP)) * 100 : 100;

  return (
    <div className="card" style={{ padding: '20px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 40, height: 40, borderRadius: '50%',
            background: 'var(--gradient-main)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 16, fontWeight: 800, fontFamily: 'var(--font-display)'
          }}>{level}</div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 15 }}>{LEVEL_TITLES[level] || 'Ascendant'}</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Level {level}</div>
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontWeight: 700, color: 'var(--accent-light)', fontSize: 15 }}>{xp.toLocaleString()} XP</div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{nextLevelXP.toLocaleString()} to next</div>
        </div>
      </div>
      <div style={{ height: 8, background: 'var(--bg-elevated)', borderRadius: 4, overflow: 'hidden' }}>
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${Math.min(progress, 100)}%` }}
          transition={{ duration: 1, delay: 0.3, ease: 'easeOut' }}
          style={{ height: '100%', background: 'var(--gradient-main)', borderRadius: 4 }}
        />
      </div>
    </div>
  );
};

export const DashboardPage = () => {
  const { profile } = useAuth();
  const { habits, todayLogs, todayProgress, getLogsForRange, loading } = useHabits();

  const totalStreak = habits.reduce((acc, h) => acc + h.current_streak, 0);
  const bestStreak = Math.max(...habits.map(h => h.longest_streak), 0);
  const todayDone = todayLogs.length;

  if (loading) return (
    <div style={{ padding: 24 }}>
      {[1,2,3,4].map(i => <div key={i} className="skeleton" style={{ height: 80, marginBottom: 12 }} />)}
    </div>
  );

  return (
    <div style={{ padding: '0 0 100px' }}>
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
        style={{ padding: '24px 20px 0', marginBottom: 24 }}>
        <div style={{ color: 'var(--text-secondary)', fontSize: 14, marginBottom: 4 }}>
          {format(new Date(), 'EEEE, MMMM d')}
        </div>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 700 }}>
          {profile?.full_name ? `Hey, ${profile.full_name.split(' ')[0]}! 👋` : 'Dashboard'}
        </h1>
      </motion.div>

      <div style={{ padding: '0 20px', display: 'flex', flexDirection: 'column', gap: 16 }}>
        {/* Today's Progress */}
        <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }}
          className="card"
          style={{
            padding: '28px 24px',
            background: 'linear-gradient(135deg, rgba(99,102,241,0.15) 0%, rgba(139,92,246,0.08) 100%)',
            border: '1px solid rgba(99,102,241,0.25)',
            display: 'flex', alignItems: 'center', gap: 24
          }}>
          <div style={{ position: 'relative', flexShrink: 0 }}>
            <ProgressRing progress={todayProgress} />
            <div style={{
              position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column',
              alignItems: 'center', justifyContent: 'center'
            }}>
              <div style={{ fontSize: 22, fontWeight: 800, fontFamily: 'var(--font-display)', lineHeight: 1 }}>
                {todayProgress}%
              </div>
              <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 2 }}>today</div>
            </div>
          </div>
          <div>
            <div style={{ fontSize: 20, fontWeight: 700, fontFamily: 'var(--font-display)', marginBottom: 4 }}>
              {todayDone}/{habits.length} Done
            </div>
            <div style={{ color: 'var(--text-secondary)', fontSize: 14, marginBottom: 12 }}>
              {todayProgress === 100 ? '🎉 Perfect day! Amazing work!' :
               todayProgress >= 50 ? '⚡ More than halfway there!' :
               todayProgress > 0 ? '🌱 Great start, keep going!' :
               "Let's get started today!"}
            </div>
            {todayProgress === 100 && (
              <div className="badge-chip" style={{ fontSize: 11 }}>
                <Star size={10} /> Perfect Day
              </div>
            )}
          </div>
        </motion.div>

        {/* XP Bar */}
        <XPBar profile={profile} />

        {/* Stats Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <StatCard icon={Flame} label="Total Streak" value={totalStreak} color="#f97316" delay={0.1} />
          <StatCard icon={Trophy} label="Best Streak" value={bestStreak} color="#f59e0b" delay={0.15} />
          <StatCard icon={Target} label="Habits" value={habits.length} color="#6366f1" delay={0.2} />
          <StatCard icon={Zap} label="Completions" value={habits.reduce((a, h) => a + h.total_completions, 0)} color="#22c55e" delay={0.25} />
        </div>

        {/* Weekly Chart */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <WeeklyChart getLogsForRange={getLogsForRange} habits={habits} />
        </motion.div>

        {/* Heatmap */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <MonthlyHeatmap getLogsForRange={getLogsForRange} habits={habits} />
        </motion.div>
      </div>
    </div>
  );
};
