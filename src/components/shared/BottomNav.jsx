import { NavLink } from 'react-router-dom';
import { LayoutDashboard, CheckSquare, Users, User } from 'lucide-react';

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/habits', icon: CheckSquare, label: 'Habits' },
  { to: '/social', icon: Users, label: 'Social' },
  { to: '/profile', icon: User, label: 'Profile' },
];

export const BottomNav = () => (
  <nav style={{
    position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 100,
    background: 'rgba(14,20,32,0.95)',
    backdropFilter: 'blur(20px)',
    borderTop: '1px solid var(--border-subtle)',
    padding: '0 16px 8px',
    display: 'flex', justifyContent: 'space-around',
    paddingBottom: 'max(8px, env(safe-area-inset-bottom))',
  }}>
    {navItems.map(({ to, icon: Icon, label }) => (
      <NavLink key={to} to={to} end={to === '/'}
        style={({ isActive }) => ({
          display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4,
          padding: '10px 16px', borderRadius: 12, textDecoration: 'none',
          transition: 'all 0.2s',
          color: isActive ? 'var(--accent-light)' : 'var(--text-muted)',
          background: isActive ? 'rgba(99,102,241,0.1)' : 'transparent',
          minWidth: 64,
        })}>
        {({ isActive }) => (
          <>
            <Icon size={22} strokeWidth={isActive ? 2.5 : 1.5} />
            <span style={{ fontSize: 11, fontWeight: isActive ? 700 : 500, fontFamily: 'var(--font-body)' }}>{label}</span>
          </>
        )}
      </NavLink>
    ))}
  </nav>
);
