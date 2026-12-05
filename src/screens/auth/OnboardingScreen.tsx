import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { useTheme } from '../../hooks/useTheme';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type Nav = StackNavigationProp<RootStackParamList, 'Onboarding'>;

const SLIDES = [
  {
    title: 'Your AI Workspace.',
    body: 'Create content, explore ideas, and get help with everyday tasks.',
    icon: 'sparkles' as const,
  },
  {
    title: 'Automate Repetitive Work.',
    body: 'Build reusable workflows to reduce repetitive tasks.',
    icon: 'git-branch' as const,
  },
  {
    title: 'Create More in Less Time.',
    body: 'Generate scripts, captions, and content ideas with one tap.',
    icon: 'chatbubble-ellipses' as const,
  },
];

const { width } = Dimensions.get('window');

export const OnboardingScreen = () => {
  const { colors } = useTheme();
  const navigation = useNavigation<Nav>();
  const insets = useSafeAreaInsets();
  const [slide, setSlide] = useState(0);

  const goLogin = () => navigation.replace('Auth');

  return (
    <View style={[styles.container, { backgroundColor: colors.bg, paddingTop: insets.top }]}>
      <TouchableOpacity style={styles.skipBtn} onPress={goLogin}>
        <Text style={[styles.skipText, { color: colors.primary }]}>Skip</Text>
      </TouchableOpacity>

      {/* Illustration */}
      <LinearGradient
        colors={['#8B5CF6', '#22D3EE']}
        style={styles.illustration}
      >
        <Ionicons name={SLIDES[slide].icon} size={72} color="#fff" />
      </LinearGradient>

      {/* Dots */}
      <View style={styles.dots}>
        {SLIDES.map((_, i) => (
          <View
            key={i}
            style={[
              styles.dot,
              { backgroundColor: i === slide ? colors.primary : colors.line },
              i === slide && styles.dotActive,
            ]}
          />
        ))}
      </View>

      <Text style={[styles.title, { color: colors.ink }]}>{SLIDES[slide].title}</Text>
      <Text style={[styles.body, { color: colors.secondary }]}>{SLIDES[slide].body}</Text>

      <View style={{ flex: 1 }} />

      <View style={[styles.footer, { paddingBottom: insets.bottom + 24 }]}>
        <TouchableOpacity
          style={[styles.btn, { backgroundColor: colors.primary }]}
          onPress={() => {
            if (slide < 2) setSlide(s => s + 1);
            else goLogin();
          }}
        >
          <Text style={styles.btnText}>{slide === 2 ? 'Get Started' : 'Next'}</Text>
        </TouchableOpacity>
        {slide > 0 && (
          <TouchableOpacity style={styles.backBtn} onPress={() => setSlide(s => s - 1)}>
            <Text style={[styles.backText, { color: colors.secondary }]}>Back</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 24 },
  skipBtn: { alignSelf: 'flex-end', paddingVertical: 8 },
  skipText: { fontSize: 14, fontWeight: '600' },
  illustration: {
    height: width * 0.65,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 24,
  },
  dots: { flexDirection: 'row', gap: 8, justifyContent: 'center', marginTop: 24 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  dotActive: { width: 24 },
  title: { fontSize: 28, fontWeight: '700', lineHeight: 34, marginTop: 20 },
  body: { fontSize: 15, lineHeight: 23, marginTop: 8 },
  footer: { gap: 0 },
  btn: {
    height: 52, borderRadius: 14, alignItems: 'center',
    justifyContent: 'center', marginTop: 16,
  },
  btnText: { color: '#fff', fontSize: 15, fontWeight: '600' },
  backBtn: { alignItems: 'center', marginTop: 8, paddingVertical: 10 },
  backText: { fontSize: 14 },
});
