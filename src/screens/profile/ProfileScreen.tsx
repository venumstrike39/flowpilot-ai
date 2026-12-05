import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { useTheme } from '../../hooks/useTheme';
import { useAuth } from '../../hooks/useAuth';
import { Toast, useToast } from '../../components/common/Toast';

type Nav = StackNavigationProp<RootStackParamList>;

interface ProfileItem {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  navKey: keyof RootStackParamList;
}

const MENU_ITEMS: ProfileItem[] = [
  { icon: 'person-outline', label: 'Account Information', navKey: 'EditProfile' },
  { icon: 'time-outline', label: 'Usage & Limits', navKey: 'UsageLimits' },
  { icon: 'grid-outline', label: 'Subscription', navKey: 'Subscription' },
  { icon: 'settings-outline', label: 'Appearance', navKey: 'Appearance' },
  { icon: 'notifications-outline', label: 'Notifications', navKey: 'Notifications' },
  { icon: 'lock-closed-outline', label: 'Security', navKey: 'Security' },
  { icon: 'shield-checkmark-outline', label: 'Privacy', navKey: 'Privacy' },
  { icon: 'help-circle-outline', label: 'Help & Support', navKey: 'Help' },
  { icon: 'sparkles-outline', label: 'About FlowPilot AI', navKey: 'About' },
];

export const ProfileScreen = () => {
  const { colors } = useTheme();
  const { user, signOut } = useAuth();
  const navigation = useNavigation<Nav>();
  const insets = useSafeAreaInsets();
  const { toastMsg, toastVisible, showToast, hideToast } = useToast();

  const handleSignOut = () => {
    Alert.alert(
      'Sign Out?',
      'You will return to the login screen.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: () => {
            signOut();
            (navigation as any).reset({
              index: 0,
              routes: [{ name: 'Auth' }],
            });
          },
        },
      ]
    );
  };

  const displayName = user?.name || 'Your Name';
  const displayEmail = user?.email || (user?.phone ? user.phone : 'you@example.com');
  const initials = displayName
    .split(' ')
    .map(p => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase() || 'FP';

  return (
    <View style={[styles.container, { backgroundColor: colors.bg, paddingTop: insets.top }]}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.headerTitle, { color: colors.ink }]}>Profile</Text>
          <TouchableOpacity
            style={[styles.gearBtn, { backgroundColor: colors.card, borderColor: colors.line }]}
            onPress={() => navigation.navigate('Appearance')}
            accessibilityLabel="Settings"
          >
            <Ionicons name="settings-outline" size={20} color={colors.ink} />
          </TouchableOpacity>
        </View>

        {/* User Card */}
        <View style={[styles.userCard, { backgroundColor: colors.card, borderColor: colors.line }]}>
          <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
            <Text style={styles.avatarText}>{initials}</Text>
          </View>
          <Text style={[styles.userName, { color: colors.ink }]}>{displayName}</Text>
          <Text style={[styles.userEmail, { color: colors.secondary }]}>{displayEmail}</Text>
          <TouchableOpacity
            style={[styles.editProfileBtn, { backgroundColor: colors.el, borderColor: colors.line }]}
            onPress={() => navigation.navigate('EditProfile')}
          >
            <Text style={[styles.editProfileText, { color: colors.ink }]}>Edit Profile</Text>
          </TouchableOpacity>
        </View>

        {/* Menu list */}
        <View style={[styles.menuList, { borderColor: colors.line }]}>
          {MENU_ITEMS.map((item, index) => (
            <TouchableOpacity
              key={index}
              style={[styles.menuRow, { borderBottomColor: colors.line }]}
              onPress={() => navigation.navigate(item.navKey as any)}
            >
              <Ionicons name={item.icon} size={20} color={colors.secondary} style={styles.menuIcon} />
              <Text style={[styles.menuLabel, { color: colors.ink }]}>{item.label}</Text>
              <Ionicons name="chevron-forward" size={18} color={colors.muted} />
            </TouchableOpacity>
          ))}

          {/* Sign Out row */}
          <TouchableOpacity style={[styles.menuRow, { borderBottomWidth: 0 }]} onPress={handleSignOut}>
            <Ionicons name="log-out-outline" size={20} color={colors.error} style={styles.menuIcon} />
            <Text style={[styles.menuLabel, { color: colors.error }]}>Sign Out</Text>
            <Ionicons name="chevron-forward" size={18} color={colors.error} />
          </TouchableOpacity>
        </View>
      </ScrollView>
      <Toast message={toastMsg} visible={toastVisible} onHide={hideToast} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingHorizontal: 20, paddingBottom: 110 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
  },
  headerTitle: { fontSize: 26, fontWeight: '700' },
  gearBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  userCard: {
    alignItems: 'center',
    padding: 24,
    borderRadius: 16,
    borderWidth: 1,
    marginTop: 12,
  },
  avatar: {
    width: 76,
    height: 76,
    borderRadius: 38,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  avatarText: {
    fontSize: 26,
    fontWeight: '700',
    color: '#fff',
  },
  userName: { fontSize: 20, fontWeight: '700' },
  userEmail: { fontSize: 13, marginTop: 4 },
  editProfileBtn: {
    marginTop: 16,
    paddingHorizontal: 20,
    height: 42,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  editProfileText: { fontSize: 14, fontWeight: '600' },
  menuList: {
    marginTop: 20,
    borderRadius: 16,
    overflow: 'hidden',
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 56,
    paddingHorizontal: 6,
    borderBottomWidth: 1,
  },
  menuIcon: { marginRight: 14 },
  menuLabel: { flex: 1, fontSize: 14, fontWeight: '500' },
});
