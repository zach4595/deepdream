import React, { useEffect, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Linking,
} from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { useRoute, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RouteProp } from '@react-navigation/native';
import { format } from 'date-fns';

import { RootState, AppDispatch } from '../store';
import { getJobDetails, toggleSaveJob, setCurrentJob } from '../store/slices/jobsSlice';
import { RootStackParamList } from '../navigation/RootNavigator';

type RouteProps = RouteProp<RootStackParamList, 'JobDetail'>;
type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export function JobDetailScreen() {
  const route = useRoute<RouteProps>();
  const navigation = useNavigation<NavigationProp>();
  const dispatch = useDispatch<AppDispatch>();

  const { jobId } = route.params;

  const { currentJob, jobs, isLoading } = useSelector((state: RootState) => state.jobs);
  const profile = useSelector((state: RootState) => state.userProfile.profile);
  const isProfileComplete = useSelector((state: RootState) => state.userProfile.isProfileComplete);

  // Find job from list or use current job
  const job = useMemo(() => {
    if (currentJob?.id === jobId) return currentJob;
    return jobs.find(j => j.id === jobId) || currentJob;
  }, [currentJob, jobs, jobId]);

  useEffect(() => {
    if (!job) {
      dispatch(getJobDetails(jobId));
    } else {
      dispatch(setCurrentJob(job));
    }
  }, [dispatch, jobId, job]);

  const handleApply = () => {
    navigation.navigate('Apply', { jobId });
  };

  const handleExternalApply = () => {
    if (job?.applicationUrl) {
      Linking.openURL(job.applicationUrl);
    }
  };

  const handleSave = () => {
    dispatch(toggleSaveJob(jobId));
  };

  if (isLoading || !job) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4F46E5" />
        <Text style={styles.loadingText}>Loading job details...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header section */}
        <View style={styles.header}>
          <View style={styles.titleRow}>
            <Text style={styles.jobTitle}>{job.title}</Text>
            <TouchableOpacity onPress={handleSave}>
              <Text style={styles.saveIcon}>{job.saved ? '❤️' : '🤍'}</Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.companyName}>{job.company}</Text>

          <View style={styles.badges}>
            <View style={styles.locationBadge}>
              <Text style={styles.locationText}>📍 {job.location}</Text>
            </View>
            {job.remote && (
              <View style={styles.remoteBadge}>
                <Text style={styles.badgeText}>Remote</Text>
              </View>
            )}
            {job.hybrid && (
              <View style={styles.hybridBadge}>
                <Text style={styles.badgeText}>Hybrid</Text>
              </View>
            )}
          </View>

          {job.salary && (
            <Text style={styles.salary}>
              💰 ${job.salary.min.toLocaleString()} - ${job.salary.max.toLocaleString()}/
              {job.salary.period === 'yearly' ? 'year' : 'hour'}
            </Text>
          )}

          <View style={styles.meta}>
            <Text style={styles.metaItem}>
              📅 Posted {format(new Date(job.postedDate), 'MMM d, yyyy')}
            </Text>
            <Text style={styles.metaItem}>
              💼 {job.jobType.replace('-', ' ')}
            </Text>
            <Text style={styles.metaItem}>
              📊 {job.experienceLevel} level
            </Text>
          </View>

          {job.matchScore !== undefined && (
            <View style={styles.matchContainer}>
              <View style={[styles.matchBar, { width: `${job.matchScore}%` }]} />
              <Text style={styles.matchText}>{job.matchScore}% Match</Text>
            </View>
          )}

          {job.applied && (
            <View style={styles.appliedNotice}>
              <Text style={styles.appliedText}>
                ✓ You applied on {format(new Date(job.appliedDate!), 'MMM d, yyyy')}
              </Text>
            </View>
          )}
        </View>

        {/* Description section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Job Description</Text>
          <Text style={styles.description}>{job.description}</Text>
        </View>

        {/* Requirements section */}
        {job.requirements.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Requirements</Text>
            {job.requirements.map((req, index) => (
              <View key={index} style={styles.listItem}>
                <Text style={styles.bullet}>•</Text>
                <Text style={styles.listText}>{req}</Text>
              </View>
            ))}
          </View>
        )}

        {/* Skills section */}
        {job.skills.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Skills</Text>
            <View style={styles.skillsContainer}>
              {job.skills.map((skill, index) => (
                <View key={index} style={styles.skillBadge}>
                  <Text style={styles.skillText}>{skill}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Benefits section */}
        {job.benefits.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Benefits</Text>
            {job.benefits.map((benefit, index) => (
              <View key={index} style={styles.listItem}>
                <Text style={styles.bullet}>✓</Text>
                <Text style={styles.listText}>{benefit}</Text>
              </View>
            ))}
          </View>
        )}

        {/* Application deadline */}
        {job.applicationDeadline && (
          <View style={styles.deadlineContainer}>
            <Text style={styles.deadlineText}>
              ⏰ Application deadline: {format(new Date(job.applicationDeadline), 'MMM d, yyyy')}
            </Text>
          </View>
        )}

        <View style={styles.bottomPadding} />
      </ScrollView>

      {/* Bottom action bar */}
      <View style={styles.actionBar}>
        {!isProfileComplete && (
          <Text style={styles.warningText}>
            Complete your profile for auto-fill
          </Text>
        )}
        <View style={styles.buttonRow}>
          <TouchableOpacity
            style={styles.externalButton}
            onPress={handleExternalApply}
          >
            <Text style={styles.externalButtonText}>View Original</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.applyButton, job.applied && styles.appliedButton]}
            onPress={handleApply}
            disabled={job.applied}
          >
            <Text style={styles.applyButtonText}>
              {job.applied ? 'Applied' : 'Apply with Auto-Fill'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#6B7280',
  },
  scrollView: {
    flex: 1,
  },
  header: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  jobTitle: {
    flex: 1,
    fontSize: 22,
    fontWeight: '700',
    color: '#1F2937',
    marginRight: 12,
  },
  saveIcon: {
    fontSize: 28,
  },
  companyName: {
    fontSize: 16,
    color: '#4F46E5',
    fontWeight: '600',
    marginTop: 8,
  },
  badges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
  },
  locationBadge: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
  },
  locationText: {
    fontSize: 13,
    color: '#4B5563',
  },
  remoteBadge: {
    backgroundColor: '#10B981',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
  },
  hybridBadge: {
    backgroundColor: '#F59E0B',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
  },
  salary: {
    fontSize: 18,
    fontWeight: '600',
    color: '#059669',
    marginTop: 16,
  },
  meta: {
    marginTop: 16,
    gap: 8,
  },
  metaItem: {
    fontSize: 14,
    color: '#6B7280',
  },
  matchContainer: {
    marginTop: 16,
    height: 28,
    backgroundColor: '#E5E7EB',
    borderRadius: 14,
    overflow: 'hidden',
    position: 'relative',
  },
  matchBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    backgroundColor: '#4F46E5',
    borderRadius: 14,
  },
  matchText: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    textAlign: 'center',
    lineHeight: 28,
    fontSize: 13,
    fontWeight: '600',
    color: '#1F2937',
  },
  appliedNotice: {
    marginTop: 16,
    backgroundColor: '#D1FAE5',
    padding: 12,
    borderRadius: 8,
  },
  appliedText: {
    color: '#065F46',
    fontSize: 14,
    fontWeight: '500',
  },
  section: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 12,
  },
  description: {
    fontSize: 15,
    color: '#4B5563',
    lineHeight: 24,
  },
  listItem: {
    flexDirection: 'row',
    marginBottom: 10,
  },
  bullet: {
    fontSize: 15,
    color: '#4F46E5',
    marginRight: 10,
    width: 16,
  },
  listText: {
    flex: 1,
    fontSize: 15,
    color: '#4B5563',
    lineHeight: 22,
  },
  skillsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  skillBadge: {
    backgroundColor: '#EEF2FF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  skillText: {
    color: '#4F46E5',
    fontSize: 13,
    fontWeight: '500',
  },
  deadlineContainer: {
    backgroundColor: '#FEF3C7',
    padding: 16,
    marginTop: 8,
  },
  deadlineText: {
    color: '#92400E',
    fontSize: 14,
    fontWeight: '500',
  },
  bottomPadding: {
    height: 100,
  },
  actionBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    padding: 16,
    paddingBottom: 32,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
  },
  warningText: {
    fontSize: 12,
    color: '#F59E0B',
    textAlign: 'center',
    marginBottom: 8,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
  },
  externalButton: {
    flex: 1,
    backgroundColor: '#F3F4F6',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  externalButtonText: {
    color: '#4B5563',
    fontSize: 15,
    fontWeight: '600',
  },
  applyButton: {
    flex: 2,
    backgroundColor: '#4F46E5',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  appliedButton: {
    backgroundColor: '#9CA3AF',
  },
  applyButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
});
