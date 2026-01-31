import React, { useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  Switch,
  Alert,
} from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import Slider from '@react-native-community/slider';

import { RootState, AppDispatch } from '../store';
import {
  loadPreferences,
  savePreferences,
  addKeyword,
  removeKeyword,
  addJobTitle,
  removeJobTitle,
  addLocation,
  removeLocation,
  setRemoteOnly,
  setHybridOk,
  setSalaryRange,
  toggleJobType,
  toggleExperienceLevel,
  setAlertFrequency,
  setAutoApplyEnabled,
  setAutoApplyDailyLimit,
  resetPreferences,
} from '../store/slices/jobPreferencesSlice';
import { JobType, ExperienceLevel, AlertFrequency } from '../types';

const JOB_TYPES: { value: JobType; label: string }[] = [
  { value: 'full-time', label: 'Full-time' },
  { value: 'part-time', label: 'Part-time' },
  { value: 'contract', label: 'Contract' },
  { value: 'internship', label: 'Internship' },
  { value: 'temporary', label: 'Temporary' },
];

const EXPERIENCE_LEVELS: { value: ExperienceLevel; label: string }[] = [
  { value: 'entry', label: 'Entry Level' },
  { value: 'mid', label: 'Mid Level' },
  { value: 'senior', label: 'Senior' },
  { value: 'lead', label: 'Lead' },
  { value: 'executive', label: 'Executive' },
];

const ALERT_FREQUENCIES: { value: AlertFrequency; label: string; description: string }[] = [
  { value: 'instant', label: 'Instant', description: 'Get notified immediately' },
  { value: 'daily', label: 'Daily', description: 'Once per day at 9 AM' },
  { value: 'weekly', label: 'Weekly', description: 'Every Monday at 9 AM' },
];

export function PreferencesScreen() {
  const dispatch = useDispatch<AppDispatch>();
  const { preferences, isLoading } = useSelector(
    (state: RootState) => state.jobPreferences
  );
  const isProfileComplete = useSelector(
    (state: RootState) => state.userProfile.isProfileComplete
  );

  const [newKeyword, setNewKeyword] = useState('');
  const [newJobTitle, setNewJobTitle] = useState('');
  const [newLocation, setNewLocation] = useState('');

  useEffect(() => {
    dispatch(loadPreferences());
  }, [dispatch]);

  const handleSave = useCallback(async () => {
    await dispatch(savePreferences(preferences));
    Alert.alert('Saved', 'Your preferences have been saved.');
  }, [dispatch, preferences]);

  const handleReset = useCallback(() => {
    Alert.alert(
      'Reset Preferences',
      'Are you sure you want to reset all preferences to defaults?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: () => dispatch(resetPreferences()),
        },
      ]
    );
  }, [dispatch]);

  const handleAddKeyword = useCallback(() => {
    if (newKeyword.trim()) {
      dispatch(addKeyword(newKeyword.trim()));
      setNewKeyword('');
    }
  }, [dispatch, newKeyword]);

  const handleAddJobTitle = useCallback(() => {
    if (newJobTitle.trim()) {
      dispatch(addJobTitle(newJobTitle.trim()));
      setNewJobTitle('');
    }
  }, [dispatch, newJobTitle]);

  const handleAddLocation = useCallback(() => {
    if (newLocation.trim()) {
      dispatch(addLocation(newLocation.trim()));
      setNewLocation('');
    }
  }, [dispatch, newLocation]);

  const handleAutoApplyToggle = useCallback(
    (enabled: boolean) => {
      if (enabled && !isProfileComplete) {
        Alert.alert(
          'Profile Incomplete',
          'Please complete your profile before enabling auto-apply.',
          [{ text: 'OK' }]
        );
        return;
      }
      dispatch(setAutoApplyEnabled(enabled));
    },
    [dispatch, isProfileComplete]
  );

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Save/Reset buttons */}
      <View style={styles.actions}>
        <TouchableOpacity style={styles.resetButton} onPress={handleReset}>
          <Text style={styles.resetButtonText}>Reset</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
          <Text style={styles.saveButtonText}>Save Preferences</Text>
        </TouchableOpacity>
      </View>

      {/* Keywords Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Search Keywords</Text>
        <Text style={styles.sectionDescription}>
          Jobs containing these keywords will rank higher
        </Text>

        <View style={styles.tagsContainer}>
          {preferences.keywords.map((keyword, index) => (
            <View key={index} style={styles.tag}>
              <Text style={styles.tagText}>{keyword}</Text>
              <TouchableOpacity
                onPress={() => dispatch(removeKeyword(keyword))}
                style={styles.removeTagButton}
              >
                <Text style={styles.removeTagText}>×</Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>

        <View style={styles.addContainer}>
          <TextInput
            style={[styles.input, styles.addInput]}
            value={newKeyword}
            onChangeText={setNewKeyword}
            placeholder="e.g., React, Python, Machine Learning"
            onSubmitEditing={handleAddKeyword}
          />
          <TouchableOpacity style={styles.addButton} onPress={handleAddKeyword}>
            <Text style={styles.addButtonText}>Add</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Job Titles Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Desired Job Titles</Text>

        <View style={styles.tagsContainer}>
          {preferences.jobTitles.map((title, index) => (
            <View key={index} style={styles.tag}>
              <Text style={styles.tagText}>{title}</Text>
              <TouchableOpacity
                onPress={() => dispatch(removeJobTitle(title))}
                style={styles.removeTagButton}
              >
                <Text style={styles.removeTagText}>×</Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>

        <View style={styles.addContainer}>
          <TextInput
            style={[styles.input, styles.addInput]}
            value={newJobTitle}
            onChangeText={setNewJobTitle}
            placeholder="e.g., Software Engineer, Product Manager"
            onSubmitEditing={handleAddJobTitle}
          />
          <TouchableOpacity style={styles.addButton} onPress={handleAddJobTitle}>
            <Text style={styles.addButtonText}>Add</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Location Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Preferred Locations</Text>

        <View style={styles.tagsContainer}>
          {preferences.locations.map((location, index) => (
            <View key={index} style={styles.tag}>
              <Text style={styles.tagText}>{location}</Text>
              <TouchableOpacity
                onPress={() => dispatch(removeLocation(location))}
                style={styles.removeTagButton}
              >
                <Text style={styles.removeTagText}>×</Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>

        <View style={styles.addContainer}>
          <TextInput
            style={[styles.input, styles.addInput]}
            value={newLocation}
            onChangeText={setNewLocation}
            placeholder="e.g., San Francisco, New York, Remote"
            onSubmitEditing={handleAddLocation}
          />
          <TouchableOpacity style={styles.addButton} onPress={handleAddLocation}>
            <Text style={styles.addButtonText}>Add</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.switchRow}>
          <View>
            <Text style={styles.switchLabel}>Remote Only</Text>
            <Text style={styles.switchDescription}>Only show fully remote jobs</Text>
          </View>
          <Switch
            value={preferences.remoteOnly}
            onValueChange={(value) => dispatch(setRemoteOnly(value))}
            trackColor={{ false: '#D1D5DB', true: '#A5B4FC' }}
            thumbColor={preferences.remoteOnly ? '#4F46E5' : '#F3F4F6'}
          />
        </View>

        <View style={styles.switchRow}>
          <View>
            <Text style={styles.switchLabel}>Hybrid OK</Text>
            <Text style={styles.switchDescription}>Include hybrid positions</Text>
          </View>
          <Switch
            value={preferences.hybridOk}
            onValueChange={(value) => dispatch(setHybridOk(value))}
            trackColor={{ false: '#D1D5DB', true: '#A5B4FC' }}
            thumbColor={preferences.hybridOk ? '#4F46E5' : '#F3F4F6'}
          />
        </View>
      </View>

      {/* Salary Range Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Salary Range (USD/year)</Text>

        <View style={styles.salaryRange}>
          <View style={styles.salaryInput}>
            <Text style={styles.salaryLabel}>Minimum</Text>
            <TextInput
              style={styles.input}
              value={preferences.salaryMin?.toString() || ''}
              onChangeText={(text) =>
                dispatch(setSalaryRange({ min: parseInt(text) || undefined, max: preferences.salaryMax }))
              }
              keyboardType="numeric"
              placeholder="50000"
            />
          </View>
          <Text style={styles.salaryDash}>—</Text>
          <View style={styles.salaryInput}>
            <Text style={styles.salaryLabel}>Maximum</Text>
            <TextInput
              style={styles.input}
              value={preferences.salaryMax?.toString() || ''}
              onChangeText={(text) =>
                dispatch(setSalaryRange({ min: preferences.salaryMin, max: parseInt(text) || undefined }))
              }
              keyboardType="numeric"
              placeholder="200000"
            />
          </View>
        </View>
      </View>

      {/* Job Types Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Job Types</Text>

        <View style={styles.optionsContainer}>
          {JOB_TYPES.map((type) => (
            <TouchableOpacity
              key={type.value}
              style={[
                styles.optionButton,
                preferences.jobTypes.includes(type.value) && styles.optionButtonActive,
              ]}
              onPress={() => dispatch(toggleJobType(type.value))}
            >
              <Text
                style={[
                  styles.optionText,
                  preferences.jobTypes.includes(type.value) && styles.optionTextActive,
                ]}
              >
                {type.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Experience Level Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Experience Level</Text>

        <View style={styles.optionsContainer}>
          {EXPERIENCE_LEVELS.map((level) => (
            <TouchableOpacity
              key={level.value}
              style={[
                styles.optionButton,
                preferences.experienceLevels.includes(level.value) && styles.optionButtonActive,
              ]}
              onPress={() => dispatch(toggleExperienceLevel(level.value))}
            >
              <Text
                style={[
                  styles.optionText,
                  preferences.experienceLevels.includes(level.value) && styles.optionTextActive,
                ]}
              >
                {level.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Alert Frequency Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Alert Frequency</Text>

        {ALERT_FREQUENCIES.map((freq) => (
          <TouchableOpacity
            key={freq.value}
            style={[
              styles.frequencyOption,
              preferences.alertFrequency === freq.value && styles.frequencyOptionActive,
            ]}
            onPress={() => dispatch(setAlertFrequency(freq.value))}
          >
            <View style={styles.radioContainer}>
              <View
                style={[
                  styles.radio,
                  preferences.alertFrequency === freq.value && styles.radioActive,
                ]}
              >
                {preferences.alertFrequency === freq.value && (
                  <View style={styles.radioInner} />
                )}
              </View>
              <View>
                <Text style={styles.frequencyLabel}>{freq.label}</Text>
                <Text style={styles.frequencyDescription}>{freq.description}</Text>
              </View>
            </View>
          </TouchableOpacity>
        ))}
      </View>

      {/* Auto-Apply Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Auto-Apply Settings</Text>

        <View style={styles.autoApplyBanner}>
          <Text style={styles.autoApplyTitle}>⚡ Automatic Applications</Text>
          <Text style={styles.autoApplyDescription}>
            When enabled, we'll automatically fill and submit applications for highly matched jobs.
          </Text>
        </View>

        <View style={styles.switchRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.switchLabel}>Enable Auto-Apply</Text>
            {!isProfileComplete && (
              <Text style={styles.warningText}>Complete your profile first</Text>
            )}
          </View>
          <Switch
            value={preferences.autoApplyEnabled}
            onValueChange={handleAutoApplyToggle}
            trackColor={{ false: '#D1D5DB', true: '#A5B4FC' }}
            thumbColor={preferences.autoApplyEnabled ? '#4F46E5' : '#F3F4F6'}
          />
        </View>

        {preferences.autoApplyEnabled && (
          <View style={styles.sliderContainer}>
            <Text style={styles.sliderLabel}>
              Daily Limit: {preferences.autoApplyDailyLimit} applications
            </Text>
            <View style={styles.sliderRow}>
              <Text style={styles.sliderMin}>1</Text>
              <View style={styles.slider}>
                {/* Note: Slider needs @react-native-community/slider installed */}
                <View style={styles.sliderTrack}>
                  <View
                    style={[
                      styles.sliderFill,
                      { width: `${(preferences.autoApplyDailyLimit / 50) * 100}%` },
                    ]}
                  />
                </View>
                <TouchableOpacity
                  style={[
                    styles.sliderThumb,
                    { left: `${(preferences.autoApplyDailyLimit / 50) * 100 - 5}%` },
                  ]}
                />
              </View>
              <Text style={styles.sliderMax}>50</Text>
            </View>
            <View style={styles.limitButtons}>
              <TouchableOpacity
                style={styles.limitButton}
                onPress={() =>
                  dispatch(setAutoApplyDailyLimit(Math.max(1, preferences.autoApplyDailyLimit - 5)))
                }
              >
                <Text style={styles.limitButtonText}>-5</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.limitButton}
                onPress={() =>
                  dispatch(setAutoApplyDailyLimit(Math.min(50, preferences.autoApplyDailyLimit + 5)))
                }
              >
                <Text style={styles.limitButtonText}>+5</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </View>

      <View style={styles.bottomPadding} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
  actions: {
    flexDirection: 'row',
    padding: 16,
    gap: 12,
  },
  resetButton: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  resetButtonText: {
    color: '#6B7280',
    fontSize: 14,
    fontWeight: '600',
  },
  saveButton: {
    flex: 1,
    backgroundColor: '#4F46E5',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: 'center',
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  section: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
  },
  sectionDescription: {
    fontSize: 13,
    color: '#6B7280',
    marginBottom: 12,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EEF2FF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  tagText: {
    color: '#4F46E5',
    fontSize: 13,
    fontWeight: '500',
  },
  removeTagButton: {
    marginLeft: 6,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#C7D2FE',
    justifyContent: 'center',
    alignItems: 'center',
  },
  removeTagText: {
    color: '#4F46E5',
    fontSize: 14,
    fontWeight: 'bold',
    lineHeight: 16,
  },
  addContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  input: {
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    padding: 12,
    fontSize: 15,
    color: '#1F2937',
  },
  addInput: {
    flex: 1,
  },
  addButton: {
    backgroundColor: '#4F46E5',
    paddingHorizontal: 16,
    borderRadius: 8,
    justifyContent: 'center',
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    marginTop: 12,
  },
  switchLabel: {
    fontSize: 15,
    fontWeight: '500',
    color: '#1F2937',
  },
  switchDescription: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
  salaryRange: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 12,
  },
  salaryInput: {
    flex: 1,
  },
  salaryLabel: {
    fontSize: 13,
    color: '#6B7280',
    marginBottom: 6,
  },
  salaryDash: {
    fontSize: 20,
    color: '#9CA3AF',
    paddingBottom: 12,
  },
  optionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
  },
  optionButton: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  optionButtonActive: {
    backgroundColor: '#EEF2FF',
    borderColor: '#4F46E5',
  },
  optionText: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '500',
  },
  optionTextActive: {
    color: '#4F46E5',
  },
  frequencyOption: {
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginTop: 8,
  },
  frequencyOptionActive: {
    borderColor: '#4F46E5',
    backgroundColor: '#EEF2FF',
  },
  radioContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#D1D5DB',
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioActive: {
    borderColor: '#4F46E5',
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#4F46E5',
  },
  frequencyLabel: {
    fontSize: 15,
    fontWeight: '500',
    color: '#1F2937',
  },
  frequencyDescription: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
  autoApplyBanner: {
    backgroundColor: '#FEF3C7',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  autoApplyTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#92400E',
    marginBottom: 4,
  },
  autoApplyDescription: {
    fontSize: 13,
    color: '#78350F',
    lineHeight: 18,
  },
  warningText: {
    fontSize: 12,
    color: '#F59E0B',
    marginTop: 2,
  },
  sliderContainer: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  sliderLabel: {
    fontSize: 14,
    color: '#4B5563',
    marginBottom: 12,
    textAlign: 'center',
  },
  sliderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sliderMin: {
    fontSize: 13,
    color: '#9CA3AF',
  },
  sliderMax: {
    fontSize: 13,
    color: '#9CA3AF',
  },
  slider: {
    flex: 1,
    height: 40,
    justifyContent: 'center',
    position: 'relative',
  },
  sliderTrack: {
    height: 6,
    backgroundColor: '#E5E7EB',
    borderRadius: 3,
    overflow: 'hidden',
  },
  sliderFill: {
    height: '100%',
    backgroundColor: '#4F46E5',
    borderRadius: 3,
  },
  sliderThumb: {
    position: 'absolute',
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#4F46E5',
    top: 10,
  },
  limitButtons: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 16,
    marginTop: 12,
  },
  limitButton: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 6,
  },
  limitButtonText: {
    color: '#4B5563',
    fontSize: 14,
    fontWeight: '600',
  },
  bottomPadding: {
    height: 32,
  },
});
