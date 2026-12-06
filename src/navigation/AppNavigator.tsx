import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { useAuth } from '../hooks/useAuth';
import { AuthNavigator } from './AuthNavigator';
import { TabNavigator } from './TabNavigator';
import { SplashScreen } from '../screens/auth/SplashScreen';
import { OnboardingScreen } from '../screens/auth/OnboardingScreen';
// Workflow sub-screens
import { CreateWorkflowScreen } from '../screens/workflows/CreateWorkflowScreen';
import { WorkflowDetailScreen } from '../screens/workflows/WorkflowDetailScreen';
import { ExecutionLogsScreen } from '../screens/workflows/ExecutionLogsScreen';
// Chat sub-screens
import { ChatListScreen } from '../screens/chat/ChatListScreen';
import { ChatScreen } from '../screens/chat/ChatScreen';
// Content sub-screens
import { GenerateContentScreen } from '../screens/studio/GenerateContentScreen';
// Template sub-screens
import { TemplateDetailScreen } from '../screens/templates/TemplateDetailScreen';
// Profile sub-screens
import { EditProfileScreen } from '../screens/profile/EditProfileScreen';
import { AppearanceScreen } from '../screens/profile/AppearanceScreen';
import { NotificationsScreen } from '../screens/profile/NotificationsScreen';
import { UsageLimitsScreen } from '../screens/profile/UsageLimitsScreen';
import { SubscriptionScreen } from '../screens/profile/SubscriptionScreen';
import { SecurityScreen } from '../screens/profile/SecurityScreen';
import { PrivacyScreen } from '../screens/profile/PrivacyScreen';
import { HelpScreen } from '../screens/profile/HelpScreen';
import { AboutScreen } from '../screens/profile/AboutScreen';
import { HistoryScreen } from '../screens/home/HistoryScreen';

export type RootStackParamList = {
  Splash: undefined;
  Onboarding: undefined;
  Auth: undefined;
  MainTabs: undefined;
  CreateWorkflow: { editId?: string };
  WorkflowDetail: { id: string };
  ExecutionLogs: { id: string };
  ChatList: undefined;
  Chat: { id?: string; title?: string };
  GenerateContent: { featureIndex: number };
  TemplateDetail: { id: string };
  EditProfile: undefined;
  Appearance: undefined;
  Notifications: undefined;
  UsageLimits: undefined;
  Subscription: undefined;
  Security: undefined;
  Privacy: undefined;
  Help: undefined;
  About: undefined;
  History: undefined;
};

const Stack = createStackNavigator<RootStackParamList>();

export const AppNavigator = () => {
  const { user } = useAuth();

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Splash" component={SplashScreen} />
      <Stack.Screen name="Onboarding" component={OnboardingScreen} />
      <Stack.Screen name="Auth" component={AuthNavigator} />
      <Stack.Screen name="MainTabs" component={TabNavigator} />
      <Stack.Screen name="CreateWorkflow" component={CreateWorkflowScreen} />
      <Stack.Screen name="WorkflowDetail" component={WorkflowDetailScreen} />
      <Stack.Screen name="ExecutionLogs" component={ExecutionLogsScreen} />
      <Stack.Screen name="ChatList" component={ChatListScreen} />
      <Stack.Screen name="Chat" component={ChatScreen} />
      <Stack.Screen name="GenerateContent" component={GenerateContentScreen} />
      <Stack.Screen name="TemplateDetail" component={TemplateDetailScreen} />
      <Stack.Screen name="EditProfile" component={EditProfileScreen} />
      <Stack.Screen name="Appearance" component={AppearanceScreen} />
      <Stack.Screen name="Notifications" component={NotificationsScreen} />
      <Stack.Screen name="UsageLimits" component={UsageLimitsScreen} />
      <Stack.Screen name="Subscription" component={SubscriptionScreen} />
      <Stack.Screen name="Security" component={SecurityScreen} />
      <Stack.Screen name="Privacy" component={PrivacyScreen} />
      <Stack.Screen name="Help" component={HelpScreen} />
      <Stack.Screen name="About" component={AboutScreen} />
      <Stack.Screen name="History" component={HistoryScreen} />
    </Stack.Navigator>
  );
};
