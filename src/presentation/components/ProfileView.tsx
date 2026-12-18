import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import {
  hasNotificationPermission,
  requestNotificationPermission,
} from '../../data/notifications/notificationService';
import { TaskSummary } from '../../domain/entities/Task';
import { AuthUser } from '../../domain/entities/User';
import { cardElevation, colors, radii, spacing } from '../theme/tokens';

interface ProfileViewProps {
  user: AuthUser;
  summary: TaskSummary;
  onViewAllTasks: () => void;
  onViewCompleted: () => void;
  onViewPending: () => void;
  onSignOut: () => void;
}

function getInitials(user: AuthUser): string {
  const source = user.displayName?.trim() || user.email.split('@')[0] || 'G';
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

function getDisplayName(user: AuthUser): string {
  if (user.displayName && user.displayName.trim().length > 0) {
    return user.displayName;
  }
  const handle = user.email.split('@')[0] || 'Worker';
  return handle.charAt(0).toUpperCase() + handle.slice(1);
}

/**
 * Clean user profile tab matching the reference layout in the app's theme.
 */
export function ProfileView({
  user,
  summary,
  onViewAllTasks,
  onViewCompleted,
  onViewPending,
  onSignOut,
}: ProfileViewProps) {
  const initials = getInitials(user);
  const fullName = getDisplayName(user);
  const [notifEnabled, setNotifEnabled] = useState<boolean | null>(null);

  useEffect(() => {
    void hasNotificationPermission().then(setNotifEnabled);
  }, []);

  const handleRequestNotifications = async () => {
    const granted = await requestNotificationPermission();
    setNotifEnabled(granted);
  };

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.identityBlock}>
        <View style={styles.avatarCircle}>
          <Text style={styles.avatarText}>{initials}</Text>
        </View>
        <Text style={styles.name}>{fullName}</Text>
        <Text style={styles.email}>{user.email}</Text>
        {user.isDemo ? (
          <View style={styles.demoChip}>
            <Text style={styles.demoChipText}>Offline Demo Session</Text>
          </View>
        ) : null}
      </View>

      <View style={[styles.menuCard, cardElevation(1)]}>
        <Pressable
          onPress={onViewAllTasks}
          android_ripple={{ color: 'rgba(24, 24, 27, 0.06)' }}
          style={styles.menuRow}
        >
          <View style={styles.menuLeft}>
            <Ionicons name="clipboard-outline" size={20} color={colors.textPrimary} />
            <Text style={styles.menuLabel}>All Tasks</Text>
          </View>
          <View style={styles.menuRight}>
            <Text style={styles.countText}>{summary.total}</Text>
            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          </View>
        </Pressable>

        <View style={styles.divider} />

        <Pressable
          onPress={onViewPending}
          android_ripple={{ color: 'rgba(24, 24, 27, 0.06)' }}
          style={styles.menuRow}
        >
          <View style={styles.menuLeft}>
            <Ionicons name="time-outline" size={20} color={colors.accent} />
            <Text style={styles.menuLabel}>Incomplete Tasks</Text>
          </View>
          <View style={styles.menuRight}>
            <Text style={styles.countText}>{summary.pending}</Text>
            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          </View>
        </Pressable>

        <View style={styles.divider} />

        <Pressable
          onPress={onViewCompleted}
          android_ripple={{ color: 'rgba(24, 24, 27, 0.06)' }}
          style={styles.menuRow}
        >
          <View style={styles.menuLeft}>
            <Ionicons name="checkmark-circle-outline" size={20} color={colors.success} />
            <Text style={styles.menuLabel}>Completed Tasks</Text>
          </View>
          <View style={styles.menuRight}>
            <Text style={styles.countText}>{summary.completed}</Text>
            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          </View>
        </Pressable>

        <View style={styles.divider} />

        <Pressable
          onPress={handleRequestNotifications}
          android_ripple={{ color: 'rgba(24, 24, 27, 0.06)' }}
          style={styles.menuRow}
        >
          <View style={styles.menuLeft}>
            <Ionicons name="notifications-outline" size={20} color={colors.textPrimary} />
            <Text style={styles.menuLabel}>Task Reminders</Text>
          </View>
          <View style={styles.menuRight}>
            <Text style={styles.countText}>
              {notifEnabled === null ? '' : notifEnabled ? 'Allowed' : 'Turn on'}
            </Text>
            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          </View>
        </Pressable>

        <View style={styles.divider} />

        <Pressable
          onPress={onSignOut}
          android_ripple={{ color: 'rgba(190, 18, 60, 0.08)' }}
          style={styles.menuRow}
        >
          <View style={styles.menuLeft}>
            <Ionicons name="log-out-outline" size={20} color={colors.danger} />
            <Text style={[styles.menuLabel, styles.logoutLabel]}>
              {user.isDemo ? 'Exit Offline Demo' : 'Log Out'}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
    paddingBottom: spacing.xxxl,
    gap: spacing.xl,
    maxWidth: 760,
    width: '100%',
    alignSelf: 'center',
  },
  identityBlock: {
    alignItems: 'center',
    gap: 6,
  },
  avatarCircle: {
    width: 78,
    height: 78,
    borderRadius: radii.pill,
    backgroundColor: colors.primaryDark,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  avatarText: {
    fontFamily: 'Syne_700Bold',
    fontSize: 24,
    color: colors.onPrimary,
  },
  name: {
    fontSize: 21,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  email: {
    fontSize: 13.5,
    color: colors.textSecondary,
  },
  demoChip: {
    marginTop: 4,
    backgroundColor: colors.primaryContainer,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radii.pill,
  },
  demoChipText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.accent,
  },
  menuCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: '#EAE8E3',
    overflow: 'hidden',
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: 15,
  },
  menuLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  menuLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  logoutLabel: {
    color: colors.danger,
  },
  menuRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  countText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: colors.textMuted,
  },
  divider: {
    height: 1,
    backgroundColor: colors.outline,
    marginHorizontal: spacing.lg,
  },
});
