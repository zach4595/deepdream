import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  Alert,
} from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { RootState, AppDispatch } from '../store';
import {
  loadProfile,
  saveProfile,
  createEmptyProfile,
  updateBasicInfo,
  updateAddress,
  addSkill,
  removeSkill,
  setResume,
} from '../store/slices/userProfileSlice';
import { RootStackParamList } from '../navigation/RootNavigator';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export function ProfileScreen() {
  const navigation = useNavigation<NavigationProp>();
  const dispatch = useDispatch<AppDispatch>();

  const { profile, isLoading, isProfileComplete } = useSelector(
    (state: RootState) => state.userProfile
  );

  const [newSkill, setNewSkill] = useState('');
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    dispatch(loadProfile()).then((result) => {
      if (!result.payload) {
        dispatch(createEmptyProfile());
      }
    });
  }, [dispatch]);

  const handleSave = useCallback(async () => {
    if (profile) {
      await dispatch(saveProfile(profile));
      setIsEditing(false);
      Alert.alert('Saved', 'Your profile has been saved successfully.');
    }
  }, [dispatch, profile]);

  const handlePickResume = useCallback(async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
        copyToCacheDirectory: true,
      });

      if (!result.canceled && result.assets[0]) {
        dispatch(setResume({
          uri: result.assets[0].uri,
          fileName: result.assets[0].name,
        }));
      }
    } catch (error) {
      Alert.alert('Error', 'Could not pick resume file');
    }
  }, [dispatch]);

  const handleAddSkill = useCallback(() => {
    if (newSkill.trim()) {
      dispatch(addSkill(newSkill.trim()));
      setNewSkill('');
    }
  }, [dispatch, newSkill]);

  const handleRemoveSkill = useCallback(
    (skill: string) => {
      dispatch(removeSkill(skill));
    },
    [dispatch]
  );

  if (!profile) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading profile...</Text>
      </View>
    );
  }

  const completionPercentage = calculateCompletion(profile);

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Completion banner */}
      <View style={[styles.completionBanner, isProfileComplete && styles.completionBannerComplete]}>
        <View style={styles.completionHeader}>
          <Text style={styles.completionTitle}>
            {isProfileComplete ? '✓ Profile Complete' : 'Complete Your Profile'}
          </Text>
          <Text style={styles.completionPercentage}>{completionPercentage}%</Text>
        </View>
        <View style={styles.completionBar}>
          <View style={[styles.completionProgress, { width: `${completionPercentage}%` }]} />
        </View>
        {!isProfileComplete && (
          <Text style={styles.completionHint}>
            Complete your profile for better auto-fill during applications
          </Text>
        )}
      </View>

      {/* Actions */}
      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.editButton}
          onPress={() => setIsEditing(!isEditing)}
        >
          <Text style={styles.editButtonText}>{isEditing ? 'Cancel' : 'Edit Profile'}</Text>
        </TouchableOpacity>
        {isEditing && (
          <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
            <Text style={styles.saveButtonText}>Save Changes</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Basic Info Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Basic Information</Text>

        <View style={styles.row}>
          <View style={styles.field}>
            <Text style={styles.label}>First Name *</Text>
            <TextInput
              style={[styles.input, !isEditing && styles.inputDisabled]}
              value={profile.firstName}
              onChangeText={(text) => dispatch(updateBasicInfo({ firstName: text }))}
              editable={isEditing}
              placeholder="John"
            />
          </View>
          <View style={styles.field}>
            <Text style={styles.label}>Last Name *</Text>
            <TextInput
              style={[styles.input, !isEditing && styles.inputDisabled]}
              value={profile.lastName}
              onChangeText={(text) => dispatch(updateBasicInfo({ lastName: text }))}
              editable={isEditing}
              placeholder="Doe"
            />
          </View>
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Email *</Text>
          <TextInput
            style={[styles.input, !isEditing && styles.inputDisabled]}
            value={profile.email}
            onChangeText={(text) => dispatch(updateBasicInfo({ email: text }))}
            editable={isEditing}
            keyboardType="email-address"
            autoCapitalize="none"
            placeholder="john.doe@example.com"
          />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Phone *</Text>
          <TextInput
            style={[styles.input, !isEditing && styles.inputDisabled]}
            value={profile.phone}
            onChangeText={(text) => dispatch(updateBasicInfo({ phone: text }))}
            editable={isEditing}
            keyboardType="phone-pad"
            placeholder="+1 (555) 123-4567"
          />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>LinkedIn URL</Text>
          <TextInput
            style={[styles.input, !isEditing && styles.inputDisabled]}
            value={profile.linkedInUrl || ''}
            onChangeText={(text) => dispatch(updateBasicInfo({ linkedInUrl: text }))}
            editable={isEditing}
            autoCapitalize="none"
            placeholder="https://linkedin.com/in/johndoe"
          />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Portfolio URL</Text>
          <TextInput
            style={[styles.input, !isEditing && styles.inputDisabled]}
            value={profile.portfolioUrl || ''}
            onChangeText={(text) => dispatch(updateBasicInfo({ portfolioUrl: text }))}
            editable={isEditing}
            autoCapitalize="none"
            placeholder="https://johndoe.com"
          />
        </View>
      </View>

      {/* Address Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Address</Text>

        <View style={styles.field}>
          <Text style={styles.label}>Street</Text>
          <TextInput
            style={[styles.input, !isEditing && styles.inputDisabled]}
            value={profile.address.street}
            onChangeText={(text) =>
              dispatch(updateAddress({ ...profile.address, street: text }))
            }
            editable={isEditing}
            placeholder="123 Main St"
          />
        </View>

        <View style={styles.row}>
          <View style={styles.field}>
            <Text style={styles.label}>City</Text>
            <TextInput
              style={[styles.input, !isEditing && styles.inputDisabled]}
              value={profile.address.city}
              onChangeText={(text) =>
                dispatch(updateAddress({ ...profile.address, city: text }))
              }
              editable={isEditing}
              placeholder="San Francisco"
            />
          </View>
          <View style={[styles.field, { flex: 0.5 }]}>
            <Text style={styles.label}>State</Text>
            <TextInput
              style={[styles.input, !isEditing && styles.inputDisabled]}
              value={profile.address.state}
              onChangeText={(text) =>
                dispatch(updateAddress({ ...profile.address, state: text }))
              }
              editable={isEditing}
              placeholder="CA"
            />
          </View>
        </View>

        <View style={styles.row}>
          <View style={styles.field}>
            <Text style={styles.label}>ZIP Code</Text>
            <TextInput
              style={[styles.input, !isEditing && styles.inputDisabled]}
              value={profile.address.zipCode}
              onChangeText={(text) =>
                dispatch(updateAddress({ ...profile.address, zipCode: text }))
              }
              editable={isEditing}
              keyboardType="numeric"
              placeholder="94102"
            />
          </View>
          <View style={styles.field}>
            <Text style={styles.label}>Country</Text>
            <TextInput
              style={[styles.input, !isEditing && styles.inputDisabled]}
              value={profile.address.country}
              onChangeText={(text) =>
                dispatch(updateAddress({ ...profile.address, country: text }))
              }
              editable={isEditing}
              placeholder="USA"
            />
          </View>
        </View>
      </View>

      {/* Professional Info Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Professional Information</Text>

        <View style={styles.field}>
          <Text style={styles.label}>Current Title</Text>
          <TextInput
            style={[styles.input, !isEditing && styles.inputDisabled]}
            value={profile.currentTitle}
            onChangeText={(text) => dispatch(updateBasicInfo({ currentTitle: text }))}
            editable={isEditing}
            placeholder="Software Engineer"
          />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Years of Experience</Text>
          <TextInput
            style={[styles.input, !isEditing && styles.inputDisabled]}
            value={profile.yearsOfExperience.toString()}
            onChangeText={(text) =>
              dispatch(updateBasicInfo({ yearsOfExperience: parseInt(text) || 0 }))
            }
            editable={isEditing}
            keyboardType="numeric"
            placeholder="5"
          />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Professional Summary</Text>
          <TextInput
            style={[styles.input, styles.textArea, !isEditing && styles.inputDisabled]}
            value={profile.summary}
            onChangeText={(text) => dispatch(updateBasicInfo({ summary: text }))}
            editable={isEditing}
            multiline
            numberOfLines={4}
            placeholder="Brief summary of your professional background and career goals..."
          />
        </View>
      </View>

      {/* Skills Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Skills *</Text>

        <View style={styles.skillsContainer}>
          {profile.skills.map((skill, index) => (
            <View key={index} style={styles.skillBadge}>
              <Text style={styles.skillText}>{skill}</Text>
              {isEditing && (
                <TouchableOpacity
                  onPress={() => handleRemoveSkill(skill)}
                  style={styles.removeSkillButton}
                >
                  <Text style={styles.removeSkillText}>×</Text>
                </TouchableOpacity>
              )}
            </View>
          ))}
        </View>

        {isEditing && (
          <View style={styles.addSkillContainer}>
            <TextInput
              style={[styles.input, styles.addSkillInput]}
              value={newSkill}
              onChangeText={setNewSkill}
              placeholder="Add a skill..."
              onSubmitEditing={handleAddSkill}
            />
            <TouchableOpacity style={styles.addSkillButton} onPress={handleAddSkill}>
              <Text style={styles.addSkillButtonText}>Add</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* Resume Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Resume *</Text>

        {profile.resumeUri ? (
          <View style={styles.resumeContainer}>
            <Text style={styles.resumeFileName}>📄 {profile.resumeFileName}</Text>
            {isEditing && (
              <TouchableOpacity style={styles.changeResumeButton} onPress={handlePickResume}>
                <Text style={styles.changeResumeText}>Change</Text>
              </TouchableOpacity>
            )}
          </View>
        ) : (
          <TouchableOpacity
            style={styles.uploadResumeButton}
            onPress={handlePickResume}
            disabled={!isEditing}
          >
            <Text style={styles.uploadResumeText}>
              {isEditing ? '📎 Upload Resume (PDF, DOC)' : 'No resume uploaded'}
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Preferences link */}
      <TouchableOpacity
        style={styles.preferencesLink}
        onPress={() => navigation.navigate('Preferences')}
      >
        <Text style={styles.preferencesLinkText}>⚙️ Manage Job Preferences</Text>
      </TouchableOpacity>

      <View style={styles.bottomPadding} />
    </ScrollView>
  );
}

// Calculate profile completion percentage
function calculateCompletion(profile: any): number {
  let completed = 0;
  const total = 8;

  if (profile.firstName) completed++;
  if (profile.lastName) completed++;
  if (profile.email) completed++;
  if (profile.phone) completed++;
  if (profile.skills.length > 0) completed++;
  if (profile.resumeUri) completed++;
  if (profile.currentTitle) completed++;
  if (profile.summary) completed++;

  return Math.round((completed / total) * 100);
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
  },
  loadingText: {
    fontSize: 16,
    color: '#6B7280',
  },
  completionBanner: {
    backgroundColor: '#FEF3C7',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#FCD34D',
  },
  completionBannerComplete: {
    backgroundColor: '#D1FAE5',
    borderBottomColor: '#A7F3D0',
  },
  completionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  completionTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1F2937',
  },
  completionPercentage: {
    fontSize: 15,
    fontWeight: '700',
    color: '#4F46E5',
  },
  completionBar: {
    height: 8,
    backgroundColor: '#E5E7EB',
    borderRadius: 4,
    overflow: 'hidden',
  },
  completionProgress: {
    height: '100%',
    backgroundColor: '#4F46E5',
    borderRadius: 4,
  },
  completionHint: {
    fontSize: 12,
    color: '#92400E',
    marginTop: 8,
  },
  actions: {
    flexDirection: 'row',
    padding: 16,
    gap: 12,
  },
  editButton: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  editButtonText: {
    color: '#4B5563',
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
  section: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 16,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  field: {
    flex: 1,
    marginBottom: 16,
  },
  label: {
    fontSize: 13,
    fontWeight: '500',
    color: '#4B5563',
    marginBottom: 6,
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
  inputDisabled: {
    backgroundColor: '#F3F4F6',
    color: '#6B7280',
  },
  textArea: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  skillsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  skillBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EEF2FF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  skillText: {
    color: '#4F46E5',
    fontSize: 13,
    fontWeight: '500',
  },
  removeSkillButton: {
    marginLeft: 6,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#C7D2FE',
    justifyContent: 'center',
    alignItems: 'center',
  },
  removeSkillText: {
    color: '#4F46E5',
    fontSize: 14,
    fontWeight: 'bold',
    lineHeight: 16,
  },
  addSkillContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  addSkillInput: {
    flex: 1,
  },
  addSkillButton: {
    backgroundColor: '#4F46E5',
    paddingHorizontal: 16,
    borderRadius: 8,
    justifyContent: 'center',
  },
  addSkillButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  resumeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F3F4F6',
    padding: 12,
    borderRadius: 8,
  },
  resumeFileName: {
    fontSize: 14,
    color: '#1F2937',
  },
  changeResumeButton: {
    padding: 4,
  },
  changeResumeText: {
    color: '#4F46E5',
    fontSize: 13,
    fontWeight: '500',
  },
  uploadResumeButton: {
    backgroundColor: '#F3F4F6',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#E5E7EB',
    borderStyle: 'dashed',
  },
  uploadResumeText: {
    fontSize: 14,
    color: '#6B7280',
  },
  preferencesLink: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    marginBottom: 8,
    alignItems: 'center',
  },
  preferencesLinkText: {
    color: '#4F46E5',
    fontSize: 15,
    fontWeight: '600',
  },
  bottomPadding: {
    height: 32,
  },
});
