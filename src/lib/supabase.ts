import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as WebBrowser from 'expo-web-browser';
import { User } from '../types';

WebBrowser.maybeCompleteAuthSession();

const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL || '';
const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || '';

export const isSupabaseConfigured = Boolean(
  SUPABASE_URL &&
  SUPABASE_ANON_KEY &&
  !SUPABASE_URL.includes('your-project')
);

export const supabase = createClient(
  SUPABASE_URL || 'https://placeholder.supabase.co',
  SUPABASE_ANON_KEY || 'placeholder-key',
  {
    auth: {
      storage: AsyncStorage,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
    },
  }
);

export function mapSupabaseUser(u: any): User {
  return {
    id: u.id,
    email: u.email || '',
    phone: u.phone || '',
    name:
      u.user_metadata?.full_name ||
      u.user_metadata?.name ||
      (u.email ? u.email.split('@')[0] : u.phone ? 'Phone User' : 'FlowPilot User'),
    avatarUrl: u.user_metadata?.avatar_url,
  };
}

export function formatPhoneE164(countryCode: string, rawPhone: string): string {
  const digits = rawPhone.replace(/\D/g, '');
  const trimmed = digits.startsWith('0') ? digits.slice(1) : digits;
  const code = countryCode.startsWith('+') ? countryCode : `+${countryCode}`;
  return `${code}${trimmed}`;
}

export const loginWithEmail = async (email: string, password: string) => {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return { user: mapSupabaseUser(data.user), error: null };
};

export const signUpWithEmail = async (email: string, password: string, fullName: string) => {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: fullName },
      emailRedirectTo: 'flowpilot://auth/callback',
    },
  });
  if (error) throw error;
  return {
    user: data.user ? mapSupabaseUser(data.user) : null,
    session: data.session,
    error: null,
  };
};

export const resendVerificationEmail = async (email: string) => {
  const { error } = await supabase.auth.resend({
    type: 'signup',
    email,
  });
  if (error) throw error;
};

export const loginWithGoogle = async () => {
  const redirectUrl = 'flowpilot://auth/callback';
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: redirectUrl,
      skipBrowserRedirect: true,
    },
  });
  if (error) throw error;
  if (!data?.url) throw new Error('Unable to start Google sign-in.');

  const res = await WebBrowser.openAuthSessionAsync(data.url, redirectUrl);
  if (res.type === 'success' && res.url) {
    const hashPart = res.url.split('#')[1] || '';
    const queryPart = res.url.split('?')[1]?.split('#')[0] || '';
    const params = new URLSearchParams(hashPart || queryPart);

    const access_token = params.get('access_token');
    const refresh_token = params.get('refresh_token');
    const code = params.get('code');

    if (access_token && refresh_token) {
      const { data: sessData, error: sessErr } = await supabase.auth.setSession({
        access_token,
        refresh_token,
      });
      if (sessErr) throw sessErr;
      return { user: sessData.user ? mapSupabaseUser(sessData.user) : null, error: null };
    }

    if (code) {
      const { data: exData, error: exErr } = await supabase.auth.exchangeCodeForSession(code);
      if (exErr) throw exErr;
      return { user: exData.user ? mapSupabaseUser(exData.user) : null, error: null };
    }
  }

  if (res.type === 'cancel' || res.type === 'dismiss') {
    throw new Error('Google sign-in was cancelled.');
  }

  throw new Error('Google sign-in could not be completed.');
};

export const loginWithPhone = async (phoneE164: string) => {
  const { data, error } = await supabase.auth.signInWithOtp({ phone: phoneE164 });
  if (error) throw error;
  return { data, error: null };
};

export const verifyPhoneOtp = async (phoneE164: string, token: string) => {
  const { data, error } = await supabase.auth.verifyOtp({
    phone: phoneE164,
    token,
    type: 'sms',
  });
  if (error) throw error;
  if (!data.user) throw new Error('Verification failed.');
  return { user: mapSupabaseUser(data.user), error: null };
};

export const resetUserPassword = async (email: string) => {
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: 'flowpilot://auth/callback',
  });
  if (error) throw error;
  return { error: null };
};

export const updateUserProfile = async (fullName: string) => {
  const { data: userRes, error: authErr } = await supabase.auth.updateUser({
    data: { full_name: fullName },
  });
  if (authErr) throw authErr;

  if (userRes.user) {
    await supabase
      .from('profiles')
      .update({ full_name: fullName, updated_at: new Date().toISOString() })
      .eq('id', userRes.user.id);
  }
  return userRes.user ? mapSupabaseUser(userRes.user) : null;
};

export const deleteOwnAccount = async () => {
  const { error } = await supabase.rpc('delete_own_account');
  if (error) throw error;
  await supabase.auth.signOut();
};

export const signOutUser = async () => {
  await supabase.auth.signOut();
};
