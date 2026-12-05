import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../../navigation/AppNavigator';

type Nav = StackNavigationProp<RootStackParamList, 'Splash'>;

export const SplashScreen = () => {
  const navigation = useNavigation<Nav>();

  useEffect(() => {
    const timer = setTimeout(() => navigation.replace('Onboarding'), 1600);
    return () => clearTimeout(timer);
  }, []);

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
