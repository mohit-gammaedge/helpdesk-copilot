import { LogOut } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { displayName } from '../../lib/format';
import { menu } from '../../lib/menu';
import type { User } from '../../types';
import { Avatar } from '../ui/Avatar';
import { Badge } from '../ui/Badge';

type Props = { user: User; open: boolean; onClose: () => void; onLogout: () => void };

export function Sidebar({ user, open, onClose, onLogout }: Props) {
  const name = displayName(user);

  return (
    <>
      {open && <div className="fixed inset-0 z-40 bg-gray-900/40 lg:hidden" onClick={onClose} />}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-gray-200 bg-white transition-transform duration-200 lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Top: name, email, role */}
        <div className="flex items-center gap-3 border-b border-gray-200 px-5 py-5">
          <Avatar name={name} />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-gray-900">{name}</p>
            <p className="truncate text-xs text-gray-500">{user.email}</p>
            <div className="mt-1.5"><Badge value={user.role} /></div>
          </div>
        </div>

        {/* Menu */}
        <nav className="flex-1 space-y-6 overflow-y-auto px-4 py-5">
          {menu.map((section) => {
            const items = section.items.filter((i) => i.roles.includes(user.role));
            if (items.length === 0) return null;
            return (
              <div key={section.title}>
                <p className="mb-2 px-3 text-xs font-medium uppercase tracking-wider text-gray-400">{section.title}</p>
                <ul className="space-y-1">
                  {items.map((item) => (
                    <li key={item.label}>
                      <NavLink
                        to={item.to}
                        end
                        className={({ isActive }) =>
                          `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                            isActive ? 'bg-brand-50 text-brand-600' : 'text-gray-700 hover:bg-gray-100'
                          }`
                        }
                      >
                        {({ isActive }) => (
                          <>
                            <item.icon size={20} className={isActive ? 'text-brand-500' : 'text-gray-400'} />
                            <span className="flex-1">{item.label}</span>
                            {item.badge && (
                              <span className="rounded-full bg-green-50 px-2 py-0.5 text-[11px] font-semibold text-green-600">
                                {item.badge}
                              </span>
                            )}
                          </>
                        )}
                      </NavLink>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </nav>

        {/* Bottom: logout */}
        <div className="border-t border-gray-200 p-4">
          <button
            onClick={onLogout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-red-50 hover:text-red-600"
          >
            <LogOut size={20} />
            Logout
          </button>
        </div>
      </aside>
    </>
  );
}