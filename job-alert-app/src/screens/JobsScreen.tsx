import React, { useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { format } from 'date-fns';

import { RootState, AppDispatch } from '../store';
import { searchJobs, refreshJobs, loadMoreJobs, toggleSaveJob } from '../store/slices/jobsSlice';
import { Job } from '../types';
import { RootStackParamList } from '../navigation/RootNavigator';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

// Job card component
const JobCard = ({
  job,
  onPress,
  onSave,
}: {
  job: Job;
  onPress: () => void;
  onSave: () => void;
}) => (
  <TouchableOpacity style={styles.jobCard} onPress={onPress} activeOpacity={0.7}>
    <View style={styles.jobCardHeader}>
      <View style={styles.jobInfo}>
        <Text style={styles.jobTitle} numberOfLines={2}>
          {job.title}
        </Text>
        <Text style={styles.companyName}>{job.company}</Text>
        <View style={styles.locationRow}>
          <Text style={styles.location}>{job.location}</Text>
          {job.remote && <View style={styles.remoteBadge}><Text style={styles.remoteBadgeText}>Remote</Text></View>}
          {job.hybrid && <View style={styles.hybridBadge}><Text style={styles.hybridBadgeText}>Hybrid</Text></View>}
        </View>
      </View>
      <TouchableOpacity onPress={onSave} style={styles.saveButton}>
        <Text style={styles.saveIcon}>{job.saved ? '❤️' : '🤍'}</Text>
      </TouchableOpacity>
    </View>

    {job.salary && (
      <Text style={styles.salary}>
        ${job.salary.min.toLocaleString()} - ${job.salary.max.toLocaleString()}/
        {job.salary.period === 'yearly' ? 'yr' : 'hr'}
      </Text>
    )}

    <View style={styles.jobMeta}>
      <View style={styles.jobTypeBadge}>
        <Text style={styles.jobTypeText}>{job.jobType.replace('-', ' ')}</Text>
      </View>
      <Text style={styles.postedDate}>
        {format(new Date(job.postedDate), 'MMM d, yyyy')}
      </Text>
    </View>

    {job.matchScore !== undefined && (
      <View style={styles.matchScoreContainer}>
        <View style={[styles.matchScoreBar, { width: `${job.matchScore}%` }]} />
        <Text style={styles.matchScoreText}>{job.matchScore}% Match</Text>
      </View>
    )}

    {job.applied && (
      <View style={styles.appliedBadge}>
        <Text style={styles.appliedBadgeText}>✓ Applied</Text>
      </View>
    )}
  </TouchableOpacity>
);

export function JobsScreen() {
  const navigation = useNavigation<NavigationProp>();
  const dispatch = useDispatch<AppDispatch>();

  const { jobs, isLoading, isRefreshing, hasMore, error } = useSelector(
    (state: RootState) => state.jobs
  );
  const preferences = useSelector(
    (state: RootState) => state.jobPreferences.preferences
  );

  useEffect(() => {
    dispatch(searchJobs());
  }, [dispatch]);

  const handleRefresh = useCallback(() => {
    dispatch(refreshJobs());
  }, [dispatch]);

  const handleLoadMore = useCallback(() => {
    if (!isLoading && hasMore) {
      dispatch(loadMoreJobs());
    }
  }, [dispatch, isLoading, hasMore]);

  const handleJobPress = useCallback(
    (job: Job) => {
      navigation.navigate('JobDetail', { jobId: job.id });
    },
    [navigation]
  );

  const handleSaveJob = useCallback(
    (jobId: string) => {
      dispatch(toggleSaveJob(jobId));
    },
    [dispatch]
  );

  const renderJob = useCallback(
    ({ item }: { item: Job }) => (
      <JobCard
        job={item}
        onPress={() => handleJobPress(item)}
        onSave={() => handleSaveJob(item.id)}
      />
    ),
    [handleJobPress, handleSaveJob]
  );

  const renderFooter = () => {
    if (!isLoading) return null;
    return (
      <View style={styles.footer}>
        <ActivityIndicator size="small" color="#4F46E5" />
      </View>
    );
  };

  const renderEmpty = () => {
    if (isLoading) return null;
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyIcon}>🔍</Text>
        <Text style={styles.emptyTitle}>No jobs found</Text>
        <Text style={styles.emptyText}>
          Try adjusting your preferences to see more results
        </Text>
        <TouchableOpacity
          style={styles.preferencesButton}
          onPress={() => navigation.navigate('Preferences')}
        >
          <Text style={styles.preferencesButtonText}>Edit Preferences</Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Header with preferences button */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>
            {preferences.keywords.length > 0
              ? preferences.keywords.slice(0, 2).join(', ')
              : 'All Jobs'}
          </Text>
          <Text style={styles.headerSubtitle}>
            {jobs.length} jobs found
          </Text>
        </View>
        <TouchableOpacity
          style={styles.filterButton}
          onPress={() => navigation.navigate('Preferences')}
        >
          <Text style={styles.filterIcon}>⚙️</Text>
        </TouchableOpacity>
      </View>

      {/* Error message */}
      {error && (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      {/* Job list */}
      <FlatList
        data={jobs}
        renderItem={renderJob}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            colors={['#4F46E5']}
          />
        }
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.5}
        ListFooterComponent={renderFooter}
        ListEmptyComponent={renderEmpty}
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 2,
  },
  filterButton: {
    padding: 8,
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
  },
  filterIcon: {
    fontSize: 24,
  },
  listContent: {
    padding: 16,
    paddingBottom: 32,
  },
  jobCard: {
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
  jobCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  jobInfo: {
    flex: 1,
    marginRight: 12,
  },
  jobTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
  },
  companyName: {
    fontSize: 14,
    color: '#4F46E5',
    fontWeight: '500',
    marginBottom: 4,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  location: {
    fontSize: 13,
    color: '#6B7280',
  },
  remoteBadge: {
    backgroundColor: '#10B981',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  remoteBadgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '600',
  },
  hybridBadge: {
    backgroundColor: '#F59E0B',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  hybridBadgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '600',
  },
  saveButton: {
    padding: 4,
  },
  saveIcon: {
    fontSize: 24,
  },
  salary: {
    fontSize: 15,
    fontWeight: '600',
    color: '#059669',
    marginTop: 8,
  },
  jobMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    gap: 12,
  },
  jobTypeBadge: {
    backgroundColor: '#EEF2FF',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  jobTypeText: {
    color: '#4F46E5',
    fontSize: 12,
    fontWeight: '500',
    textTransform: 'capitalize',
  },
  postedDate: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  matchScoreContainer: {
    marginTop: 12,
    height: 24,
    backgroundColor: '#E5E7EB',
    borderRadius: 12,
    overflow: 'hidden',
    position: 'relative',
  },
  matchScoreBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    backgroundColor: '#4F46E5',
    borderRadius: 12,
  },
  matchScoreText: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    textAlign: 'center',
    lineHeight: 24,
    fontSize: 12,
    fontWeight: '600',
    color: '#1F2937',
  },
  appliedBadge: {
    marginTop: 12,
    backgroundColor: '#D1FAE5',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
    alignSelf: 'flex-start',
  },
  appliedBadgeText: {
    color: '#065F46',
    fontSize: 12,
    fontWeight: '600',
  },
  footer: {
    paddingVertical: 20,
    alignItems: 'center',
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
  errorContainer: {
    backgroundColor: '#FEE2E2',
    padding: 12,
    margin: 16,
    borderRadius: 8,
  },
  errorText: {
    color: '#DC2626',
    fontSize: 14,
  },
});
