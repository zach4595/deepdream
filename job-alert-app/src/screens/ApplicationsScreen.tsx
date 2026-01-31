import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Modal,
  TextInput,
} from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { format } from 'date-fns';

import { RootState, AppDispatch } from '../store';
import {
  loadApplications,
  updateApplicationStatus,
  addApplicationNote,
} from '../store/slices/applicationsSlice';
import { JobApplication, ApplicationStatus } from '../types';
import { RootStackParamList } from '../navigation/RootNavigator';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const STATUS_CONFIG: Record<ApplicationStatus, { label: string; color: string; bgColor: string }> = {
  applied: { label: 'Applied', color: '#4F46E5', bgColor: '#EEF2FF' },
  viewed: { label: 'Viewed', color: '#059669', bgColor: '#D1FAE5' },
  phone_screen: { label: 'Phone Screen', color: '#7C3AED', bgColor: '#EDE9FE' },
  interview: { label: 'Interview', color: '#2563EB', bgColor: '#DBEAFE' },
  offer: { label: 'Offer!', color: '#059669', bgColor: '#D1FAE5' },
  rejected: { label: 'Rejected', color: '#DC2626', bgColor: '#FEE2E2' },
  withdrawn: { label: 'Withdrawn', color: '#6B7280', bgColor: '#F3F4F6' },
};

const ALL_STATUSES: ApplicationStatus[] = [
  'applied',
  'viewed',
  'phone_screen',
  'interview',
  'offer',
  'rejected',
  'withdrawn',
];

const ApplicationCard = ({
  application,
  onPress,
  onUpdateStatus,
}: {
  application: JobApplication;
  onPress: () => void;
  onUpdateStatus: () => void;
}) => {
  const statusConfig = STATUS_CONFIG[application.status];

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.cardHeader}>
        <View style={styles.cardInfo}>
          <Text style={styles.cardTitle} numberOfLines={1}>
            {application.job.title}
          </Text>
          <Text style={styles.cardCompany}>{application.job.company}</Text>
          <Text style={styles.cardDate}>
            Applied {format(new Date(application.appliedDate), 'MMM d, yyyy')}
          </Text>
        </View>
        <TouchableOpacity
          style={[styles.statusBadge, { backgroundColor: statusConfig.bgColor }]}
          onPress={onUpdateStatus}
        >
          <Text style={[styles.statusText, { color: statusConfig.color }]}>
            {statusConfig.label}
          </Text>
        </TouchableOpacity>
      </View>

      {application.autoApplied && (
        <View style={styles.autoAppliedBadge}>
          <Text style={styles.autoAppliedText}>⚡ Auto-applied</Text>
        </View>
      )}

      {application.notes && (
        <Text style={styles.notes} numberOfLines={2}>
          📝 {application.notes}
        </Text>
      )}

      {application.followUpDate && (
        <Text style={styles.followUp}>
          🔔 Follow up: {format(new Date(application.followUpDate), 'MMM d')}
        </Text>
      )}

      {application.responses.length > 0 && (
        <Text style={styles.responses}>
          💬 {application.responses.length} response(s)
        </Text>
      )}
    </TouchableOpacity>
  );
};

export function ApplicationsScreen() {
  const navigation = useNavigation<NavigationProp>();
  const dispatch = useDispatch<AppDispatch>();

  const { applications, todayAutoApplyCount, isLoading } = useSelector(
    (state: RootState) => state.applications
  );
  const autoApplyLimit = useSelector(
    (state: RootState) => state.jobPreferences.preferences.autoApplyDailyLimit
  );

  const [selectedApp, setSelectedApp] = useState<JobApplication | null>(null);
  const [statusModalVisible, setStatusModalVisible] = useState(false);
  const [notesModalVisible, setNotesModalVisible] = useState(false);
  const [noteText, setNoteText] = useState('');
  const [filterStatus, setFilterStatus] = useState<ApplicationStatus | 'all'>('all');

  useEffect(() => {
    dispatch(loadApplications());
  }, [dispatch]);

  // Filter applications
  const filteredApplications = useMemo(() => {
    if (filterStatus === 'all') return applications;
    return applications.filter(a => a.status === filterStatus);
  }, [applications, filterStatus]);

  // Statistics
  const stats = useMemo(() => {
    return {
      total: applications.length,
      applied: applications.filter(a => a.status === 'applied').length,
      interviewing: applications.filter(
        a => a.status === 'phone_screen' || a.status === 'interview'
      ).length,
      offers: applications.filter(a => a.status === 'offer').length,
    };
  }, [applications]);

  const handleCardPress = useCallback(
    (application: JobApplication) => {
      setSelectedApp(application);
      setNotesModalVisible(true);
      setNoteText(application.notes || '');
    },
    []
  );

  const handleUpdateStatusPress = useCallback((application: JobApplication) => {
    setSelectedApp(application);
    setStatusModalVisible(true);
  }, []);

  const handleStatusSelect = useCallback(
    (status: ApplicationStatus) => {
      if (selectedApp) {
        dispatch(updateApplicationStatus({ applicationId: selectedApp.id, status }));
      }
      setStatusModalVisible(false);
      setSelectedApp(null);
    },
    [dispatch, selectedApp]
  );

  const handleSaveNotes = useCallback(() => {
    if (selectedApp) {
      dispatch(addApplicationNote({ applicationId: selectedApp.id, notes: noteText }));
    }
    setNotesModalVisible(false);
    setSelectedApp(null);
    setNoteText('');
  }, [dispatch, selectedApp, noteText]);

  const renderApplication = useCallback(
    ({ item }: { item: JobApplication }) => (
      <ApplicationCard
        application={item}
        onPress={() => handleCardPress(item)}
        onUpdateStatus={() => handleUpdateStatusPress(item)}
      />
    ),
    [handleCardPress, handleUpdateStatusPress]
  );

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyIcon}>📋</Text>
      <Text style={styles.emptyTitle}>No Applications Yet</Text>
      <Text style={styles.emptyText}>
        Start applying to jobs and track your progress here.
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Stats header */}
      <View style={styles.statsContainer}>
        <View style={styles.stat}>
          <Text style={styles.statNumber}>{stats.total}</Text>
          <Text style={styles.statLabel}>Total</Text>
        </View>
        <View style={styles.stat}>
          <Text style={styles.statNumber}>{stats.applied}</Text>
          <Text style={styles.statLabel}>Applied</Text>
        </View>
        <View style={styles.stat}>
          <Text style={styles.statNumber}>{stats.interviewing}</Text>
          <Text style={styles.statLabel}>Interviewing</Text>
        </View>
        <View style={styles.stat}>
          <Text style={[styles.statNumber, styles.statNumberHighlight]}>{stats.offers}</Text>
          <Text style={styles.statLabel}>Offers</Text>
        </View>
      </View>

      {/* Auto-apply status */}
      <View style={styles.autoApplyStatus}>
        <Text style={styles.autoApplyText}>
          ⚡ Auto-applied today: {todayAutoApplyCount}/{autoApplyLimit}
        </Text>
        <View style={styles.autoApplyBar}>
          <View
            style={[
              styles.autoApplyProgress,
              { width: `${Math.min((todayAutoApplyCount / autoApplyLimit) * 100, 100)}%` },
            ]}
          />
        </View>
      </View>

      {/* Filter tabs */}
      <View style={styles.filterContainer}>
        <TouchableOpacity
          style={[styles.filterTab, filterStatus === 'all' && styles.filterTabActive]}
          onPress={() => setFilterStatus('all')}
        >
          <Text style={[styles.filterText, filterStatus === 'all' && styles.filterTextActive]}>
            All
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterTab, filterStatus === 'applied' && styles.filterTabActive]}
          onPress={() => setFilterStatus('applied')}
        >
          <Text style={[styles.filterText, filterStatus === 'applied' && styles.filterTextActive]}>
            Applied
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterTab, filterStatus === 'interview' && styles.filterTabActive]}
          onPress={() => setFilterStatus('interview')}
        >
          <Text style={[styles.filterText, filterStatus === 'interview' && styles.filterTextActive]}>
            Interviews
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterTab, filterStatus === 'offer' && styles.filterTabActive]}
          onPress={() => setFilterStatus('offer')}
        >
          <Text style={[styles.filterText, filterStatus === 'offer' && styles.filterTextActive]}>
            Offers
          </Text>
        </TouchableOpacity>
      </View>

      {/* Applications list */}
      <FlatList
        data={filteredApplications}
        renderItem={renderApplication}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={renderEmpty}
        showsVerticalScrollIndicator={false}
      />

      {/* Status update modal */}
      <Modal
        visible={statusModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setStatusModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setStatusModalVisible(false)}
        >
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Update Status</Text>
            {ALL_STATUSES.map((status) => {
              const config = STATUS_CONFIG[status];
              return (
                <TouchableOpacity
                  key={status}
                  style={[
                    styles.statusOption,
                    { backgroundColor: config.bgColor },
                    selectedApp?.status === status && styles.statusOptionSelected,
                  ]}
                  onPress={() => handleStatusSelect(status)}
                >
                  <Text style={[styles.statusOptionText, { color: config.color }]}>
                    {config.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Notes modal */}
      <Modal
        visible={notesModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setNotesModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.notesModalContent}>
            <Text style={styles.modalTitle}>
              {selectedApp?.job.title} at {selectedApp?.job.company}
            </Text>
            <TextInput
              style={styles.notesInput}
              placeholder="Add notes about this application..."
              value={noteText}
              onChangeText={setNoteText}
              multiline
              numberOfLines={4}
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => {
                  setNotesModalVisible(false);
                  setSelectedApp(null);
                  setNoteText('');
                }}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveButton} onPress={handleSaveNotes}>
                <Text style={styles.saveButtonText}>Save Notes</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
  statsContainer: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  stat: {
    flex: 1,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1F2937',
  },
  statNumberHighlight: {
    color: '#059669',
  },
  statLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
  },
  autoApplyStatus: {
    backgroundColor: '#FFFFFF',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  autoApplyText: {
    fontSize: 13,
    color: '#4B5563',
    marginBottom: 8,
  },
  autoApplyBar: {
    height: 6,
    backgroundColor: '#E5E7EB',
    borderRadius: 3,
    overflow: 'hidden',
  },
  autoApplyProgress: {
    height: '100%',
    backgroundColor: '#4F46E5',
    borderRadius: 3,
  },
  filterContainer: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    padding: 8,
    gap: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  filterTab: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
  },
  filterTabActive: {
    backgroundColor: '#4F46E5',
  },
  filterText: {
    fontSize: 13,
    color: '#6B7280',
    fontWeight: '500',
  },
  filterTextActive: {
    color: '#FFFFFF',
  },
  listContent: {
    padding: 16,
    paddingBottom: 32,
  },
  card: {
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
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  cardInfo: {
    flex: 1,
    marginRight: 12,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
  },
  cardCompany: {
    fontSize: 14,
    color: '#4F46E5',
    fontWeight: '500',
    marginBottom: 4,
  },
  cardDate: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  autoAppliedBadge: {
    marginTop: 8,
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    alignSelf: 'flex-start',
  },
  autoAppliedText: {
    fontSize: 11,
    color: '#92400E',
    fontWeight: '500',
  },
  notes: {
    marginTop: 8,
    fontSize: 13,
    color: '#6B7280',
    fontStyle: 'italic',
  },
  followUp: {
    marginTop: 8,
    fontSize: 13,
    color: '#F59E0B',
    fontWeight: '500',
  },
  responses: {
    marginTop: 8,
    fontSize: 13,
    color: '#059669',
    fontWeight: '500',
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
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    width: '100%',
    maxWidth: 320,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 16,
    textAlign: 'center',
  },
  statusOption: {
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    alignItems: 'center',
  },
  statusOptionSelected: {
    borderWidth: 2,
    borderColor: '#4F46E5',
  },
  statusOptionText: {
    fontSize: 14,
    fontWeight: '600',
  },
  notesModalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    width: '100%',
    maxWidth: 400,
  },
  notesInput: {
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    minHeight: 100,
    textAlignVertical: 'top',
    marginBottom: 16,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#F3F4F6',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#6B7280',
    fontSize: 14,
    fontWeight: '600',
  },
  saveButton: {
    flex: 1,
    backgroundColor: '#4F46E5',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
});
