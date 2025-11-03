import React from 'react';
import { View, Text, Switch, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface SettingToggleProps {
  label: string;
  description?: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
  disabled?: boolean;
  icon?: keyof typeof Ionicons.glyphMap;
  showBadge?: boolean;
  badgeText?: string;
  badgeColor?: string;
}

export default function SettingToggle({
  label,
  description,
  value,
  onValueChange,
  disabled = false,
  icon,
  showBadge = false,
  badgeText = 'NEW',
  badgeColor = '#10b981',
}: SettingToggleProps) {
  return (
    <View style={[styles.container, disabled && styles.containerDisabled]}>
      {/* Left Side: Icon + Text */}
      <View style={styles.leftContent}>
        {icon && (
          <View style={[styles.iconContainer, value && styles.iconContainerActive]}>
            <Ionicons 
              name={icon} 
              size={22} 
              color={value ? '#8b5cf6' : '#9ca3af'} 
            />
          </View>
        )}
        
        <View style={styles.textContainer}>
          <View style={styles.labelRow}>
            <Text style={[styles.label, disabled && styles.labelDisabled]}>
              {label}
            </Text>
            {showBadge && (
              <View style={[styles.badge, { backgroundColor: badgeColor }]}>
                <Text style={styles.badgeText}>{badgeText}</Text>
              </View>
            )}
          </View>
          {description && (
            <Text style={[styles.description, disabled && styles.descriptionDisabled]}>
              {description}
            </Text>
          )}
        </View>
      </View>

      {/* Right Side: Toggle Switch */}
      <Switch
        value={value}
        onValueChange={onValueChange}
        disabled={disabled}
        trackColor={{ 
          false: '#d1d5db', 
          true: '#c084fc' 
        }}
        thumbColor={value ? '#8b5cf6' : '#f3f4f6'}
        ios_backgroundColor="#d1d5db"
        style={styles.switch}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'white',
    padding: 16,
    paddingVertical: 18,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  containerDisabled: {
    opacity: 0.5,
    backgroundColor: '#f9fafb',
  },
  leftContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 12,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: '#f3f4f6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  iconContainerActive: {
    backgroundColor: '#ede9fe',
  },
  textContainer: {
    flex: 1,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
  },
  labelDisabled: {
    color: '#9ca3af',
  },
  description: {
    fontSize: 13,
    color: '#6b7280',
    lineHeight: 18,
    marginTop: 2,
  },
  descriptionDisabled: {
    color: '#9ca3af',
  },
  badge: {
    marginLeft: 8,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  badgeText: {
    color: 'white',
    fontSize: 10,
    fontWeight: 'bold',
  },
  switch: {
    transform: [{ scaleX: 0.9 }, { scaleY: 0.9 }],
  },
});