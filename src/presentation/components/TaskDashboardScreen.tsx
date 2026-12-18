import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  AppState,
  Easing,
  Platform,
  Pressable,
  RefreshControl,
  SectionList,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Task } from '../../domain/entities/Task';
import {
  computeTaskSummary,
  filterAndSortTasks,
  groupTasksByDueBucket,
  isTaskOverdue,
  sortTasksByDueDate,
  TaskSection,
} from '../../domain/usecases/taskRules';
import { useAuthStore } from '../store/useAuthStore';
import { useOnboardingStore } from '../store/useOnboardingStore';
import { useSplashStore } from '../store/useSplashStore';
import { useTaskStore } from '../store/useTaskStore';
import { colors, radii, spacing } from '../theme/tokens';
import { confirmAction } from '../utils/confirmDialog';
import { AddTaskTourTooltip } from './AddTaskTourTooltip';
import { AlertsModal } from './AlertsModal';
import { BottomTabBar, DashboardTab } from './BottomTabBar';
import { BrandLogo } from './BrandLogo';
import { EmptyState } from './EmptyState';
import { FilterBar } from './FilterBar';
import { ProfileView } from './ProfileView';
import { TaskCard } from './TaskCard';
import { TaskFormModal, TaskFormSubmitPayload } from './TaskFormModal';

function getTimeGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) {
    return 'Good morning';
  }
  if (hour < 17) {
    return 'Good afternoon';
  }
  return 'Good evening';
}

function getFormattedToday(): string {
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  }).format(new Date());
}

export function TaskDashboardScreen() {
  const { user, signOut } = useAuthStore();
  const {
    addTourLoaded,
    addTourUserId,
    hasSeenAddTour,
    loadAddTourStatus,
    dismissAddTour,
    resetAddTourSession,
  } = useOnboardingStore();
  const {
    tasks,
    statusFilter,
    priorityFilter,
    searchQuery,
    isLoading,
    isRefreshing,
    isSaving,
    error,
    loadTasks,
    subscribeToTasks,
    refreshTasks,
    addTask,
    editTask,
    toggleTaskCompletion,
    deleteTask,
    setStatusFilter,
    setPriorityFilter,
    setSearchQuery,
    clearFilters,
    clearError,
    reset,
  } = useTaskStore();

  const [activeTab, setActiveTab] = useState<DashboardTab>('home');
  const [searchOpen, setSearchOpen] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [alertsModalVisible, setAlertsModalVisible] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const logoSlotRef = useRef<React.ComponentRef<typeof View>>(null);
  const phase = useSplashStore((s) => s.phase);
  const registerMeasureTarget = useSplashStore((s) => s.registerMeasureTarget);

  const [bodyOpacity] = useState(() =>
    new Animated.Value(phase === 'done' ? 1 : 0)
  );
  const [bodyTranslateY] = useState(() =>
    new Animated.Value(phase === 'done' ? 0 : 16)
  );

  useEffect(() => {
    registerMeasureTarget(
      () =>
        new Promise((resolve) => {
          let attempts = 0;
          const tryMeasure = () => {
            requestAnimationFrame(() => {
              if (!logoSlotRef.current) {
                resolve(null);
                return;
              }
              logoSlotRef.current.measureInWindow(
                (x: number, y: number, width: number, height: number) => {
                  if (height > 0 || attempts >= 6) {
                    resolve(
                      height > 0
                        ? { x, y, width, height, targetScale: 22 / 34 }
                        : null
                    );
                  } else {
                    attempts += 1;
                    tryMeasure();
                  }
                }
              );
            });
          };
          tryMeasure();
        })
    );
    return () => registerMeasureTarget(null);
  }, [registerMeasureTarget]);

  useEffect(() => {
    if (phase === 'intro') {
      return;
    }
    if (phase === 'done') {
      bodyOpacity.setValue(1);
      bodyTranslateY.setValue(0);
      return;
    }
    const useNative = Platform.OS !== 'web';
    Animated.parallel([
      Animated.timing(bodyOpacity, {
        toValue: 1,
        duration: 420,
        delay: phase === 'morphing' ? 140 : 0,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: useNative,
      }),
      Animated.timing(bodyTranslateY, {
        toValue: 0,
        duration: 460,
        delay: phase === 'morphing' ? 140 : 0,
        easing: Easing.bezier(0.22, 1, 0.36, 1),
        useNativeDriver: useNative,
      }),
    ]).start();
  }, [phase, bodyOpacity, bodyTranslateY]);

  useEffect(() => {
    const uid = user?.uid;
    if (!uid) {
      reset();
      resetAddTourSession();
      return;
    }

    void loadTasks(uid);
    void loadAddTourStatus(uid);
    const unsubscribeRemote = subscribeToTasks(uid);

    const appStateSub = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        void refreshTasks(uid);
      }
    });

    const handleWebOnline = () => {
      void refreshTasks(uid);
    };

    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      window.addEventListener('online', handleWebOnline);
    }

    return () => {
      unsubscribeRemote();
      appStateSub.remove();
      if (Platform.OS === 'web' && typeof window !== 'undefined') {
        window.removeEventListener('online', handleWebOnline);
      }
    };
  }, [
    user?.uid,
    loadTasks,
    loadAddTourStatus,
    subscribeToTasks,
    refreshTasks,
    reset,
    resetAddTourSession,
  ]);

  const summary = useMemo(() => computeTaskSummary(tasks), [tasks]);

  const visibleTasks = useMemo(
    () =>
      filterAndSortTasks(tasks, {
        status: statusFilter,
        priority: priorityFilter,
        searchQuery,
      }),
    [tasks, statusFilter, priorityFilter, searchQuery]
  );

  const sections = useMemo<TaskSection[]>(
    () => groupTasksByDueBucket(visibleTasks),
    [visibleTasks]
  );

  const urgentTasks = useMemo(
    () =>
      sortTasksByDueDate(
        tasks.filter(
          (task) => !task.completed && (isTaskOverdue(task) || task.priority === 'high')
        )
      ),
    [tasks]
  );

  const hasActiveFilters =
    statusFilter !== 'all' || priorityFilter !== 'all' || searchQuery.trim().length > 0;

  const firstName = useMemo(() => {
    const raw =
      user?.displayName && user.displayName.trim().length > 0
        ? user.displayName.split(' ')[0]
        : user?.email
          ? user.email.split('@')[0]
          : 'there';
    return raw.charAt(0).toUpperCase() + raw.slice(1);
  }, [user]);

  const handleDismissAddTour = () => {
    if (user?.uid && !hasSeenAddTour) {
      void dismissAddTour(user.uid);
    }
  };

  const handleOpenCreate = () => {
    handleDismissAddTour();
    clearError();
    setEditingTask(null);
    setModalVisible(true);
  };

  const handleOpenEdit = (task: Task) => {
    clearError();
    setEditingTask(task);
    setModalVisible(true);
  };

  const handleSubmitForm = async (
    payload: TaskFormSubmitPayload
  ): Promise<boolean> => {
    if (!user?.uid) {
      return false;
    }
    if (editingTask) {
      return editTask(user.uid, editingTask.id, payload);
    }
    return addTask(user.uid, {
      title: payload.title,
      description: payload.description,
      dueDate: payload.dueDate,
      priority: payload.priority,
    });
  };

  const handleSignOut = () => {
    confirmAction({
      title: user?.isDemo ? 'Exit offline demo?' : 'Log out?',
      message: user?.isDemo
        ? 'Your demo tasks stay saved locally on this device.'
        : 'Your tasks stay safely cached locally and synced.',
      confirmLabel: user?.isDemo ? 'Exit Demo' : 'Log Out',
      onConfirm: async () => {
        await signOut();
        reset();
      },
    });
  };

  const showAddTour =
    phase === 'done' &&
    activeTab === 'home' &&
    !modalVisible &&
    !isLoading &&
    addTourLoaded &&
    addTourUserId === user?.uid &&
    !hasSeenAddTour;

  if (!user) {
    return null;
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <View style={styles.topBar}>
        <View
          ref={logoSlotRef}
          collapsable={false}
          style={{ opacity: phase === 'done' ? 1 : 0 }}
        >
          <BrandLogo size="sm" />
        </View>

        {activeTab === 'home' ? (
          <View style={styles.topActions}>
            <Pressable
              onPress={() => {
                if (searchOpen && searchQuery.length > 0) {
                  setSearchQuery('');
                }
                setSearchOpen((prev) => !prev);
              }}
              style={[
                styles.headerIconBtn,
                (searchOpen || searchQuery.length > 0) && styles.headerIconBtnActive,
              ]}
              accessibilityLabel="Toggle search"
            >
              <Ionicons
                name={searchOpen ? 'close' : 'search-outline'}
                size={20}
                color={
                  searchOpen || searchQuery.length > 0
                    ? colors.accent
                    : colors.textPrimary
                }
              />
            </Pressable>

            <Pressable
              onPress={() => setAlertsModalVisible(true)}
              style={styles.headerIconBtn}
              accessibilityLabel="Task alerts"
            >
              <Ionicons name="notifications-outline" size={21} color={colors.textPrimary} />
              {urgentTasks.length > 0 ? <View style={styles.alertDot} /> : null}
            </Pressable>
          </View>
        ) : (
          <View style={styles.headerSpacer} />
        )}
      </View>

      {error ? (
        <View style={styles.errorBannerWrap}>
          <View style={styles.errorBanner}>
            <Ionicons name="alert-circle" size={18} color={colors.danger} />
            <Text style={styles.errorText}>{error}</Text>
            <Pressable onPress={clearError} hitSlop={8}>
              <Ionicons name="close" size={16} color={colors.danger} />
            </Pressable>
          </View>
        </View>
      ) : null}

      <Animated.View
        style={[
          styles.body,
          {
            opacity: bodyOpacity,
            transform: [{ translateY: bodyTranslateY }],
          },
        ]}
      >
        {activeTab === 'profile' ? (
          <ProfileView
            user={user}
            summary={summary}
            onViewAllTasks={() => {
              clearFilters();
              setActiveTab('home');
            }}
            onViewPending={() => {
              setStatusFilter('pending');
              setPriorityFilter('all');
              setActiveTab('home');
            }}
            onViewCompleted={() => {
              setStatusFilter('completed');
              setPriorityFilter('all');
              setActiveTab('home');
            }}
            onSignOut={handleSignOut}
          />
        ) : (
          <SectionList
            sections={sections}
            keyExtractor={(item) => item.id}
            stickySectionHeadersEnabled={false}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={isRefreshing}
                onRefresh={() => refreshTasks(user.uid)}
                tintColor={colors.primary}
                colors={[colors.primary]}
              />
            }
            ListHeaderComponent={
              <View style={styles.listHeader}>
                <View style={styles.greetingBlock}>
                  <Text style={styles.greetingTitle}>
                    {getTimeGreeting()}, {firstName}
                  </Text>
                  <View style={styles.summaryMetaRow}>
                    <Text style={styles.greetingSub}>{getFormattedToday()}</Text>
                    {summary.total > 0 ? (
                      <Text style={styles.summaryCounts}>
                        · {summary.pending} incomplete · {summary.completed} completed
                      </Text>
                    ) : null}
                    {summary.overduePending > 0 ? (
                      <Pressable
                        onPress={() => setAlertsModalVisible(true)}
                        style={styles.overdueChip}
                        accessibilityRole="button"
                      >
                        <Text style={styles.overdueChipText}>
                          {summary.overduePending} overdue
                        </Text>
                      </Pressable>
                    ) : null}
                  </View>
                </View>

                <FilterBar
                  statusFilter={statusFilter}
                  priorityFilter={priorityFilter}
                  searchQuery={searchQuery}
                  searchOpen={searchOpen}
                  onStatusChange={setStatusFilter}
                  onPriorityChange={setPriorityFilter}
                  onSearchChange={setSearchQuery}
                />
              </View>
            }
            renderSectionHeader={({ section }) => (
              <View style={styles.bucketHeader}>
                <Text
                  style={[
                    styles.bucketTitle,
                    section.key === 'overdue' && styles.bucketTitleOverdue,
                  ]}
                >
                  {section.title}
                </Text>
                <Text style={styles.bucketCount}>{section.data.length}</Text>
              </View>
            )}
            SectionSeparatorComponent={() => <View style={styles.sectionGap} />}
            renderItem={({ item, index, section }) => (
              <TaskCard
                task={item}
                sectionKey={section.key}
                isFirst={index === 0}
                isLast={index === section.data.length - 1}
                onToggleComplete={(task) => toggleTaskCompletion(user.uid, task)}
                onEdit={handleOpenEdit}
                onDelete={(taskId) => deleteTask(user.uid, taskId)}
              />
            )}
            ListEmptyComponent={
              isLoading && tasks.length === 0 ? (
                <View style={styles.loadingState}>
                  <ActivityIndicator size="large" color={colors.primary} />
                  <Text style={styles.loadingText}>Loading tasks...</Text>
                </View>
              ) : (
                <EmptyState
                  hasFilters={hasActiveFilters}
                  onClearFilters={() => {
                    clearFilters();
                    setSearchOpen(false);
                  }}
                />
              )
            }
          />
        )}

        <AddTaskTourTooltip
          visible={showAddTour}
          message={
            tasks.length === 0
              ? 'Tap + to add your first task'
              : 'Tap + to add a new task'
          }
          onPressCta={handleOpenCreate}
          onDismiss={handleDismissAddTour}
        />
      </Animated.View>

      <BottomTabBar
        activeTab={activeTab}
        highlightAdd={showAddTour}
        onSelectHome={() => setActiveTab('home')}
        onOpenAdd={handleOpenCreate}
        onSelectProfile={() => setActiveTab('profile')}
      />

      <TaskFormModal
        visible={modalVisible}
        editingTask={editingTask}
        isSaving={isSaving}
        serverError={error}
        onClose={() => setModalVisible(false)}
        onSubmit={handleSubmitForm}
      />

      <AlertsModal
        visible={alertsModalVisible}
        urgentTasks={urgentTasks}
        onClose={() => setAlertsModalVisible(false)}
        onSelectTask={handleOpenEdit}
        onFilterHighPriority={() => {
          setPriorityFilter('high');
          setStatusFilter('pending');
          setActiveTab('home');
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xs,
    maxWidth: 760,
    width: '100%',
    alignSelf: 'center',
  },
  topActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  headerIconBtn: {
    width: 38,
    height: 38,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerIconBtnActive: {
    backgroundColor: colors.primaryContainer,
  },
  alertDot: {
    position: 'absolute',
    top: 7,
    right: 8,
    width: 8,
    height: 8,
    borderRadius: radii.pill,
    backgroundColor: colors.accent,
    borderWidth: 1.5,
    borderColor: colors.background,
  },
  headerSpacer: {
    width: 38,
    height: 38,
  },
  errorBannerWrap: {
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.sm,
    maxWidth: 760,
    width: '100%',
    alignSelf: 'center',
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radii.md,
    backgroundColor: colors.dangerContainer,
  },
  errorText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: colors.danger,
  },
  body: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxxl,
    maxWidth: 760,
    width: '100%',
    alignSelf: 'center',
  },
  listHeader: {
    gap: spacing.md,
    marginBottom: spacing.sm,
    paddingTop: spacing.xs,
  },
  greetingBlock: {
    gap: 4,
  },
  greetingTitle: {
    fontSize: 25,
    fontWeight: '800',
    color: colors.textPrimary,
    letterSpacing: -0.6,
  },
  summaryMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  greetingSub: {
    fontSize: 13.5,
    color: colors.textMuted,
    fontWeight: '500',
  },
  summaryCounts: {
    fontSize: 13.5,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  overdueChip: {
    backgroundColor: colors.dangerContainer,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radii.pill,
  },
  overdueChipText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: colors.danger,
  },
  bucketHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: spacing.sm,
    paddingBottom: 6,
    paddingHorizontal: 2,
  },
  bucketTitle: {
    fontSize: 12.5,
    fontWeight: '700',
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  bucketTitleOverdue: {
    color: colors.danger,
  },
  bucketCount: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textMuted,
  },
  sectionGap: {
    height: 8,
  },
  loadingState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xxxl,
    gap: spacing.md,
  },
  loadingText: {
    fontSize: 14,
    color: colors.textSecondary,
    fontWeight: '500',
  },
});
