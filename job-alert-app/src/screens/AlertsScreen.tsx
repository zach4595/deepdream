import React, { useCallback, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { formatDistanceToNow } from 'date-fns';

import { RootState, AppDispatch } from '../store';
import {
  loadAlerts,
  markAlertAsRead,
  markAllAlertsAsRead,
  dismissAlert,
  clearAllAlerts,
} from '../store/slices/alertsSlice';
import { JobAlert } from '../types';
import { RootStackParamList } from '../navigation/RootNavigator';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const AlertCard = ({
  alert,
  onPress,
  onDismiss,
}: {
  alert: JobAlert;
  onPress: () => void;
  onDismiss: () => void;
}) => (
  <TouchableOpacity
    style={[styles.alertCard, !alert.read && styles.unreadCard]}
    onPress={onPress}
    activeOpacity={0.7}
  >
    <View style={styles.alertContent}>
      {!alert.read && <View style={styles.unreadDot} />}
      <View style={styles.alertInfo}>
        <Text style={styles.alertTitle} numberOfLines={2}>
          {alert.job.title}
        </Text>
        <Text style={styles.alertCompany}>{alert.job.company}</Text>
        <View style={styles.alertMeta}>
          <Text style={styles.alertLocation}>{alert.job.location}</Text>
          {alert.job.remote && (
            <View style={styles.remoteBadge}>
              <Text style={styles.remoteBadgeText}>Remote</Text>
            </View>
          )}
        </View>
        {alert.job.salary && (
          <Text style={styles.alertSalary}>
            ${alert.job.salary.min.toLocaleString()} - ${alert.job.salary.max.toLocaleString()}
          </Text>
        )}
        <Text style={styles.alertTime}>
          {formatDistanceToNow(new Date(alert.createdAt), { addSuffix: true })}
        </Text>
      </View>
      <TouchableOpacity style={styles.dismissButton} onPress={onDismiss}>
        <Text style={styles.dismissIcon}>✕</Text>
      </TouchableOpacity>
    </View>

    {alert.job.matchScore !== undefined && (
      <View style={styles.matchContainer}>
        <View style={[styles.matchBar, { width: `${alert.job.matchScore}%` }]} />
        <Text style={styles.matchText}>{alert.job.matchScore}% Match</Text>
      </View>
    )}
  </TouchableOpacity>
);

export function AlertsScreen() {
  const navigation = useNavigation<NavigationProp>();
  const dispatch = useDispatch<AppDispatch>();

  const { alerts, unreadCount, isLoading } = useSelector(
    (state: RootState) => state.alerts
  );
  const autoApplyEnabled = useSelector(
    (state: RootState) => state.jobPreferences.preferences.autoApplyEnabled
  );

  // Filter out dismissed alerts
  const visibleAlerts = alerts.filter(a => !a.dismissed);

  useEffect(() => {
    dispatch(loadAlerts());
  }, [dispatch]);

  const handleAlertPress = useCallback(
    (alert: JobAlert) => {
      dispatch(markAlertAsRead(alert.id));
      navigation.navigate('JobDetail', { jobId: alert.job.id });
    },
    [dispatch, navigation]
  );

  const handleDismiss = useCallback(
    (alertId: string) => {
      dispatch(dismissAlert(alertId));
    },
    [dispatch]
  );

  const handleMarkAllRead = useCallback(() => {
    dispatch(markAllAlertsAsRead());
  }, [dispatch]);

  const handleClearAll = useCallback(() => {
    Alert.alert(
      'Clear All Alerts',
      'Are you sure you want to clear all job alerts?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: () => dispatch(clearAllAlerts()),
        },
      ]
    );
  }, [dispatch]);

  const renderAlert = useCallback(
    ({ item }: { item: JobAlert }) => (
      <AlertCard
        alert={item}
        onPress={() => handleAlertPress(item)}
        onDismiss={() => handleDismiss(item.id)}
      />
    ),
    [handleAlertPress, handleDismiss]
  );

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyIcon}>🔔</Text>
      <Text style={styles.emptyTitle}>No Job Alerts Yet</Text>
      <Text style={styles.emptyText}>
        We'll notify you when new jobs match your preferences.
      </Text>
      <TouchableOpacity
        style={styles.preferencesButton}
        onPress={() => navigation.navigate('Preferences')}
      >
        <Text style={styles.preferencesButtonText}>Set Preferences</Text>
      </TouchableOpacity>
    </View>
  );

  const renderHeader = () => (
    <View style={styles.header}>
      <View style={styles.headerInfo}>
        <Text style={styles.headerTitle}>Job Alerts</Text>
        {unreadCount > 0 && (
          <View style={styles.unreadBadge}>
            <Text style={styles.unreadBadgeText}>{unreadCount} new</Text>
          </View>
        )}
      </View>
      <View style={styles.headerActions}>
        {unreadCount > 0 && (
          <TouchableOpacity onPress={handleMarkAllRead} style={styles.headerButton}>
            <Text style={styles.headerButtonText}>Mark all read</Text>
          </TouchableOpacity>
        )}
        {visibleAlerts.length > 0 && (
          <TouchableOpacity onPress={handleClearAll} style={styles.headerButton}>
            <Text style={styles.headerButtonTextDanger}>Clear all</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Auto-apply status banner */}
      <View style={[styles.statusBanner, autoApplyEnabled && styles.statusBannerActive]}>
        <Text style={styles.statusText}>
          {autoApplyEnabled
            ? '⚡ Auto-apply is ON - We\'ll apply to matching jobs for you'
            : '💡 Enable auto-apply to automatically submit applications'}
        </Text>
        <TouchableOpacity
          style={styles.statusButton}
          onPress={() => navigation.navigate('Preferences')}
        >
          <Text style={styles.statusButtonText}>
            {autoApplyEnabled ? 'Settings' : 'Enable'}
          </Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={visibleAlerts}
        renderItem={renderAlert}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmpty}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
  statusBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FEF3C7',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#FCD34D',
  },
  statusBannerActive: {
    backgroundColor: '#D1FAE5',
    borderBottomColor: '#A7F3D0',
  },
  statusText: {
    flex: 1,
    fontSize: 13,
    color: '#1F2937',
    marginRight: 12,
  },
  statusButton: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  statusButtonText: {
    color: '#4F46E5',
    fontSize: 13,
    fontWeight: '600',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
  },
  headerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
  },
  unreadBadge: {
    backgroundColor: '#EF4444',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  unreadBadgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '600',
  },
  headerActions: {
    flexDirection: 'row',
    gap: 16,
  },
  headerButton: {
    padding: 4,
  },
  headerButtonText: {
    color: '#4F46E5',
    fontSize: 13,
    fontWeight: '500',
  },
  headerButtonTextDanger: {
    color: '#EF4444',
    fontSize: 13,
    fontWeight: '500',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 32,
  },
  alertCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  unreadCard: {
    borderLeftWidth: 4,
    borderLeftColor: '#4F46E5',
  },
  alertContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  unreadDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#4F46E5',
    marginRight: 10,
    marginTop: 4,
  },
  alertInfo: {
    flex: 1,
  },
  alertTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
  },
  alertCompany: {
    fontSize: 14,
    color: '#4F46E5',
    fontWeight: '500',
    marginBottom: 4,
  },
  alertMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  alertLocation: {
    fontSize: 13,
    color: '#6B7280',
  },
  remoteBadge: {
    backgroundColor: '#10B981',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  remoteBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '600',
  },
  alertSalary: {
    fontSize: 13,
    color: '#059669',
    fontWeight: '500',
    marginBottom: 4,
  },
  alertTime: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  dismissButton: {
    padding: 4,
  },
  dismissIcon: {
    fontSize: 18,
    color: '#9CA3AF',
  },
  matchContainer: {
    marginTop: 12,
    height: 20,
    backgroundColor: '#E5E7EB',
    borderRadius: 10,
    overflow: 'hidden',
    position: 'relative',
  },
  matchBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    backgroundColor: '#4F46E5',
    borderRadius: 10,
  },
  matchText: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    textAlign: 'center',
    lineHeight: 20,
    fontSize: 11,
    fontWeight: '600',
    color: '#1F2937',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    paddingHorizontal: 32,
    marginBottom: 24,
  },
  preferencesButton: {
    backgroundColor: '#4F46E5',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
  preferencesButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
});
