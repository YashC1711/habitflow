import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Check, Flame, Pencil, Trash2, X, Archive } from 'lucide-react';
import { useHabits } from '../hooks/useHabits';
import { CATEGORIES, HABIT_EMOJIS, HABIT_COLORS } from '../lib/constants';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import confetti from 'canvas-confetti';

// Confetti helper
const fireConfetti = () => {
  confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 }, colors: ['#6366f1', '#8b5cf6', '#06b6d4', '#22c55e'] });
};

const HabitCard = ({ habit, isCompleted, onToggle, onEdit, onDelete }) => {
  const [pressing, setPressing] = useState(false);
  const cat = CATEGORIES.find(c => c.id === habit.category) || CATEGORIES[9];

  const handleToggle = async () => {
    setPressing(true);
    await onToggle(habit.id);
    if (!isCompleted) fireConfetti();
    setTimeout(() => setPressing(false), 300);
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="card"
      style={{
        padding: '16px',
        border: isCompleted ? `1px solid ${habit.color}40` : '1px solid var(--border-subtle)',
        background: isCompleted ? `${habit.color}08` : 'var(--bg-card)',
        transition: 'all 0.3s ease',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        {/* Complete button */}
        <motion.button
          whileTap={{ scale: 0.85 }}
          animate={{ scale: pressing ? 0.9 : 1 }}
          onClick={handleToggle}
          style={{
            width: 48, height: 48, borderRadius: '50%', border: `2px solid ${habit.color}`,
            background: isCompleted ? habit.color : 'transparent',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: 'pointer', flexShrink: 0, transition: 'all 0.2s',
            boxShadow: isCompleted ? `0 0 16px ${habit.color}50` : 'none',
          }}
        >
          {isCompleted ? (
            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 500 }}>
              <Check size={22} color="white" strokeWidth={3} />
            </motion.div>
          ) : (
            <span style={{ fontSize: 20 }}>{habit.emoji}</span>
          )}
        </motion.button>

        {/* Info */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 2 }}>
            <span style={{
              fontWeight: 700, fontSize: 15,
              textDecoration: isCompleted ? 'line-through' : 'none',
              color: isCompleted ? 'var(--text-muted)' : 'var(--text-primary)',
              transition: 'all 0.3s'
            }}>{habit.name}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span style={{
              fontSize: 11, padding: '2px 8px', borderRadius: 100,
              background: `${cat.color}20`, color: cat.color, fontWeight: 600
            }}>{cat.emoji} {cat.label}</span>
            {habit.current_streak > 0 && (
              <span className="streak-fire" style={{ fontSize: 12 }}>
                🔥 {habit.current_streak}d
              </span>
            )}
          </div>
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', gap: 4 }}>
          <button onClick={() => onEdit(habit)} style={{
            background: 'none', border: 'none', cursor: 'pointer', padding: 6,
            color: 'var(--text-muted)', borderRadius: 6, transition: 'all 0.2s'
          }} onMouseEnter={e => e.target.style.color = 'var(--text-primary)'}
             onMouseLeave={e => e.target.style.color = 'var(--text-muted)'}>
            <Pencil size={14} />
          </button>
          <button onClick={() => onDelete(habit.id)} style={{
            background: 'none', border: 'none', cursor: 'pointer', padding: 6,
            color: 'var(--text-muted)', borderRadius: 6, transition: 'all 0.2s'
          }} onMouseEnter={e => e.target.style.color = '#ef4444'}
             onMouseLeave={e => e.target.style.color = 'var(--text-muted)'}>
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      {/* Progress bar */}
      <div style={{ marginTop: 12, height: 3, background: 'var(--bg-elevated)', borderRadius: 2, overflow: 'hidden' }}>
        <div style={{
          height: '100%', width: isCompleted ? '100%' : '0%',
          background: habit.color, borderRadius: 2, transition: 'width 0.5s ease'
        }} />
      </div>
    </motion.div>
  );
};

const HabitModal = ({ habit, onClose, onSave }) => {
  const [form, setForm] = useState({
    name: habit?.name || '',
    description: habit?.description || '',
    emoji: habit?.emoji || '✨',
    color: habit?.color || '#6366f1',
    category: habit?.category || 'general',
    frequency: habit?.frequency || 'daily',
  });

  const handle = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) { toast.error('Give your habit a name'); return; }
    await onSave(form);
    onClose();
  };

  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      style={{
        position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)',
        display: 'flex', alignItems: 'flex-end', justifyContent: 'center', zIndex: 1000, padding: '0 0 0'
      }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <motion.div
        initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        style={{
          background: 'var(--bg-card)', borderRadius: '24px 24px 0 0',
          width: '100%', maxWidth: 540, padding: '28px 24px 40px',
          maxHeight: '90vh', overflowY: 'auto'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 22 }}>
            {habit ? 'Edit Habit' : 'New Habit'}
          </h2>
          <button onClick={onClose} style={{ background: 'var(--bg-elevated)', border: 'none', borderRadius: '50%', width: 32, height: 32, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)' }}>
            <X size={16} />
          </button>
        </div>

        <form onSubmit={submit}>
          {/* Emoji picker */}
          <div style={{ marginBottom: 20 }}>
            <label className="label">Emoji</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {HABIT_EMOJIS.map(e => (
                <button key={e} type="button" onClick={() => handle('emoji', e)}
                  style={{
                    width: 36, height: 36, borderRadius: 8, border: `2px solid ${form.emoji === e ? 'var(--accent)' : 'transparent'}`,
                    background: form.emoji === e ? 'var(--accent-glow)' : 'var(--bg-elevated)',
                    cursor: 'pointer', fontSize: 18, transition: 'all 0.15s'
                  }}>{e}</button>
              ))}
            </div>
          </div>

          {/* Name */}
          <div style={{ marginBottom: 16 }}>
            <label className="label">Habit Name</label>
            <input className="input" placeholder="e.g., Morning meditation" value={form.name} onChange={e => handle('name', e.target.value)} />
          </div>

          {/* Category */}
          <div style={{ marginBottom: 16 }}>
            <label className="label">Category</label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 8 }}>
              {CATEGORIES.map(c => (
                <button key={c.id} type="button" onClick={() => handle('category', c.id)}
                  style={{
                    padding: '8px 4px', borderRadius: 10, border: `2px solid ${form.category === c.id ? c.color : 'transparent'}`,
                    background: form.category === c.id ? `${c.color}20` : 'var(--bg-elevated)',
                    cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2,
                    transition: 'all 0.15s'
                  }}>
                  <span style={{ fontSize: 18 }}>{c.emoji}</span>
                  <span style={{ fontSize: 9, color: form.category === c.id ? c.color : 'var(--text-muted)', fontWeight: 600 }}>{c.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Color */}
          <div style={{ marginBottom: 20 }}>
            <label className="label">Color</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {HABIT_COLORS.map(c => (
                <button key={c} type="button" onClick={() => handle('color', c)}
                  style={{
                    width: 28, height: 28, borderRadius: '50%', background: c, border: `3px solid ${form.color === c ? 'white' : 'transparent'}`,
                    cursor: 'pointer', transition: 'transform 0.15s',
                    transform: form.color === c ? 'scale(1.2)' : 'scale(1)'
                  }} />
              ))}
            </div>
          </div>

          {/* Frequency */}
          <div style={{ marginBottom: 28 }}>
            <label className="label">Frequency</label>
            <div style={{ display: 'flex', gap: 8 }}>
              {['daily', 'weekly'].map(f => (
                <button key={f} type="button" onClick={() => handle('frequency', f)}
                  className={`btn ${form.frequency === f ? 'btn-primary' : 'btn-ghost'}`}
                  style={{ flex: 1, justifyContent: 'center', textTransform: 'capitalize' }}>
                  {f}
                </button>
              ))}
            </div>
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: 14 }}>
            {habit ? 'Save Changes' : '✨ Create Habit'}
          </button>
        </form>
      </motion.div>
    </motion.div>
  );
};

export const HabitsPage = () => {
  const { habits, isCompletedToday, toggleHabit, createHabit, updateHabit, deleteHabit, todayProgress, loading } = useHabits();
  const [showModal, setShowModal] = useState(false);
  const [editingHabit, setEditingHabit] = useState(null);
  const [filter, setFilter] = useState('all');

  const handleSave = async (form) => {
    if (editingHabit) {
      const { error } = await updateHabit(editingHabit.id, form);
      if (error) toast.error('Failed to update'); else toast.success('Habit updated!');
    } else {
      const { error } = await createHabit(form);
      if (error) toast.error('Failed to create'); else toast.success('Habit created! 🎯');
    }
    setEditingHabit(null);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Archive this habit?')) {
      await deleteHabit(id);
      toast.success('Habit archived');
    }
  };

  const completedHabits = habits.filter(h => isCompletedToday(h.id));
  const pendingHabits = habits.filter(h => !isCompletedToday(h.id));
  const filtered = filter === 'done' ? completedHabits : filter === 'pending' ? pendingHabits : habits;

  if (loading) return (
    <div style={{ padding: 20 }}>
      {[1,2,3].map(i => <div key={i} className="skeleton" style={{ height: 84, marginBottom: 12 }} />)}
    </div>
  );

  return (
    <div style={{ padding: '0 20px 100px' }}>
      {/* Header */}
      <div style={{ padding: '24px 0 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 700 }}>My Habits</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginTop: 2 }}>
            {format(new Date(), 'EEEE, MMM d')} · {completedHabits.length}/{habits.length} done
          </p>
        </div>
        <button onClick={() => { setEditingHabit(null); setShowModal(true); }}
          className="btn btn-primary" style={{ borderRadius: '50%', width: 44, height: 44, padding: 0, justifyContent: 'center' }}>
          <Plus size={20} />
        </button>
      </div>

      {/* Progress bar */}
      <div style={{ height: 6, background: 'var(--bg-elevated)', borderRadius: 3, marginBottom: 20, overflow: 'hidden' }}>
        <motion.div
          animate={{ width: `${todayProgress}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          style={{ height: '100%', background: 'var(--gradient-main)', borderRadius: 3 }}
        />
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
        {[
          { id: 'all', label: `All (${habits.length})` },
          { id: 'pending', label: `Pending (${pendingHabits.length})` },
          { id: 'done', label: `Done (${completedHabits.length})` },
        ].map(f => (
          <button key={f.id} onClick={() => setFilter(f.id)}
            style={{
              padding: '6px 14px', borderRadius: 100, border: 'none', cursor: 'pointer',
              background: filter === f.id ? 'var(--accent)' : 'var(--bg-elevated)',
              color: filter === f.id ? 'white' : 'var(--text-secondary)',
              fontSize: 13, fontWeight: 600, fontFamily: 'var(--font-body)',
              transition: 'all 0.2s'
            }}>{f.label}</button>
        ))}
      </div>

      {/* Habits list */}
      {habits.length === 0 ? (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          style={{ textAlign: 'center', padding: '60px 20px' }}>
          <div style={{ fontSize: 64, marginBottom: 16 }}>🌱</div>
          <h3 style={{ fontFamily: 'var(--font-display)', marginBottom: 8 }}>Start your first habit</h3>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 24, fontSize: 15 }}>
            Small consistent actions create extraordinary results.
          </p>
          <button onClick={() => setShowModal(true)} className="btn btn-primary">
            <Plus size={16} /> Add First Habit
          </button>
        </motion.div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <AnimatePresence mode="popLayout">
            {filtered.map(habit => (
              <HabitCard
                key={habit.id}
                habit={habit}
                isCompleted={isCompletedToday(habit.id)}
                onToggle={toggleHabit}
                onEdit={(h) => { setEditingHabit(h); setShowModal(true); }}
                onDelete={handleDelete}
              />
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Modal */}
      <AnimatePresence>
        {showModal && (
          <HabitModal
            habit={editingHabit}
            onClose={() => { setShowModal(false); setEditingHabit(null); }}
            onSave={handleSave}
          />
        )}
      </AnimatePresence>
    </div>
  );
};
