import React, { createContext, useContext, useMemo, useState } from 'react';

export interface UserState {
  username: string;
  name: string;
  rights: {
    enterSuppliers: boolean;
    createInvoice: boolean;
    generate: boolean;
    validate: boolean;
    approve: boolean;
    journalize: boolean;
  };
}

type UserMeta = {
  name: string;
  rights: UserState['rights'];
};

interface AuthContextValue {
  user: UserState | null;
  login: (username: string, password: string) => Promise<UserState>;
  logout: () => void;
  users: Record<string, UserMeta>;
  updateUserRights: (username: string, rights: UserState['rights']) => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const seedUsers: Record<string, { name: string; password: string; rights: UserState['rights'] }> = {
  admin: {
    name: 'Admin',
    password: '00000',
    rights: {
      enterSuppliers: true,
      createInvoice: true,
      generate: true,
      validate: true,
      approve: true,
      journalize: true,
    },
  },
  user1: {
    name: 'User 1',
    password: '11111',
    rights: {
      enterSuppliers: false,
      createInvoice: false,
      generate: true,
      validate: true,
      approve: true,
      journalize: false,
    },
  },
  user2: {
    name: 'User 2',
    password: '22222',
    rights: {
      enterSuppliers: false,
      createInvoice: true,
      generate: false,
      validate: false,
      approve: false,
      journalize: false,
    },
  },
  user3: {
    name: 'User 3',
    password: '33333',
    rights: {
      enterSuppliers: true,
      createInvoice: false,
      generate: false,
      validate: true,
      approve: true,
      journalize: true,
    },
  },
  user4: {
    name: 'User 4',
    password: '44444',
    rights: {
      enterSuppliers: false,
      createInvoice: false,
      generate: false,
      validate: true,
      approve: false,
      journalize: true,
    },
  },
  user5: {
    name: 'User 5',
    password: '55555',
    rights: {
      enterSuppliers: false,
      createInvoice: false,
      generate: false,
      validate: false,
      approve: false,
      journalize: true,
    },
  },
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserState | null>(() => {
    const stored = window.sessionStorage.getItem('finora-user');
    if (!stored) return null;
    try {
      return JSON.parse(stored) as UserState;
    } catch {
      return null;
    }
  });

  const [users, setUsers] = useState<Record<string, UserMeta>>(() => {
    const stored = window.localStorage.getItem('finora-users');
    if (!stored) {
      return Object.fromEntries(
        Object.entries(seedUsers).map(([username, meta]) => [username, { name: meta.name, rights: meta.rights }])
      );
    }
    try {
      return JSON.parse(stored) as Record<string, UserMeta>;
    } catch {
      return Object.fromEntries(
        Object.entries(seedUsers).map(([username, meta]) => [username, { name: meta.name, rights: meta.rights }])
      );
    }
  });

  const [error, setError] = useState<string | null>(null);

  const saveUsers = (nextUsers: Record<string, UserMeta>) => {
    setUsers(nextUsers);
    window.localStorage.setItem('finora-users', JSON.stringify(nextUsers));
  };

  const login = async (username: string, password: string) => {
    const normalized = username.trim().toLowerCase();
    const seeded = seedUsers[normalized];
    if (!seeded || seeded.password !== password) {
      setError('Incorrect password');
      throw new Error('Incorrect password');
    }

    const userMeta = users[normalized] || { name: seeded.name, rights: seeded.rights };
    const nextUser = { username: normalized, name: userMeta.name, rights: userMeta.rights };
    setUser(nextUser);
    window.sessionStorage.setItem('finora-user', JSON.stringify(nextUser));
    setError(null);
    return nextUser;
  };

  const logout = () => {
    setUser(null);
    window.sessionStorage.removeItem('finora-user');
  };

  const updateUserRights = (username: string, rights: UserState['rights']) => {
    const nextUsers = {
      ...users,
      [username]: {
        ...users[username],
        rights,
      },
    };
    saveUsers(nextUsers);

    if (user?.username === username) {
      const updated = { ...user, rights };
      setUser(updated);
      window.sessionStorage.setItem('finora-user', JSON.stringify(updated));
    }
  };

  const value = useMemo(() => ({ user, login, logout, users, updateUserRights }), [user, users]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
