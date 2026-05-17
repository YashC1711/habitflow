import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Bell, BellOff, Globe, Lock, LogOut, Save, Award } from 'lucide-react';
import { useAuth } from '../hooks/useAuthContext';
import { useNotifications } from '../hooks/useNotifications';
import { supabase } from '../lib/supabase';
import { getLevelFromXP, getXPForNextLevel, getXPForCurrentLevel, LEVEL_TITLES } from '../lib/constants';
import toast from 'react-hot-toast';

const BadgeGrid = ({ userId }) => {
  const [badges, setBadges] = useState([]);

  useEffect(() => {
    supabase.from('badges').select('*').eq('user_id', userId).order('earned_at', { ascending: false })
      .then(({ data }) => setBadges(data || []));
  }, [userId]);

  if (badges.length === 0) return (
    <div style={{ textAlign: 'center', padding: '24px', color: 'var(--text-muted)', fontSize: 14 }}>
      Complete habits to earn badges! 🏆
    </div>
  );

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10 }}>
      {badges.map(b => (
        <motion.div key={b.id} initial={{ scale: 0 }} animate={{ scale: 1 }}
          whileHover={{ scale: 1.08 }}
          style={{
            background: 'var(--bg-elevated)', borderRadius: 12, padding: '12px 8px',
            textAlign: 'center', border: '1px solid var(--border-subtle)'
          }}>
          <div style={{ fontSize: 28, marginBottom: 4 }}>{b.badge_emoji}</div>
          <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--text-secondary)', lineHeight: 1.3 }}>{b.badge_name}</div>
        </motion.div>
      ))}
    </div>
  );
};

export const ProfilePage = () => {
  const { profile, user, signOut, refreshProfile } = useAuth();
  const { requestPermission } = useNotifications();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    full_name: '',
    username: '',
    bio: '',
    is_public: false,
    reminder_enabled: true,
    reminder_time: '08:00',
    timezone: 'Asia/Kolkata',
  });

  useEffect(() => {
    if (profile) {
      setForm({
        full_name: profile.full_name || '',
        username: profile.username || '',
        bio: profile.bio || '',
        is_public: profile.is_public || false,
        reminder_enabled: profile.reminder_enabled !== false,
        reminder_time: profile.reminder_time?.substring(0, 5) || '08:00',
        timezone: profile.timezone || 'Asia/Kolkata',
      });
    }
  }, [profile]);

  const handle = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const save = async () => {
    setSaving(true);
    const { error } = await supabase.from('profiles').update({
      ...form,
      reminder_time: form.reminder_time + ':00',
    }).eq('id', user.id);
    setSaving(false);
    if (error) toast.error('Failed to save'); else { toast.success('Profile saved!'); refreshProfile(); }
  };

  const enableNotifications = async () => {
    const granted = await requestPermission();
    if (granted) { handle('reminder_enabled', true); toast.success('Notifications enabled! 🔔'); }
    else toast.error('Please allow notifications in browser settings');
  };

  const xp = profile?.xp || 0;
  const level = getLevelFromXP(xp);
  const currentLevelXP = getXPForCurrentLevel(level);
  const nextLevelXP = getXPForNextLevel(level);
  const progress = nextLevelXP > 0 ? ((xp - currentLevelXP) / (nextLevelXP - currentLevelXP)) * 100 : 100;

  return (
    <div style={{ padding: '0 20px 100px' }}>
      {/* Header */}
      <div style={{ padding: '24px 0 20px' }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 700 }}>Profile</h1>
      </div>

      {/* Profile Card */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
        className="card"
        style={{
          padding: '28px 24px', marginBottom: 16, textAlign: 'center',
          background: 'linear-gradient(135deg, rgba(99,102,241,0.12) 0%, rgba(139,92,246,0.06) 100%)',
          border: '1px solid rgba(99,102,241,0.2)'
        }}>
        {/* Avatar */}
        <div style={{
          width: 72, height: 72, borderRadius: '50%', background: 'var(--gradient-main)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 28, fontWeight: 700, color: 'white', margin: '0 auto 16px',
          boxShadow: '0 0 30px var(--accent-glow)'
        }}>
          {(profile?.full_name?.[0] || '?').toUpperCase()}
        </div>

        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 22, marginBottom: 4 }}>
          {profile?.full_name || 'Your Name'}
        </h2>
        <div style={{ color: 'var(--text-muted)', fontSize: 14, marginBottom: 16 }}>@{profile?.username}</div>

        {/* Level badge */}
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
          <div style={{
            background: 'var(--gradient-main)', borderRadius: 100, padding: '4px 16px',
            fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 14, color: 'white'
          }}>
            Lv.{level} · {LEVEL_TITLES[level]}
          </div>
        </div>

        {/* XP bar */}
        <div style={{ marginBottom: 8 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--text-muted)', marginBottom: 6 }}>
            <span>{xp.toLocaleString()} XP</span>
            <span>{nextLevelXP.toLocaleString()} XP</span>
          </div>
          <div style={{ height: 8, background: 'var(--bg-elevated)', borderRadius: 4, overflow: 'hidden' }}>
            <motion.div
              initial={{ width: 0 }} animate={{ width: `${Math.min(progress, 100)}%` }}
              transition={{ duration: 1, ease: 'easeOut' }}
              style={{ height: '100%', background: 'var(--gradient-main)', borderRadius: 4 }}
            />
          </div>
        </div>

        {/* Stats row */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: 32, marginTop: 16 }}>
          {[
            { label: 'Total XP', value: xp.toLocaleString() },
            { label: 'Completions', value: profile?.total_completions || 0 },
            { label: 'Best Streak', value: `${profile?.longest_streak || 0}d` },
          ].map(s => (
            <div key={s.label}>
              <div style={{ fontWeight: 800, fontSize: 18, fontFamily: 'var(--font-display)' }}>{s.value}</div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{s.label}</div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Badges */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
        className="card" style={{ padding: '20px', marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
          <Award size={18} color="var(--accent)" />
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 17 }}>Badges</h3>
        </div>
        {user && <BadgeGrid userId={user.id} />}
      </motion.div>

      {/* Settings */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
        className="card" style={{ padding: '24px', marginBottom: 16 }}>
        <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 17, marginBottom: 20 }}>Settings</h3>

        <div style={{ marginBottom: 16 }}>
          <label className="label">Full Name</label>
          <input className="input" value={form.full_name} onChange={e => handle('full_name', e.target.value)} />
        </div>

        <div style={{ marginBottom: 16 }}>
          <label className="label">Username</label>
          <input className="input" value={form.username} onChange={e => handle('username', e.target.value)} />
        </div>

        <div style={{ marginBottom: 20 }}>
          <label className="label">Bio</label>
          <textarea className="input" rows={3} value={form.bio} onChange={e => handle('bio', e.target.value)}
            placeholder="Tell your friends what you're working on..." style={{ resize: 'none' }} />
        </div>

        {/* Privacy */}
        <div style={{ marginBottom: 20, padding: '16px', background: 'var(--bg-elevated)', borderRadius: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              {form.is_public ? <Globe size={16} color="var(--success)" /> : <Lock size={16} color="var(--text-muted)" />}
              <span style={{ fontWeight: 600, fontSize: 14 }}>Public Profile</span>
            </div>
            <button
              onClick={() => handle('is_public', !form.is_public)}
              style={{
                width: 44, height: 24, borderRadius: 12, border: 'none', cursor: 'pointer',
                background: form.is_public ? 'var(--accent)' : 'var(--bg-card)',
                position: 'relative', transition: 'background 0.3s'
              }}>
              <div style={{
                width: 18, height: 18, borderRadius: '50%', background: 'white',
                position: 'absolute', top: 3, transition: 'left 0.3s',
                left: form.is_public ? '22px' : '3px'
              }} />
            </button>
          </div>
          <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>
            {form.is_public ? 'Your profile appears on the leaderboard 🏆' : 'Your data is private and hidden from others'}
          </p>
        </div>

        {/* Reminders */}
        <div style={{ padding: '16px', background: 'var(--bg-elevated)', borderRadius: 12, marginBottom: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Bell size={16} color={form.reminder_enabled ? 'var(--warning)' : 'var(--text-muted)'} />
              <span style={{ fontWeight: 600, fontSize: 14 }}>Daily Reminder</span>
            </div>
            <button
              onClick={form.reminder_enabled ? () => handle('reminder_enabled', false) : enableNotifications}
              style={{
                width: 44, height: 24, borderRadius: 12, border: 'none', cursor: 'pointer',
                background: form.reminder_enabled ? 'var(--warning)' : 'var(--bg-card)',
                position: 'relative', transition: 'background 0.3s'
              }}>
              <div style={{
                width: 18, height: 18, borderRadius: '50%', background: 'white',
                position: 'absolute', top: 3, transition: 'left 0.3s',
                left: form.reminder_enabled ? '22px' : '3px'
              }} />
            </button>
          </div>
          {form.reminder_enabled && (
            <div>
              <label className="label">Reminder Time</label>
              <input type="time" className="input" value={form.reminder_time} onChange={e => handle('reminder_time', e.target.value)} />
            </div>
          )}
        </div>

        <button onClick={save} disabled={saving} className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: 14 }}>
          <Save size={16} />
          {saving ? 'Saving...' : 'Save Settings'}
        </button>
      </motion.div>

      {/* Sign out */}
      <button onClick={signOut} className="btn btn-danger" style={{ width: '100%', justifyContent: 'center', padding: 14 }}>
        <LogOut size={16} /> Sign Out
      </button>
    </div>
  );
};
