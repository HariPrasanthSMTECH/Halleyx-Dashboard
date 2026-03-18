import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { LayoutDashboard, LogIn, UserPlus } from 'lucide-react';

interface Props {
  onLogin: (username: string, password: string) => string | null;
  onRegister: (username: string, password: string, name: string) => string | null;
}

export default function Login({ onLogin, onRegister }: Props) {
  const [isRegister, setIsRegister] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (isRegister) {
      const err = onRegister(username, password, name);
      if (err) setError(err);
    } else {
      const err = onLogin(username, password);
      if (err) setError(err);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center mb-8">
          <div className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center mb-4">
            <LayoutDashboard className="w-6 h-6 text-primary-foreground" />
          </div>
          <h1 className="text-xl font-semibold text-foreground">Dashboard Builder</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {isRegister ? 'Create your account' : 'Sign in to your account'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="widget-card space-y-4">
          {isRegister && (
            <div>
              <Label className="text-sm font-medium">Full Name</Label>
              <Input value={name} onChange={e => setName(e.target.value)} placeholder="Your name" />
            </div>
          )}
          <div>
            <Label className="text-sm font-medium">Username</Label>
            <Input value={username} onChange={e => setUsername(e.target.value)} placeholder="Enter username" />
          </div>
          <div>
            <Label className="text-sm font-medium">Password</Label>
            <Input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Enter password" />
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}

          <Button type="submit" className="w-full">
            {isRegister ? <UserPlus className="w-4 h-4 mr-2" /> : <LogIn className="w-4 h-4 mr-2" />}
            {isRegister ? 'Create Account' : 'Sign In'}
          </Button>

          <p className="text-xs text-center text-muted-foreground">
            {isRegister ? 'Already have an account?' : "Don't have an account?"}{' '}
            <button type="button" onClick={() => { setIsRegister(!isRegister); setError(''); }} className="text-primary font-medium hover:underline">
              {isRegister ? 'Sign In' : 'Create Account'}
            </button>
          </p>

          {!isRegister && (
            <p className="text-xs text-center text-muted-foreground border-t border-border pt-3">
              Demo: <span className="font-medium text-foreground">admin / admin123</span>
            </p>
          )}
        </form>
      </div>
    </div>
  );
}
