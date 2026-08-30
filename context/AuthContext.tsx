'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, Role } from '@/types';
import { CURRENT_STUDENT, CURRENT_ADVISOR } from '@/lib/mockData';
import { getActiveUser, setActiveRole, resetDemoData, registerUser as storageRegisterUser } from '@/lib/storage';

interface Toast {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  title: string;
  message: string;
}

interface AuthContextType {
  user: User;
  role: Role;
  switchRole: (newRole: Role) => void;
  registerAccount: (newUser: User) => void;
  resetData: () => void;
  isLoading: boolean;
  toasts: Toast[];
  addToast: (toast: Omit<Toast, 'id'>) => void;
  removeToast: (id: string) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User>(CURRENT_STUDENT);
  const [role, setRole] = useState<Role>('student');
  const [isLoading, setIsLoading] = useState(true);
  const [toasts, setToasts] = useState<Toast[]>([]);

  useEffect(() => {
    try {
      const active = getActiveUser();
      setUser(active);
      setRole(active.role);
    } catch (e) {
      console.error('Error initializing user:', e);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const addToast = (toast: Omit<Toast, 'id'>) => {
    const id = `toast_${Date.now()}_${Math.random()}`;
    const newToast: Toast = { ...toast, id };
    setToasts((prev) => [...prev, newToast]);

    setTimeout(() => {
      removeToast(id);
    }, 4500);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const switchRole = (newRole: Role) => {
    const updated = setActiveRole(newRole);
    setUser(updated);
    setRole(newRole);
    addToast({
      type: 'info',
      title: 'Role Switched',
      message: `Active persona changed to ${newRole === 'faculty_advisor' ? 'Dr. K. Ramanathan (Advisor)' : 'Uthra S (Student)'}`,
    });
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('portal_data_updated'));
    }
  };

  const registerAccount = (newUser: User) => {
    const saved = storageRegisterUser(newUser);
    setUser(saved);
    setRole(saved.role);
    addToast({
      type: 'success',
      title: 'Registration Successful',
      message: `Welcome, ${saved.name}! Your ${saved.role === 'faculty_advisor' ? 'Faculty Advisor' : 'Student'} account is now active.`,
    });
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('portal_data_updated'));
    }
  };

  const resetData = () => {
    resetDemoData();
    const updated = setActiveRole('student');
    setUser(updated);
    setRole('student');
    addToast({
      type: 'success',
      title: 'Data Reset',
      message: 'Demo dataset restored to initial state.',
    });
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('portal_data_updated'));
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        role,
        switchRole,
        registerAccount,
        resetData,
        isLoading,
        toasts,
        addToast,
        removeToast,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
