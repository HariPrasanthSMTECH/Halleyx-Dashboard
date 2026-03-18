import { ReactNode } from 'react';
import AppSidebar from './AppSidebar';
import { AuthUser } from '@/store/authStore';

interface Props {
  children: ReactNode;
  user: AuthUser;
  onLogout: () => void;
}

export default function AppLayout({ children, user, onLogout }: Props) {
  return (
    <div className="min-h-screen bg-background">
      <AppSidebar user={user} onLogout={onLogout} />
      <main className="ml-16 lg:ml-56 min-h-screen">
        <div className="p-6 lg:p-8 max-w-[1400px]">
          {children}
        </div>
      </main>
    </div>
  );
}
