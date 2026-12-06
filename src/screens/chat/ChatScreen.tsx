import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  TextInput, KeyboardAvoidingView, Platform, ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { useTheme } from '../../hooks/useTheme';
import { getAIChatResponse } from '../../lib/ai';
import { createConversation, fetchMessages, saveMessage } from '../../lib/db';

type Route = RouteProp<RootStackParamList, 'Chat'>;

interface Msg {
  id: string;
  role: 'user' | 'assistant';
  text: string;
}

export const ChatScreen = () => {
  const { colors } = useTheme();
  const navigation = useNavigation();
  const route = useRoute<Route>();
  const insets = useSafeAreaInsets();

  const [convoId, setConvoId] = useState<string | null>(route.params?.id || null);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const flatRef = useRef<FlatList>(null);

  useEffect(() => {
    if (route.params?.id) {
      setConvoId(route.params.id);
      fetchMessages(route.params.id).then(rows => {
        setMessages(rows.map(r => ({ id: r.id, role: r.role, text: r.text })));
      });
    } else if (route.params?.title) {
      handlePromptInitial(route.params.title);
    }
  }, [route.params?.id, route.params?.title]);

  const ensureConvoId = async (firstMessage: string): Promise<string | null> => {
    if (convoId) return convoId;
    const newId = await createConversation(firstMessage, firstMessage);
    if (newId) setConvoId(newId);
    return newId;
  };

  const handlePromptInitial = async (initialText: string) => {
    const userMsg: Msg = { id: Date.now().toString(), role: 'user', text: initialText };
    setMessages([userMsg]);
    setLoading(true);
    try {
      const cid = await ensureConvoId(initialText);
      if (cid) await saveMessage(cid, 'user', initialText);

      const reply = await getAIChatResponse(initialText, []);
      if (cid) await saveMessage(cid, 'assistant', reply);

      const aiMsg: Msg = { id: (Date.now() + 1).toString(), role: 'assistant', text: reply };
      setMessages(prev => [...prev, aiMsg]);
    } catch {
      const errorMsg: Msg = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        text: 'Sorry, I encountered an issue. Please try asking again.',
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  const handleSend = async () => {
    if (!input.trim() || loading) return;
    const textToSend = input.trim();
    const userMsg: Msg = { id: Date.now().toString(), role: 'user', text: textToSend };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const cid = await ensureConvoId(textToSend);
      if (cid) await saveMessage(cid, 'user', textToSend);

      const history = messages.map(m => ({ role: m.role, text: m.text }));
      const reply = await getAIChatResponse(textToSend, history);
      if (cid) await saveMessage(cid, 'assistant', reply);

      const aiMsg: Msg = { id: (Date.now() + 1).toString(), role: 'assistant', text: reply };
      setMessages(prev => [...prev, aiMsg]);
    } catch {
      const errorMsg: Msg = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        text: 'Unable to connect to AI engine. Please verify your connection.',
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setLoading(false);
      setTimeout(() => flatRef.current?.scrollToEnd({ animated: true }), 100);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={0}
    >
      <View style={[styles.container, { backgroundColor: colors.bg }]}>
        <View style={[styles.header, { paddingTop: insets.top + 8, backgroundColor: colors.bg, borderBottomColor: colors.line }]}>
          <TouchableOpacity
            style={[styles.backBtn, { backgroundColor: colors.card }]}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="chevron-back" size={20} color={colors.ink} />
          </TouchableOpacity>
          <Text style={[styles.title, { color: colors.ink }]} numberOfLines={1}>
            {route.params?.title || 'FlowPilot Assistant'}
          </Text>
          <TouchableOpacity
            style={[styles.newBtn, { backgroundColor: colors.primary }]}
            onPress={() => { setConvoId(null); setMessages([]); }}
          >
            <Ionicons name="add" size={20} color="#fff" />
          </TouchableOpacity>
        </View>

        <FlatList
          ref={flatRef}
          data={messages}
          keyExtractor={m => m.id}
          contentContainerStyle={styles.messageList}
          onContentSizeChange={() => flatRef.current?.scrollToEnd({ animated: true })}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <View style={[styles.emptyIconWrap, { backgroundColor: colors.primarySubtle }]}>
                <Ionicons name="sparkles" size={32} color={colors.primary} />
              </View>
              <Text style={[styles.emptyTitle, { color: colors.ink }]}>FlowPilot AI Assistant</Text>
              <Text style={[styles.emptySub, { color: colors.secondary }]}>
                Ask anything, draft content, build workflows, or explore ideas.
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <View
              style={[
                styles.bubble,
                item.role === 'user'
                  ? [styles.userBubble, { backgroundColor: colors.primarySubtle }]
                  : [styles.aiBubble, { backgroundColor: colors.card, borderColor: colors.line }],
              ]}
            >
              <Text style={[styles.bubbleText, { color: colors.ink }]}>{item.text}</Text>
            </View>
          )}
          ListFooterComponent={
            loading ? (
              <View style={[styles.bubble, styles.aiBubble, { backgroundColor: colors.card, borderColor: colors.line, width: 80, alignItems: 'center' }]}>
                <ActivityIndicator size="small" color={colors.primary} />
              </View>
            ) : undefined
          }
        />

        <View style={[styles.inputBar, { backgroundColor: colors.bg, paddingBottom: insets.bottom + 8, borderTopColor: colors.line }]}>
          <TextInput
            style={[styles.input, { backgroundColor: colors.card, borderColor: colors.line, color: colors.ink }]}
            placeholder="Message FlowPilot..."
            placeholderTextColor={colors.muted}
            multiline
            value={input}
            onChangeText={setInput}
          />
          <TouchableOpacity
            style={[styles.sendBtn, { backgroundColor: colors.primary, opacity: loading ? 0.6 : 1 }]}
            onPress={handleSend}
            disabled={loading}
          >
            <Ionicons name="send" size={18} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    paddingHorizontal: 20, paddingBottom: 10, borderBottomWidth: 1,
  },
  backBtn: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  title: { flex: 1, fontSize: 18, fontWeight: '600' },
  newBtn: { width: 40, height: 40, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  messageList: { padding: 20, paddingBottom: 16, flexGrow: 1 },
  emptyState: { flex: 1, alignItems: 'center', paddingTop: 80, gap: 12, paddingHorizontal: 24 },
  emptyIconWrap: { width: 64, height: 64, borderRadius: 20, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  emptyTitle: { fontSize: 18, fontWeight: '700' },
  emptySub: { fontSize: 14, textAlign: 'center', lineHeight: 20 },
  bubble: { maxWidth: '86%', padding: 12, borderRadius: 16, marginBottom: 10 },
  userBubble: { alignSelf: 'flex-end' },
  aiBubble: { alignSelf: 'flex-start', borderWidth: 1 },
  bubbleText: { fontSize: 14, lineHeight: 21 },
  inputBar: {
    flexDirection: 'row', alignItems: 'flex-end', gap: 8,
    paddingHorizontal: 20, paddingTop: 8, borderTopWidth: 1,
  },
  input: {
    flex: 1, minHeight: 48, maxHeight: 120, borderWidth: 1,
    borderRadius: 18, paddingHorizontal: 14, paddingVertical: 10, fontSize: 14,
  },
  sendBtn: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
});
