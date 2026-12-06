import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { useAuth } from '../../hooks/useAuth';

type Nav = StackNavigationProp<RootStackParamList, 'Splash'>;

export const SplashScreen = () => {
  const navigation = useNavigation<Nav>();
  const { user, isLoading } = useAuth();

  useEffect(() => {
    if (isLoading) return;
    const timer = setTimeout(() => {
      if (user) {
        navigation.replace('MainTabs');
      } else {
        navigation.replace('Onboarding');
      }
    }, 1200);
    return () => clearTimeout(timer);
  }, [isLoading, user]);

  return (
    <LinearGradient colors={['#0B1020', '#1a0a3d']} style={styles.container}>
      <View style={styles.logoWrap}>
        <LinearGradient colors={['#8B5CF6', '#6D28D9']} style={styles.logo}>
          <Ionicons name="git-branch" size={42} color="#fff" />
        </LinearGradient>
        <Text style={styles.title}>FlowPilot AI</Text>
        <Text style={styles.sub}>Automate Smarter. Work Faster.</Text>
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  logoWrap: { alignItems: 'center' },
  logo: {
    width: 88,
    height: 88,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  title: { fontSize: 30, fontWeight: '700', color: '#F8FAFC', marginBottom: 4 },
  sub: { fontSize: 14, color: '#AAB4CC' },
});
