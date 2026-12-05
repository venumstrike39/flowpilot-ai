import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AuthStackParamList } from '../../navigation/AuthNavigator';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { useTheme } from '../../hooks/useTheme';
import { useAuth } from '../../hooks/useAuth';
import { Input } from '../../components/common/Input';
import { Button } from '../../components/common/Button';
import { Toast, useToast } from '../../components/common/Toast';
import { mockLogin, mockGoogleLogin } from '../../lib/supabase';

type Nav = StackNavigationProp<AuthStackParamList & RootStackParamList>;

export const LoginScreen = () => {
  const { colors } = useTheme();
  const { signIn } = useAuth();
  const navigation = useNavigation<Nav>();
  const insets = useSafeAreaInsets();
  const { toastMsg, toastVisible, showToast, hideToast } = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) e.email = 'Enter a valid email address.';
    if (!password) e.password = 'Password is required.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleLogin = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      const { user } = await mockLogin(email.trim(), password);
      if (user) {
        signIn({ id: user.id, email: user.email, name: user.name });
        (navigation as any).replace('MainTabs');
      }
    } catch {
      showToast('Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setGoogleLoading(true);
    try {
      const { user } = await mockGoogleLogin();
      if (user) {
        signIn({ id: user.id, email: user.email, name: user.name });
        (navigation as any).replace('MainTabs');
      }
    } catch {
      showToast('Google sign-in failed.');
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.bg, paddingTop: insets.top }]}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <TouchableOpacity
          style={[styles.backBtn, { backgroundColor: colors.card }]}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="chevron-back" size={20} color={colors.ink} />
        </TouchableOpacity>

        <Text style={[styles.title, { color: colors.ink }]}>Welcome Back</Text>
        <Text style={[styles.sub, { color: colors.secondary }]}>
          Sign in to continue to FlowPilot AI
        </Text>

        <Input
          label="Email"
          placeholder="you@example.com"
          keyboardType="email-address"
          autoCapitalize="none"
          value={email}
          onChangeText={setEmail}
          error={errors.email}
        />
        <Input
          label="Password"
          placeholder="Your password"
          isPassword
          value={password}
          onChangeText={setPassword}
          error={errors.password}
        />

        <TouchableOpacity onPress={() => navigation.navigate('ForgotPassword')}>
          <Text style={[styles.forgot, { color: colors.primary }]}>Forgot Password?</Text>
        </TouchableOpacity>

        <Button title="Log In" onPress={handleLogin} loading={loading} />

        {/* Divider */}
        <View style={styles.divider}>
          <View style={[styles.line, { backgroundColor: colors.line }]} />
          <Text style={[styles.orText, { color: colors.muted }]}>or continue with</Text>
          <View style={[styles.line, { backgroundColor: colors.line }]} />
        </View>

        {/* Social Buttons */}
        <Button
          title="Continue with Google"
          onPress={handleGoogle}
          variant="secondary"
          loading={googleLoading}
          style={{ marginTop: 0 }}
          icon={<Ionicons name="logo-google" size={18} color={colors.ink} />}
        />
        <Button
          title="Continue with Phone Number"
          onPress={() => navigation.navigate('PhoneLogin')}
          variant="secondary"
          style={{ marginTop: 12 }}
          icon={<Ionicons name="call-outline" size={18} color={colors.ink} />}
        />

        <View style={styles.signupRow}>
          <Text style={[styles.signupText, { color: colors.secondary }]}>New here? </Text>
          <TouchableOpacity onPress={() => navigation.navigate('SignUp')}>
            <Text style={[styles.signupLink, { color: colors.primary }]}>Create Account</Text>
          </TouchableOpacity>
        </View>

        <View style={[styles.note, { borderColor: colors.warning }]}>
          <Text style={[styles.noteText, { color: colors.warning }]}>
            Prototype: no real authentication. In the real app this signs in through Supabase Auth.
          </Text>
        </View>
      </ScrollView>
      <Toast message={toastMsg} visible={toastVisible} onHide={hideToast} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { padding: 20, paddingBottom: 48 },
  backBtn: {
    width: 44, height: 44, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center',
  },
  title: { fontSize: 28, fontWeight: '700', marginTop: 24 },
  sub: { fontSize: 13, marginTop: 4 },
  forgot: { fontSize: 14, fontWeight: '600', marginTop: 8, alignSelf: 'flex-start' },
  divider: { flexDirection: 'row', alignItems: 'center', marginTop: 20, gap: 8 },
  line: { flex: 1, height: 1 },
  orText: { fontSize: 12 },
  signupRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 24 },
  signupText: { fontSize: 13 },
  signupLink: { fontSize: 13, fontWeight: '600' },
  note: { borderWidth: 1, borderRadius: 14, padding: 12, marginTop: 16 },
  noteText: { fontSize: 13, lineHeight: 19 },
});
