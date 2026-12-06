import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';
import { User } from '../types';

export interface SendOtpResult {
  success: boolean;
  status?: number;
  message?: string;
  isNewUser?: boolean;
  resendIn?: number;
  retryAfter?: number;
}

export interface VerifyOtpResult {
  success: boolean;
  status?: number;
  message?: string;
  attemptsLeft?: number;
  locked?: boolean;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; message?: string }>;
  loginWithGoogle: (payload: {
    credential?: string;
    access_token?: string;
  }) => Promise<{ success: boolean; message?: string }>;
  register: (data: {
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
    password: string;
  }) => Promise<{ success: boolean; message?: string }>;
  sendOtp: (email: string) => Promise<SendOtpResult>;
  verifyOtp: (data: {
    email: string;
    code: string;
    fullName?: string;
  }) => Promise<VerifyOtpResult>;
  logout: () => Promise<void>;
  updateUser: (updated: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  });
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('token');
      if (token) {
        try {
          const res = await api.get('/auth/me');
          if (res.data.success) {
            setUser(res.data.user);
            localStorage.setItem('user', JSON.stringify(res.data.user));
          }
        } catch (err) {
          localStorage.removeItem('token');
          localStorage.removeItem('refreshToken');
          localStorage.removeItem('user');
          setUser(null);
        }
      }
      setLoading(false);
    };

    checkAuth();
  }, []);

  const login = async (email: string, password: string) => {
    try {
      const res = await api.post('/auth/login', { email, password });
      if (res.data.success) {
        const token = res.data.accessToken || res.data.token;
        localStorage.setItem('token', token);
        if (res.data.refreshToken) {
          localStorage.setItem('refreshToken', res.data.refreshToken);
        }
        localStorage.setItem('user', JSON.stringify(res.data.user));
        setUser(res.data.user);
        return { success: true };
      }
      return { success: false, message: 'Login failed' };
    } catch (err: any) {
      return {
        success: false,
        message: err.response?.data?.message || 'Invalid email or password',
      };
    }
  };

  const loginWithGoogle = async (payload: {
    credential?: string;
    access_token?: string;
  }) => {
    try {
      const res = await api.post('/auth/google', payload);
      if (res.data.success) {
        const token = res.data.accessToken || res.data.token;
        localStorage.setItem('token', token);
        if (res.data.refreshToken) {
          localStorage.setItem('refreshToken', res.data.refreshToken);
        }
        localStorage.setItem('user', JSON.stringify(res.data.user));
        setUser(res.data.user);
        return { success: true };
      }
      return { success: false, message: 'Google sign-in failed' };
    } catch (err: any) {
      return {
        success: false,
        message: err.response?.data?.message || 'Google sign-in failed',
      };
    }
  };

  const register = async (data: {
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
    password: string;
  }) => {
    try {
      const res = await api.post('/auth/register', data);
      if (res.data.success) {
        localStorage.setItem('token', res.data.accessToken);
        localStorage.setItem('refreshToken', res.data.refreshToken);
        localStorage.setItem('user', JSON.stringify(res.data.user));
        setUser(res.data.user);
        return { success: true };
      }
      return { success: false, message: 'Registration failed' };
    } catch (err: any) {
      return {
        success: false,
        message: err.response?.data?.message || 'Registration failed',
      };
    }
  };

  const sendOtp = async (email: string): Promise<SendOtpResult> => {
    try {
      const res = await api.post('/auth/send-otp', { email });
      return {
        success: true,
        isNewUser: res.data.isNewUser,
        resendIn: res.data.resendIn,
      };
    } catch (err: any) {
      return {
        success: false,
        status: err.response?.status,
        message: err.response?.data?.message,
        retryAfter: err.response?.data?.retryAfter,
      };
    }
  };

  const verifyOtp = async (data: {
    email: string;
    code: string;
    fullName?: string;
  }): Promise<VerifyOtpResult> => {
    try {
      const res = await api.post('/auth/verify-otp', data);
      const token = res.data.accessToken || res.data.token;
      localStorage.setItem('token', token);
      if (res.data.refreshToken) {
        localStorage.setItem('refreshToken', res.data.refreshToken);
      }
      localStorage.setItem('user', JSON.stringify(res.data.user));
      setUser(res.data.user);
      return { success: true };
    } catch (err: any) {
      return {
        success: false,
        status: err.response?.status,
        message: err.response?.data?.message,
        attemptsLeft: err.response?.data?.attemptsLeft,
        locked: err.response?.data?.locked,
      };
    }
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch (err) {
      // ignore
    } finally {
      localStorage.removeItem('token');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('user');
      setUser(null);
    }
  };

  const updateUser = (updated: Partial<User>) => {
    if (user) {
      const newUser = { ...user, ...updated };
      setUser(newUser);
      localStorage.setItem('user', JSON.stringify(newUser));
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: !!user,
        login,
        loginWithGoogle,
        register,
        sendOtp,
        verifyOtp,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
