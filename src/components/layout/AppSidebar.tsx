import { useLocation, Link } from 'react-router-dom';
import { LayoutDashboard, Settings, ShoppingCart, LogOut } from 'lucide-react';
import { AuthUser } from '@/store/authStore';

const navItems = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/configure', label: 'Configure', icon: Settings },
  { path: '/orders', label: 'Orders', icon: ShoppingCart },
];

interface Props {
  user: AuthUser;
  onLogout: () => void;
}

export default function AppSidebar({ user, onLogout }: Props) {
  const location = useLocation();

  return (
    <aside className="fixed left-0 top-0 h-screen w-16 lg:w-56 bg-card border-r border-border flex flex-col z-30">
      <div className="h-14 flex items-center px-3 lg:px-5 border-b border-border">
        <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
          <LayoutDashboard className="w-4 h-4 text-primary-foreground" />
        </div>
        <span className="hidden lg:block ml-3 font-semibold text-sm text-foreground">Dashboard Builder</span>
      </div>
      <nav className="flex-1 p-2 lg:p-3 space-y-1">
        {navItems.map(item => {
          const active = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`sidebar-nav-item ${active ? 'active' : 'text-muted-foreground'}`}
            >
              <item.icon className="w-5 h-5 flex-shrink-0" />
              <span className="hidden lg:block">{item.label}</span>
            </Link>
          );
        })}
      </nav>
      <div className="p-2 lg:p-3 border-t border-border">
        <div className="hidden lg:block px-3 mb-2">
          <p className="text-xs font-medium text-foreground truncate">{user.name}</p>
          <p className="text-xs text-muted-foreground truncate">{user.username}</p>
        </div>
        <button
          onClick={onLogout}
          className="sidebar-nav-item text-muted-foreground hover:text-destructive w-full"
        >
          <LogOut className="w-5 h-5 flex-shrink-0" />
          <span className="hidden lg:block">Sign Out</span>
        </button>
      </div>
    </aside>
  );
}
