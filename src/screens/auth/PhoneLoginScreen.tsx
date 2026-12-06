import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, KeyboardAvoidingView, Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { useTheme } from '../../hooks/useTheme';
import { useAuth } from '../../hooks/useAuth';
import { Button } from '../../components/common/Button';
import { Toast, useToast } from '../../components/common/Toast';
import { formatPhoneE164, loginWithPhone, verifyPhoneOtp } from '../../lib/supabase';

type Nav = StackNavigationProp<RootStackParamList>;

const COUNTRY_CODES = ['+92', '+1', '+44', '+971', '+91', '+966'];

export const PhoneLoginScreen = () => {
  const { colors } = useTheme();
  const { signIn } = useAuth();
  const navigation = useNavigation<Nav>();
  const insets = useSafeAreaInsets();
  const { toastMsg, toastVisible, showToast, hideToast } = useToast();

  const [countryCode, setCountryCode] = useState('+92');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [loading, setLoading] = useState(false);
  const [phoneError, setPhoneError] = useState('');
  const [otpError, setOtpError] = useState('');
  const [cooldown, setCooldown] = useState(0);

  const otpInputs = useRef<(any | null)[]>([]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown(c => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const cycleCountryCode = () => {
    const idx = COUNTRY_CODES.indexOf(countryCode);
    setCountryCode(COUNTRY_CODES[(idx + 1) % COUNTRY_CODES.length]);
  };

  const handleSendOtp = async () => {
    const digits = phone.replace(/\D/g, '');
    if (digits.length < 9 || digits.length > 13) {
      setPhoneError('Enter a valid phone number (e.g. 3001234567).');
      return;
    }
    setPhoneError('');
    setLoading(true);
    try {
      const formatted = formatPhoneE164(countryCode, digits);
      await loginWithPhone(formatted);
      setStep('otp');
      setCooldown(30);
      showToast(`Verification code sent to ${formatted}`);
    } catch (err: any) {
      const msg = err?.message || 'Could not send OTP.';
      if (msg.toLowerCase().includes('provider') || msg.toLowerCase().includes('sms')) {
        setPhoneError('SMS provider (Twilio/MessageBird) is not enabled in Supabase Phone Auth.');
      } else {
        setPhoneError(msg);
      }
      showToast(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async () => {
    if (otp.length < 6) {
      setOtpError('Enter the 6-digit OTP code.');
      return;
    }
    setOtpError('');
    setLoading(true);
    try {
      const formatted = formatPhoneE164(countryCode, phone);
      const { user } = await verifyPhoneOtp(formatted, otp);
      if (user) {
        signIn(user);
        (navigation as any).replace('MainTabs');
      }
    } catch (err: any) {
      const msg = err?.message || 'Invalid or expired OTP code.';
      setOtpError(msg);
      showToast(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={[styles.container, { backgroundColor: colors.bg, paddingTop: insets.top }]}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <TouchableOpacity
            style={[styles.backBtn, { backgroundColor: colors.card }]}
            onPress={() => (step === 'otp' ? setStep('phone') : navigation.goBack())}
          >
            <Ionicons name="chevron-back" size={20} color={colors.ink} />
          </TouchableOpacity>

          <Text style={[styles.title, { color: colors.ink }]}>Phone Login</Text>
          <Text style={[styles.sub, { color: colors.secondary }]}>
            {step === 'phone'
              ? 'Enter your mobile number to receive an SMS verification code.'
              : `Enter the 6-digit code sent to ${formatPhoneE164(countryCode, phone)}`}
          </Text>

          {step === 'phone' ? (
            <>
              <Text style={[styles.label, { color: colors.ink }]}>Phone Number</Text>
              <View style={[styles.phoneRow, { borderColor: phoneError ? colors.error : colors.line, backgroundColor: colors.bg2 }]}>
                <TouchableOpacity onPress={cycleCountryCode} style={styles.codeBtn}>
                  <Text style={[styles.code, { color: colors.ink }]}>{countryCode}</Text>
                  <Ionicons name="chevron-down" size={14} color={colors.muted} />
                </TouchableOpacity>
                <TextInput
                  style={[styles.phoneInput, { color: colors.ink }]}
                  placeholder="3001234567"
                  placeholderTextColor={colors.muted}
                  keyboardType="phone-pad"
                  value={phone}
                  onChangeText={setPhone}
                />
              </View>
              {phoneError ? <Text style={[styles.error, { color: colors.error }]}>{phoneError}</Text> : null}
              <Button title="Send OTP" onPress={handleSendOtp} loading={loading} />
            </>
          ) : (
            <>
              <Text style={[styles.label, { color: colors.ink }]}>OTP Code</Text>
              <View style={styles.otpRow}>
                {[...Array(6)].map((_, i) => (
                  <TextInput
                    key={i}
                    ref={ref => { otpInputs.current[i] = ref; }}
                    style={[styles.otpBox, {
                      borderColor: otpError ? colors.error : colors.line,
                      backgroundColor: colors.bg2,
                      color: colors.ink,
                    }]}
                    maxLength={1}
                    keyboardType="number-pad"
                    value={otp[i] || ''}
                    onChangeText={val => {
                      const clean = val.replace(/\D/g, '');
                      const arr = otp.split('');
                      arr[i] = clean;
                      const next = arr.join('').slice(0, 6);
                      setOtp(next);
                      if (clean && i < 5) otpInputs.current[i + 1]?.focus();
                    }}
                    onKeyPress={({ nativeEvent }) => {
                      if (nativeEvent.key === 'Backspace' && !otp[i] && i > 0) {
                        otpInputs.current[i - 1]?.focus();
                      }
                    }}
                  />
                ))}
              </View>
              {otpError ? <Text style={[styles.error, { color: colors.error }]}>{otpError}</Text> : null}
              <Button title="Verify OTP" onPress={handleVerify} loading={loading} />
              <Button
                title={cooldown > 0 ? `Resend OTP (${cooldown}s)` : 'Resend OTP'}
                variant="secondary"
                disabled={cooldown > 0 || loading}
                onPress={handleSendOtp}
                style={{ marginTop: 12 }}
              />
            </>
          )}

          <TouchableOpacity style={styles.backLink} onPress={() => navigation.goBack()}>
            <Text style={[styles.backText, { color: colors.secondary }]}>
              Back to login
            </Text>
          </TouchableOpacity>
        </ScrollView>
        <Toast message={toastMsg} visible={toastVisible} onHide={hideToast} />
      </View>
    </KeyboardAvoidingView>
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
  sub: { fontSize: 14, marginTop: 6 },
  label: { fontSize: 13, fontWeight: '600', marginTop: 20, marginBottom: 8 },
  phoneRow: {
    flexDirection: 'row', alignItems: 'center',
    borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, minHeight: 52,
  },
  codeBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, marginRight: 10, paddingRight: 8 },
  code: { fontSize: 15, fontWeight: '600' },
  phoneInput: { flex: 1, fontSize: 15 },
  otpRow: { flexDirection: 'row', gap: 10, marginTop: 4 },
  otpBox: {
    flex: 1, height: 56, borderWidth: 1, borderRadius: 12,
    textAlign: 'center', fontSize: 22, fontWeight: '700',
  },
  error: { fontSize: 12, marginTop: 6 },
  backLink: { alignItems: 'center', marginTop: 20, paddingVertical: 8 },
  backText: { fontSize: 14 },
});
