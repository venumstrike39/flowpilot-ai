import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../hooks/useTheme';
import { HomeScreen } from '../screens/home/HomeScreen';
import { WorkflowsScreen } from '../screens/workflows/WorkflowsScreen';
import { ContentStudioScreen } from '../screens/studio/ContentStudioScreen';
import { TemplatesScreen } from '../screens/templates/TemplatesScreen';
import { ProfileScreen } from '../screens/profile/ProfileScreen';

export type TabParamList = {
  Home: undefined;
  Workflows: undefined;
  Studio: undefined;
  Templates: undefined;
  Profile: undefined;
};

const Tab = createBottomTabNavigator<TabParamList>();

export const TabNavigator = () => {
  const { colors } = useTheme();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.bg2,
          borderTopColor: colors.line,
          height: 64,
        },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
        tabBarLabelStyle: { fontSize: 11, marginBottom: 4 },
        tabBarIcon: ({ color, size }) => {
          const icons: Record<string, keyof typeof Ionicons.glyphMap> = {
            Home: 'home-outline',
            Workflows: 'git-branch-outline',
            Studio: 'sparkles-outline',
            Templates: 'grid-outline',
            Profile: 'person-outline',
          };
          return <Ionicons name={icons[route.name]} size={22} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Workflows" component={WorkflowsScreen} />
      <Tab.Screen name="Studio" component={ContentStudioScreen} options={{ tabBarLabel: 'Content' }} />
      <Tab.Screen name="Templates" component={TemplatesScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
};
