import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Supabase credentials - configurable from environment or defaults
const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL || 'https://xyzcompany.supabase.co';
const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.e30.placeholder';

export const isConfigured = Boolean(
  process.env.EXPO_PUBLIC_SUPABASE_URL &&
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY &&
  !process.env.EXPO_PUBLIC_SUPABASE_URL.includes('your-project')
);

// Initialize Supabase client
export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

// ─── AUTHENTICATION HELPERS ──────────────────────────────────────────────────

export const loginWithEmail = async (email: string, password: string) => {
  if (isConfigured) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return {
      user: {
        id: data.user.id,
        email: data.user.email || email,
        name: data.user.user_metadata?.full_name || 'FlowPilot User',
      },
      error: null,
    };
  }

  // Seamless prototype fallback
  await new Promise(r => setTimeout(r, 600));
  return {
    user: { id: 'usr_1', email, name: email.split('@')[0] || 'FlowPilot User' },
    error: null,
  };
};

export const signUpWithEmail = async (email: string, password: string, fullName: string) => {
  if (isConfigured) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName } },
    });
    if (error) throw error;
    return {
      user: data.user ? { id: data.user.id, email: data.user.email || email, name: fullName } : null,
      error: null,
    };
  }

  await new Promise(r => setTimeout(r, 600));
  return {
    user: { id: 'usr_1', email, name: fullName },
    error: null,
  };
};

export const loginWithGoogle = async () => {
  if (isConfigured) {
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: 'flowpilot://auth/callback',
      },
    });
    if (error) throw error;
    return { data, error: null };
  }

  // Mock Google sign-in
  await new Promise(r => setTimeout(r, 600));
  return {
    user: { id: 'usr_google', email: 'google.user@gmail.com', name: 'Google User' },
    error: null,
  };
};

export const loginWithPhone = async (phone: string) => {
  if (isConfigured) {
    const { data, error } = await supabase.auth.signInWithOtp({ phone });
    if (error) throw error;
    return { data, error: null };
  }

  await new Promise(r => setTimeout(r, 500));
  return { phone, error: null };
};

export const verifyPhoneOtp = async (phone: string, token: string) => {
  if (isConfigured) {
    const { data, error } = await supabase.auth.verifyOtp({
      phone,
      token,
      type: 'sms',
    });
    if (error) throw error;
    return {
      user: {
        id: data.user?.id || 'usr_phone',
        email: '',
        name: 'Phone User',
        phone,
      },
      error: null,
    };
  }

  await new Promise(r => setTimeout(r, 600));
  return {
    user: { id: 'usr_phone', email: '', name: 'Phone User', phone },
    error: null,
  };
};

export const resetUserPassword = async (email: string) => {
  if (isConfigured) {
    const { error } = await supabase.auth.resetPasswordForEmail(email);
    if (error) throw error;
    return { error: null };
  }
  await new Promise(r => setTimeout(r, 500));
  return { error: null };
};

export const signOutUser = async () => {
  if (isConfigured) {
    await supabase.auth.signOut();
  }
  await new Promise(r => setTimeout(r, 200));
};

// Aliases for compatibility
export const mockLogin = loginWithEmail;
export const mockSignUp = signUpWithEmail;
export const mockGoogleLogin = loginWithGoogle;
export const mockPhoneLogin = loginWithPhone;
export const mockVerifyOtp = verifyPhoneOtp;
export const mockResetPassword = resetUserPassword;
export const mockSignOut = signOutUser;
