import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AuthStackParamList } from '../../navigation/AuthNavigator';
import { useTheme } from '../../hooks/useTheme';
import { useAuth } from '../../hooks/useAuth';
import { Input } from '../../components/common/Input';
import { Button } from '../../components/common/Button';
import { Toast, useToast } from '../../components/common/Toast';
import { signUpWithEmail } from '../../lib/supabase';

type Nav = StackNavigationProp<AuthStackParamList>;

export const SignUpScreen = () => {
  const { colors } = useTheme();
  const { signIn } = useAuth();
  const navigation = useNavigation<Nav>();
  const insets = useSafeAreaInsets();
  const { toastMsg, toastVisible, showToast, hideToast } = useToast();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [accepted, setAccepted] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const e: Record<string, string> = {};
    if (name.trim().length < 2 || name.trim().length > 60)
      e.name = 'Name must be 2–60 characters.';
    if (!/^\S+@\S+\.\S+$/.test(email.trim()))
      e.email = 'Enter a valid email address.';
    if (password.length < 8)
      e.password = 'Use at least 8 characters.';
    if (password !== confirmPassword)
      e.confirmPassword = 'Passwords do not match.';
    if (!accepted)
      e.terms = 'Please accept the terms to continue.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSignUp = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      const { user, session } = await signUpWithEmail(email.trim(), password, name.trim());
      if (session && user) {
        signIn(user);
        (navigation as any).replace('MainTabs');
      } else {
        navigation.navigate('VerifyEmail', { email: email.trim() });
      }
    } catch (err: any) {
      showToast(err?.message || 'Sign up failed. Please try again.');
    } finally {
      setLoading(false);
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
        <Text style={[styles.title, { color: colors.ink }]}>Create Account</Text>

        <Input
          label="Full name"
          placeholder="Your name"
          value={name}
          onChangeText={setName}
          error={errors.name}
        />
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
          label="Password (8+ characters)"
          placeholder="Password"
          isPassword
          value={password}
          onChangeText={setPassword}
          error={errors.password}
        />
        <Input
          label="Confirm password"
          placeholder="Repeat password"
          isPassword
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          error={errors.confirmPassword}
        />

        <TouchableOpacity
          style={styles.termsRow}
          onPress={() => setAccepted(a => !a)}
          activeOpacity={0.8}
        >
          <View style={[
            styles.checkbox,
            { borderColor: colors.line, backgroundColor: accepted ? colors.primary : 'transparent' }
          ]}>
            {accepted && <Ionicons name="checkmark" size={14} color="#fff" />}
          </View>
          <Text style={[styles.termsText, { color: colors.secondary }]}>
            I accept the Terms and Privacy Policy
          </Text>
        </TouchableOpacity>
        {errors.terms ? (
          <Text style={[styles.error, { color: colors.error }]}>{errors.terms}</Text>
        ) : null}

        <Button title="Create Account" onPress={handleSignUp} loading={loading} />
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
  termsRow: { flexDirection: 'row', alignItems: 'center', marginTop: 16, gap: 10 },
  checkbox: {
    width: 22, height: 22, borderRadius: 6, borderWidth: 1,
    alignItems: 'center', justifyContent: 'center',
  },
  termsText: { flex: 1, fontSize: 13 },
  error: { fontSize: 12, marginTop: 4 },
});
