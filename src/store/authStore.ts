import { useState, useEffect } from 'react';

const AUTH_KEY = 'dashboard-auth';

// Hardcoded users
const USERS = [
  { username: 'admin', password: 'admin123', name: 'Admin User' },
  { username: 'demo', password: 'demo123', name: 'Demo User' },
];

export interface AuthUser {
  username: string;
  name: string;
}

function getStoredUser(): AuthUser | null {
  try {
    const data = localStorage.getItem(AUTH_KEY);
    return data ? JSON.parse(data) : null;
  } catch {
    return null;
  }
}

export function useAuth() {
  const [user, setUser] = useState<AuthUser | null>(getStoredUser);

  const login = (username: string, password: string): string | null => {
    const found = USERS.find(u => u.username === username && u.password === password);
    if (!found) return 'Invalid username or password';
    const authUser = { username: found.username, name: found.name };
    localStorage.setItem(AUTH_KEY, JSON.stringify(authUser));
    setUser(authUser);
    return null;
  };

  const register = (username: string, password: string, name: string): string | null => {
    if (username.length < 3) return 'Username must be at least 3 characters';
    if (password.length < 4) return 'Password must be at least 4 characters';
    if (!name.trim()) return 'Name is required';
    // Check if already exists in hardcoded list
    if (USERS.find(u => u.username === username)) return 'Username already exists';
    // Add to runtime list
    USERS.push({ username, password, name });
    const authUser = { username, name };
    localStorage.setItem(AUTH_KEY, JSON.stringify(authUser));
    setUser(authUser);
    return null;
  };

  const logout = () => {
    localStorage.removeItem(AUTH_KEY);
    setUser(null);
  };

  return { user, login, register, logout };
}
