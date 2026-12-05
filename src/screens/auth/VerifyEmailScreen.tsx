import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AuthStackParamList } from '../../navigation/AuthNavigator';
import { useTheme } from '../../hooks/useTheme';
import { Button } from '../../components/common/Button';
import { Toast, useToast } from '../../components/common/Toast';

type Route = RouteProp<AuthStackParamList, 'VerifyEmail'>;

export const VerifyEmailScreen = () => {
  const { colors } = useTheme();
  const navigation = useNavigation();
  const route = useRoute<Route>();
  const insets = useSafeAreaInsets();
  const { toastMsg, toastVisible, showToast, hideToast } = useToast();

  const email = route.params?.email || 'you@example.com';

  return (
    <View style={[styles.container, { backgroundColor: colors.bg, paddingTop: insets.top }]}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <TouchableOpacity
          style={[styles.backBtn, { backgroundColor: colors.card }]}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="chevron-back" size={20} color={colors.ink} />
        </TouchableOpacity>

        <Text style={[styles.title, { color: colors.ink }]}>Verify your email</Text>
        <Text style={[styles.body, { color: colors.secondary }]}>
          We sent a verification link to{' '}
          <Text style={{ fontWeight: '700', color: colors.ink }}>{email}</Text>.
          {' '}Open it, then come back and tap the button below.
        </Text>

        <Button
          title="I've verified, continue"
          onPress={() => showToast('Not verified yet (prototype).')}
        />
        <Button
          title="Resend email"
          variant="secondary"
          onPress={() => showToast('Prototype: no email sent. Real app adds a resend cooldown.')}
          style={{ marginTop: 12 }}
        />
        <TouchableOpacity style={styles.backLink} onPress={() => navigation.goBack()}>
          <Text style={[styles.backText, { color: colors.secondary }]}>Back to login</Text>
        </TouchableOpacity>

        <View style={[styles.note, { borderColor: colors.warning }]}>
          <Text style={[styles.noteText, { color: colors.warning }]}>
            Prototype: no email is sent. The real app waits for Supabase to confirm.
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
  body: { fontSize: 15, lineHeight: 23, marginTop: 8 },
  backLink: { alignItems: 'center', marginTop: 12, paddingVertical: 8 },
  backText: { fontSize: 14 },
  note: { borderWidth: 1, borderRadius: 14, padding: 12, marginTop: 16 },
  noteText: { fontSize: 13, lineHeight: 19 },
});
