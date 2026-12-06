import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { useTheme } from '../../hooks/useTheme';
import { useAuth } from '../../hooks/useAuth';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Toast, useToast } from '../../components/common/Toast';
import { fetchDashboardStats } from '../../lib/db';

type Nav = StackNavigationProp<RootStackParamList>;

const QUICK_ACTIONS = [
  { label: 'Create Workflow', sub: 'Automate a task', icon: 'git-branch-outline', target: 'CreateWorkflow' },
  { label: 'Generate Content', sub: 'Captions & scripts', icon: 'sparkles-outline', target: 'Studio' },
  { label: 'Templates', sub: 'Start faster', icon: 'grid-outline', target: 'Templates' },
  { label: 'History', sub: 'Past activity', icon: 'time-outline', target: 'History' },
];

const getGreeting = () => {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
};

export const HomeScreen = () => {
  const { colors } = useTheme();
  const { user } = useAuth();
  const navigation = useNavigation<Nav>();
  const insets = useSafeAreaInsets();
  const { toastMsg, toastVisible, showToast, hideToast } = useToast();
  const [prompt, setPrompt] = useState('');
  const [stats, setStats] = useState({
    totalWorkflows: 0,
    contentCreated: 0,
    tasksCompleted: 0,
    successRate: '100%',
  });
  const [activities, setActivities] = useState<any[]>([]);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      fetchDashboardStats().then(data => {
        if (!active) return;
        setStats({
          totalWorkflows: data.totalWorkflows,
          contentCreated: data.contentCreated,
          tasksCompleted: data.tasksCompleted,
          successRate: data.successRate,
        });
        setActivities(data.activities);
      });
      return () => { active = false; };
    }, [])
  );

  const handleSend = () => {
    if (prompt.trim()) {
      navigation.navigate('Chat', { title: prompt.trim() });
      setPrompt('');
    }
  };

  const handleQuickAction = (target: string) => {
    if (target === 'CreateWorkflow') {
      navigation.navigate('CreateWorkflow', {});
    } else if (target === 'Studio') {
      (navigation as any).navigate('MainTabs', { screen: 'Studio' });
    } else if (target === 'Templates') {
      (navigation as any).navigate('MainTabs', { screen: 'Templates' });
    } else if (target === 'History') {
      navigation.navigate('History');
    }
  };

  const initials = (user?.name || 'FP').slice(0, 2).toUpperCase();

  const statCards = [
    { value: String(stats.totalWorkflows), label: 'Total Workflows' },
    { value: String(stats.contentCreated), label: 'Content Created' },
    { value: String(stats.tasksCompleted), label: 'Tasks Completed' },
    { value: stats.successRate, label: 'Success Rate' },
  ];

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingTop: insets.top + 8, paddingBottom: 90 }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topBar}>
          <View>
            <Text style={[styles.greeting, { color: colors.secondary }]}>{getGreeting()}</Text>
            <Text style={[styles.welcomeTitle, { color: colors.ink }]}>
              Welcome{user?.name ? `, ${user.name.split(' ')[0]}` : ''}
            </Text>
          </View>
          <View style={styles.topRight}>
            <TouchableOpacity
              style={[styles.iconBtn, { backgroundColor: colors.card, borderColor: colors.line }]}
              onPress={() => navigation.navigate('Notifications')}
            >
              <Ionicons name="notifications-outline" size={20} color={colors.ink} />
            </TouchableOpacity>
            <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
              <Text style={styles.avatarText}>{initials}</Text>
            </View>
          </View>
        </View>

        <LinearGradient
          colors={[colors.primarySubtle, colors.card]}
          style={[styles.hero, { borderColor: colors.line }]}
        >
          <Text style={[styles.heroTitle, { color: colors.ink }]}>What would you like to create?</Text>
          <Text style={[styles.heroSub, { color: colors.secondary }]}>Your ideas, powered by AI.</Text>
          <View style={styles.promptRow}>
            <TextInput
              style={[styles.promptInput, { backgroundColor: colors.bg2, borderColor: colors.line, color: colors.ink }]}
              placeholder="Ask anything or describe a task..."
              placeholderTextColor={colors.muted}
              multiline
              value={prompt}
              onChangeText={setPrompt}
            />
            <TouchableOpacity
              style={[styles.sendBtn, { backgroundColor: colors.primary }]}
              onPress={handleSend}
            >
              <Ionicons name="send" size={18} color="#fff" />
            </TouchableOpacity>
          </View>
        </LinearGradient>

        <TouchableOpacity
          style={[styles.assistantCard, { backgroundColor: colors.card, borderColor: colors.line }]}
          onPress={() => navigation.navigate('ChatList')}
        >
          <View style={[styles.assistantIcon, { backgroundColor: colors.el }]}>
            <Ionicons name="chatbubble-ellipses-outline" size={22} color={colors.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.assistantTitle, { color: colors.ink }]}>AI Assistant</Text>
            <Text style={[styles.assistantSub, { color: colors.secondary }]}>Ask anything, get instant help</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={colors.muted} />
        </TouchableOpacity>

        <Text style={[styles.sectionTitle, { color: colors.ink }]}>Quick Actions</Text>
        <View style={styles.grid}>
          {QUICK_ACTIONS.map((a, i) => (
            <TouchableOpacity
              key={i}
              style={[styles.qaCard, { backgroundColor: colors.card, borderColor: colors.line }]}
              onPress={() => handleQuickAction(a.target)}
            >
              <View style={[styles.qaIcon, { backgroundColor: colors.el }]}>
                <Ionicons name={a.icon as any} size={22} color={colors.cyan} />
              </View>
              <Text style={[styles.qaLabel, { color: colors.ink }]}>{a.label}</Text>
              <Text style={[styles.qaSub, { color: colors.secondary }]}>{a.sub}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={[styles.sectionTitle, { color: colors.ink }]}>Usage Overview</Text>
        <View style={styles.grid}>
          {statCards.map((s, i) => (
            <Card key={i} style={styles.statCard}>
              <Text style={[styles.statValue, { color: colors.ink }]}>{s.value}</Text>
              <Text style={[styles.statLabel, { color: colors.secondary }]}>{s.label}</Text>
            </Card>
          ))}
        </View>

        <Text style={[styles.sectionTitle, { color: colors.ink }]}>Recent Activity</Text>
        {activities.length === 0 ? (
          <Card style={styles.emptyCard}>
            <Text style={[styles.emptyText, { color: colors.secondary }]}>
              No recent activity yet. Start a workflow or generate AI content!
            </Text>
          </Card>
        ) : (
          activities.map((a, i) => (
            <Card key={a.id || i} style={styles.activityCard}>
              <View style={[styles.actIcon, { backgroundColor: colors.el }]}>
                <Ionicons name={(a.icon || 'git-branch-outline') as any} size={20} color={colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.actTitle, { color: colors.ink }]}>{a.title}</Text>
                <Text style={[styles.actSub, { color: colors.secondary }]}>{a.subtitle}</Text>
              </View>
              <Badge status={a.status || 'ok'} />
            </Card>
          ))
        )}
      </ScrollView>
      <Toast message={toastMsg} visible={toastVisible} onHide={hideToast} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingHorizontal: 20 },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  greeting: { fontSize: 13 },
  welcomeTitle: { fontSize: 23, fontWeight: '700', lineHeight: 29 },
  topRight: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  iconBtn: { width: 42, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  avatar: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  hero: { borderRadius: 20, padding: 18, borderWidth: 1, marginTop: 24 },
  heroTitle: { fontSize: 16, fontWeight: '600' },
  heroSub: { fontSize: 13, marginTop: 2 },
  promptRow: { flexDirection: 'row', gap: 8, alignItems: 'flex-end', marginTop: 12 },
  promptInput: {
    flex: 1, minHeight: 48, borderWidth: 1, borderRadius: 18,
    paddingHorizontal: 14, paddingVertical: 10, fontSize: 14,
  },
  sendBtn: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  assistantCard: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    padding: 14, borderRadius: 16, borderWidth: 1, marginTop: 12,
  },
  assistantIcon: { width: 42, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  assistantTitle: { fontSize: 14, fontWeight: '600' },
  assistantSub: { fontSize: 12, marginTop: 2 },
  sectionTitle: { fontSize: 18, fontWeight: '600', marginTop: 28, marginBottom: 12 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  qaCard: {
    width: '47%', minHeight: 112, padding: 14,
    borderRadius: 16, borderWidth: 1,
  },
  qaIcon: { width: 42, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  qaLabel: { fontSize: 14, fontWeight: '600' },
  qaSub: { fontSize: 12, marginTop: 2 },
  statCard: { width: '47%', padding: 12 },
  statValue: { fontSize: 22, fontWeight: '700' },
  statLabel: { fontSize: 12, marginTop: 2 },
  emptyCard: { padding: 16, alignItems: 'center' },
  emptyText: { fontSize: 13, textAlign: 'center', lineHeight: 19 },
  activityCard: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    marginBottom: 8, padding: 12,
  },
  actIcon: { width: 42, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  actTitle: { fontSize: 14, fontWeight: '600' },
  actSub: { fontSize: 12, marginTop: 2 },
});
