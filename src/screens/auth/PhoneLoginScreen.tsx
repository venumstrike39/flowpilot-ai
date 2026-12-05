import React, { useState, useRef } from 'react';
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
import { mockPhoneLogin, mockVerifyOtp } from '../../lib/supabase';

type Nav = StackNavigationProp<RootStackParamList>;

const COUNTRY_CODE = '+92';

export const PhoneLoginScreen = () => {
  const { colors } = useTheme();
  const { signIn } = useAuth();
  const navigation = useNavigation<Nav>();
  const insets = useSafeAreaInsets();
  const { toastMsg, toastVisible, showToast, hideToast } = useToast();

  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [loading, setLoading] = useState(false);
  const [phoneError, setPhoneError] = useState('');
  const [otpError, setOtpError] = useState('');

  const otpInputs = useRef<(TextInput | null)[]>([]);

  const handleSendOtp = async () => {
    if (phone.trim().length < 10) {
      setPhoneError('Enter a valid phone number.');
      return;
    }
    setPhoneError('');
    setLoading(true);
    await mockPhoneLogin(COUNTRY_CODE + phone.trim());
    setLoading(false);
    setStep('otp');
    showToast('OTP sent! (Prototype: use any 6 digits)');
  };

  const handleVerify = async () => {
    if (otp.length < 6) {
      setOtpError('Enter the 6-digit OTP.');
      return;
    }
    setOtpError('');
    setLoading(true);
    const { user } = await mockVerifyOtp(COUNTRY_CODE + phone, otp);
    setLoading(false);
    if (user) {
      signIn({ id: user.id, email: '', name: 'Phone User' });
      navigation.replace('MainTabs');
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
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="chevron-back" size={20} color={colors.ink} />
          </TouchableOpacity>

          <Text style={[styles.title, { color: colors.ink }]}>Phone Login</Text>
          <Text style={[styles.sub, { color: colors.secondary }]}>
            {step === 'phone'
              ? 'Enter your phone number to receive an OTP.'
              : `Enter the 6-digit code sent to ${COUNTRY_CODE}${phone}`}
          </Text>

          {step === 'phone' ? (
            <>
              <Text style={[styles.label, { color: colors.ink }]}>Phone Number</Text>
              <View style={[styles.phoneRow, { borderColor: phoneError ? colors.error : colors.line, backgroundColor: colors.bg2 }]}>
                <Text style={[styles.code, { color: colors.ink }]}>{COUNTRY_CODE}</Text>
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
                      const arr = otp.split('');
                      arr[i] = val;
                      const next = arr.join('');
                      setOtp(next);
                      if (val && i < 5) otpInputs.current[i + 1]?.focus();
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
                title="Resend OTP"
                variant="secondary"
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
  code: { fontSize: 15, marginRight: 8 },
  phoneInput: { flex: 1, fontSize: 15 },
  otpRow: { flexDirection: 'row', gap: 10, marginTop: 4 },
  otpBox: {
    flex: 1, height: 56, borderWidth: 1, borderRadius: 12,
    textAlign: 'center', fontSize: 22, fontWeight: '700',
  },
  error: { fontSize: 12, marginTop: 4 },
  backLink: { alignItems: 'center', marginTop: 20, paddingVertical: 8 },
  backText: { fontSize: 14 },
});
