import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, UserPlus, Check, X, Trophy, Users, Globe, Lock, Flame } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../hooks/useAuthContext';
import { getLevelFromXP, LEVEL_TITLES } from '../lib/constants';
import toast from 'react-hot-toast';

const Avatar = ({ profile, size = 40 }) => (
  <div style={{
    width: size, height: size, borderRadius: '50%',
    background: 'var(--gradient-main)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: size * 0.4, fontWeight: 700, color: 'white',
    flexShrink: 0, overflow: 'hidden'
  }}>
    {profile?.avatar_url
      ? <img src={profile.avatar_url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      : (profile?.full_name?.[0] || profile?.username?.[0] || '?').toUpperCase()
    }
  </div>
);

const LeaderboardCard = ({ profile, rank, isMe }) => {
  const level = getLevelFromXP(profile.xp || 0);
  const medals = { 1: '🥇', 2: '🥈', 3: '🥉' };

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: rank * 0.05 }}
      className="card"
      style={{
        padding: '14px 16px',
        display: 'flex', alignItems: 'center', gap: 14,
        border: isMe ? '1px solid var(--accent)' : '1px solid var(--border-subtle)',
        background: isMe ? 'var(--gradient-card)' : 'var(--bg-card)',
      }}
    >
      <div style={{
        width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 18,
        color: rank <= 3 ? 'var(--warning)' : 'var(--text-muted)'
      }}>
        {medals[rank] || `#${rank}`}
      </div>
      <Avatar profile={profile} size={38} />
      <div style={{ flex: 1 }}>
        <div style={{ fontWeight: 700, fontSize: 14, display: 'flex', alignItems: 'center', gap: 6 }}>
          {profile.full_name || profile.username}
          {isMe && <span style={{ fontSize: 10, background: 'var(--accent)', color: 'white', padding: '1px 6px', borderRadius: 100, fontWeight: 600 }}>You</span>}
        </div>
        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
          Lv.{level} {LEVEL_TITLES[level]} · @{profile.username}
        </div>
      </div>
      <div style={{ textAlign: 'right' }}>
        <div style={{ fontWeight: 800, color: 'var(--accent-light)', fontFamily: 'var(--font-display)', fontSize: 16 }}>
          {(profile.xp || 0).toLocaleString()}
        </div>
        <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>XP</div>
      </div>
    </motion.div>
  );
};

const FriendRequestCard = ({ request, currentUserId, onAccept, onDecline }) => {
  const isIncoming = request.addressee_id === currentUserId;
  const person = isIncoming ? request.requester : request.addressee;

  return (
    <div className="card" style={{ padding: '14px 16px', display: 'flex', alignItems: 'center', gap: 12 }}>
      <Avatar profile={person} size={40} />
      <div style={{ flex: 1 }}>
        <div style={{ fontWeight: 700, fontSize: 14 }}>{person?.full_name || person?.username}</div>
        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
          {isIncoming ? 'Wants to follow you' : 'Request sent'}
        </div>
      </div>
      {isIncoming && (
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={() => onAccept(request.id)} className="btn btn-primary" style={{ padding: '6px 14px', fontSize: 13 }}>
            <Check size={14} /> Accept
          </button>
          <button onClick={() => onDecline(request.id)} className="btn btn-ghost" style={{ padding: '6px 10px' }}>
            <X size={14} />
          </button>
        </div>
      )}
    </div>
  );
};

export const SocialPage = () => {
  const { user, profile } = useAuth();
  const [tab, setTab] = useState('leaderboard');
  const [leaderboard, setLeaderboard] = useState([]);
  const [friends, setFriends] = useState([]);
  const [requests, setRequests] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    setLoading(true);
    await Promise.all([loadLeaderboard(), loadFriends(), loadRequests()]);
    setLoading(false);
  };

  const loadLeaderboard = async () => {
    const { data } = await supabase
      .from('profiles')
      .select('id, username, full_name, avatar_url, xp, level, total_completions, longest_streak')
      .eq('is_public', true)
      .order('xp', { ascending: false })
      .limit(50);
    setLeaderboard(data || []);
  };

  const loadFriends = async () => {
    const { data } = await supabase
      .from('friendships')
      .select(`
        *, 
        requester:requester_id(id, username, full_name, avatar_url, xp, is_public, longest_streak),
        addressee:addressee_id(id, username, full_name, avatar_url, xp, is_public, longest_streak)
      `)
      .or(`requester_id.eq.${user.id},addressee_id.eq.${user.id}`)
      .eq('status', 'accepted');
    setFriends(data || []);
  };

  const loadRequests = async () => {
    const { data } = await supabase
      .from('friendships')
      .select(`
        *,
        requester:requester_id(id, username, full_name, avatar_url),
        addressee:addressee_id(id, username, full_name, avatar_url)
      `)
      .or(`requester_id.eq.${user.id},addressee_id.eq.${user.id}`)
      .eq('status', 'pending');
    setRequests(data || []);
  };

  const searchUsers = async () => {
    if (!searchQuery.trim()) return;
    const { data } = await supabase
      .from('profiles')
      .select('id, username, full_name, avatar_url, xp, is_public')
      .or(`username.ilike.%${searchQuery}%,full_name.ilike.%${searchQuery}%`)
      .neq('id', user.id)
      .limit(10);
    setSearchResults(data || []);
  };

  const sendRequest = async (toUserId) => {
    const { error } = await supabase.from('friendships').insert({
      requester_id: user.id, addressee_id: toUserId, status: 'pending'
    });
    if (error) toast.error('Already sent or connected');
    else { toast.success('Friend request sent! 🤝'); loadRequests(); }
  };

  const acceptRequest = async (requestId) => {
    await supabase.from('friendships').update({ status: 'accepted' }).eq('id', requestId);
    toast.success('Friend added! 🎉');
    loadData();
  };

  const declineRequest = async (requestId) => {
    await supabase.from('friendships').update({ status: 'declined' }).eq('id', requestId);
    loadRequests();
  };

  const isConnected = (userId) => {
    return friends.some(f => f.requester_id === userId || f.addressee_id === userId) ||
           requests.some(r => r.requester_id === userId || r.addressee_id === userId);
  };

  const incomingCount = requests.filter(r => r.addressee_id === user.id).length;

  const tabs = [
    { id: 'leaderboard', label: 'Leaderboard', icon: Trophy },
    { id: 'friends', label: `Friends${friends.length > 0 ? ` (${friends.length})` : ''}`, icon: Users },
    { id: 'find', label: 'Find', icon: Search },
    { id: 'requests', label: `Requests${incomingCount > 0 ? ` (${incomingCount})` : ''}`, icon: UserPlus },
  ];

  return (
    <div style={{ padding: '0 20px 100px' }}>
      {/* Header */}
      <div style={{ padding: '24px 0 20px' }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 700 }}>Social</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginTop: 2 }}>Connect. Compete. Grow together.</p>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 20, overflowX: 'auto', paddingBottom: 4 }}>
        {tabs.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            style={{
              display: 'flex', alignItems: 'center', gap: 6, padding: '8px 14px',
              borderRadius: 100, border: 'none', cursor: 'pointer', whiteSpace: 'nowrap',
              background: tab === t.id ? 'var(--accent)' : 'var(--bg-elevated)',
              color: tab === t.id ? 'white' : 'var(--text-secondary)',
              fontFamily: 'var(--font-body)', fontWeight: 600, fontSize: 13, transition: 'all 0.2s'
            }}>
            <t.icon size={13} /> {t.label}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {/* Leaderboard */}
        {tab === 'leaderboard' && (
          <motion.div key="lb" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
              <Globe size={14} style={{ color: 'var(--text-muted)' }} />
              <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>Only public profiles appear here</span>
            </div>
            {loading ? (
              [1,2,3,4,5].map(i => <div key={i} className="skeleton" style={{ height: 66, marginBottom: 8 }} />)
            ) : leaderboard.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-muted)' }}>
                <Trophy size={40} style={{ margin: '0 auto 12px', opacity: 0.3 }} />
                <p>No public profiles yet. Be the first!</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {leaderboard.map((p, i) => (
                  <LeaderboardCard key={p.id} profile={p} rank={i + 1} isMe={p.id === user.id} />
                ))}
              </div>
            )}
          </motion.div>
        )}

        {/* Friends */}
        {tab === 'friends' && (
          <motion.div key="friends" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            {friends.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px 0' }}>
                <Users size={40} style={{ margin: '0 auto 12px', color: 'var(--text-muted)', opacity: 0.4 }} />
                <p style={{ color: 'var(--text-secondary)', marginBottom: 16 }}>No friends yet. Find some!</p>
                <button onClick={() => setTab('find')} className="btn btn-primary">Find Friends</button>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {friends.map(f => {
                  const friend = f.requester_id === user.id ? f.addressee : f.requester;
                  if (!friend) return null;
                  return (
                    <div key={f.id} className="card" style={{ padding: '14px 16px', display: 'flex', alignItems: 'center', gap: 12 }}>
                      <Avatar profile={friend} size={42} />
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 700, fontSize: 14 }}>{friend.full_name || friend.username}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 6 }}>
                          @{friend.username}
                          {friend.is_public && <span style={{ color: '#22c55e' }}>· 🔥 {friend.longest_streak}d best</span>}
                        </div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontWeight: 700, color: 'var(--accent-light)' }}>{(friend.xp || 0).toLocaleString()} XP</div>
                        {!friend.is_public && <Lock size={11} style={{ color: 'var(--text-muted)', marginTop: 2 }} />}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </motion.div>
        )}

        {/* Find Users */}
        {tab === 'find' && (
          <motion.div key="find" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
              <input className="input" placeholder="Search by name or @username" value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && searchUsers()} />
              <button onClick={searchUsers} className="btn btn-primary" style={{ flexShrink: 0 }}>
                <Search size={16} />
              </button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {searchResults.map(p => (
                <div key={p.id} className="card" style={{ padding: '14px 16px', display: 'flex', alignItems: 'center', gap: 12 }}>
                  <Avatar profile={p} size={42} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, fontSize: 14 }}>{p.full_name || p.username}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>@{p.username} · {(p.xp || 0).toLocaleString()} XP</div>
                  </div>
                  {!isConnected(p.id) ? (
                    <button onClick={() => sendRequest(p.id)} className="btn btn-primary" style={{ padding: '6px 12px', fontSize: 13 }}>
                      <UserPlus size={14} /> Follow
                    </button>
                  ) : (
                    <span style={{ fontSize: 12, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Check size={12} /> Connected
                    </span>
                  )}
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Requests */}
        {tab === 'requests' && (
          <motion.div key="req" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            {requests.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-muted)' }}>
                <UserPlus size={40} style={{ margin: '0 auto 12px', opacity: 0.3 }} />
                <p>No pending requests</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {requests.map(r => (
                  <FriendRequestCard key={r.id} request={r} currentUserId={user.id}
                    onAccept={acceptRequest} onDecline={declineRequest} />
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
