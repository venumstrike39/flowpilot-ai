import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { useTheme } from '../../hooks/useTheme';

type Nav = StackNavigationProp<RootStackParamList>;

const FEATURES = [
  { title: 'Social Media Caption', subtitle: 'Short posts that fit your platform', icon: 'phone-portrait-outline' },
  { title: 'Video Script', subtitle: 'Hooks, scenes and calls to action', icon: 'videocam-outline' },
  { title: 'Video Title', subtitle: 'Clickable titles for your videos', icon: 'text-outline' },
  { title: 'Video Description', subtitle: 'Searchable descriptions', icon: 'document-text-outline' },
  { title: 'Hashtag Generator', subtitle: 'Relevant tags for reach', icon: 'pricetag-outline' },
  { title: 'Content Ideas', subtitle: 'Fresh topics to publish', icon: 'bulb-outline' },
];

export const ContentStudioScreen = () => {
  const { colors } = useTheme();
  const navigation = useNavigation<Nav>();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <ScrollView contentContainerStyle={[styles.scroll, { paddingTop: insets.top + 8, paddingBottom: 90 }]}>
        <Text style={[styles.title, { color: colors.ink }]}>Content Studio</Text>
        <Text style={[styles.sub, { color: colors.secondary }]}>Turn ideas into content.</Text>

        <View style={styles.grid}>
          {FEATURES.map((f, i) => (
            <TouchableOpacity
              key={i}
              style={[styles.card, { backgroundColor: colors.card, borderColor: colors.line }]}
              onPress={() => navigation.navigate('GenerateContent', { featureIndex: i })}
            >
              <View style={[styles.icon, { backgroundColor: colors.el }]}>
                <Ionicons name={f.icon as any} size={22} color={colors.cyan} />
              </View>
              <Text style={[styles.cardTitle, { color: colors.ink }]}>{f.title}</Text>
              <Text style={[styles.cardSub, { color: colors.secondary }]}>{f.subtitle}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingHorizontal: 20 },
  title: { fontSize: 26, fontWeight: '700' },
  sub: { fontSize: 13, marginTop: 4, marginBottom: 20 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  card: {
    width: '47%', minHeight: 118, padding: 14,
    borderRadius: 16, borderWidth: 1,
  },
  icon: { width: 40, height: 40, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  cardTitle: { fontSize: 14, fontWeight: '600' },
  cardSub: { fontSize: 12, marginTop: 4 },
});
