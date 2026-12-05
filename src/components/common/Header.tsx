import React, { ReactNode } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../hooks/useTheme';
import { useNavigation } from '@react-navigation/native';

interface HeaderProps {
  title: string;
  showBack?: boolean;
  right?: ReactNode;
}

export const Header: React.FC<HeaderProps> = ({ title, showBack = false, right }) => {
  const { colors } = useTheme();
  const navigation = useNavigation();

  return (
    <View style={styles.hd}>
      {showBack && (
        <TouchableOpacity
          style={[styles.iconBtn, { backgroundColor: colors.card }]}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="chevron-back" size={20} color={colors.ink} />
        </TouchableOpacity>
      )}
      <Text style={[styles.title, { color: colors.ink }]}>{title}</Text>
      {right || <View style={styles.placeholder} />}
    </View>
  );
};

const styles = StyleSheet.create({
  hd: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 8,
  },
  title: {
    flex: 1,
    fontSize: 22,
    fontWeight: '700',
  },
  iconBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholder: { width: 44 },
});
