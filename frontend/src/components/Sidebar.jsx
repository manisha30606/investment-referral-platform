import { House, UsersThree, User, SignOut } from '@phosphor-icons/react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { cn } from '../lib/cn';
import { Avatar } from './Avatar';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: House },
  { to: '/referrals', label: 'Referral Tree', icon: UsersThree },
  { to: '/profile', label: 'Profile', icon: User },
];

const ICON_WEIGHT = 'regular';

function BrandMark() {
  return (
    <svg width="22" height="22" viewBox="0 0 32 32" aria-hidden="true">
      <circle cx="12" cy="16" r="7" fill="none" stroke="#CB9A44" strokeWidth="2.5" />
      <circle cx="20" cy="16" r="7" fill="none" stroke="#6FCF9E" strokeWidth="2.5" />
    </svg>
  );
}

export function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    void navigate('/login', { replace: true });
  };

  return (
    <>
      <nav className="fixed inset-y-0 left-0 hidden w-56 flex-col border-r border-border bg-ink p-4 md:flex">
        <div className="mb-8 flex items-center gap-2 px-2">
          <BrandMark />
          <p className="font-display text-lg font-semibold tracking-tight text-parchment">
            Nexachain
          </p>
        </div>
        <div className="flex flex-1 flex-col gap-1">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-control border-l-2 px-3 py-2 font-sans text-sm font-medium transition-colors',
                  isActive
                    ? 'border-gold bg-raised text-parchment'
                    : 'border-transparent text-muted hover:bg-raised/60',
                )
              }
            >
              <Icon size={18} weight={ICON_WEIGHT} />
              {label}
            </NavLink>
          ))}
        </div>
        {user && (
          <NavLink
            to="/profile"
            className="mb-1 flex items-center gap-3 rounded-control px-3 py-2 font-sans text-sm hover:bg-raised/60"
          >
            <Avatar name={user.name} size="sm" />
            <span className="truncate font-medium text-parchment">{user.name}</span>
          </NavLink>
        )}
        <button
          type="button"
          onClick={() => void handleLogout()}
          className="flex items-center gap-3 rounded-control border-l-2 border-transparent px-3 py-2 font-sans text-sm font-medium text-muted transition-colors hover:bg-raised/60"
        >
          <SignOut size={18} weight={ICON_WEIGHT} />
          Logout
        </button>
      </nav>

      {/* Mobile: bottom tab bar, not a hamburger. */}
      <nav className="fixed inset-x-0 bottom-0 z-10 flex border-t border-border bg-surface md:hidden">
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              cn(
                'flex flex-1 flex-col items-center gap-1 py-2 font-sans text-xs font-medium',
                isActive ? 'text-gold' : 'text-muted',
              )
            }
          >
            <Icon size={20} weight={ICON_WEIGHT} />
            {label}
          </NavLink>
        ))}
        <button
          type="button"
          onClick={() => void handleLogout()}
          className="flex flex-1 flex-col items-center gap-1 py-2 font-sans text-xs font-medium text-muted"
        >
          <SignOut size={20} weight={ICON_WEIGHT} />
          Logout
        </button>
      </nav>
    </>
  );
}
