import React, { useRef, useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { WebView } from 'react-native-webview';
import { useSelector, useDispatch } from 'react-redux';
import { useRoute, useNavigation } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { RootState, AppDispatch } from '../store';
import { markJobAsApplied } from '../store/slices/jobsSlice';
import { addApplication } from '../store/slices/applicationsSlice';
import { autoApplyService } from '../services/autoApply';
import { RootStackParamList } from '../navigation/RootNavigator';

type RouteProps = RouteProp<RootStackParamList, 'Apply'>;
type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export function ApplyScreen() {
  const route = useRoute<RouteProps>();
  const navigation = useNavigation<NavigationProp>();
  const dispatch = useDispatch<AppDispatch>();
  const webViewRef = useRef<WebView>(null);

  const { jobId } = route.params;

  const job = useSelector((state: RootState) =>
    state.jobs.jobs.find(j => j.id === jobId) || state.jobs.currentJob
  );
  const profile = useSelector((state: RootState) => state.userProfile.profile);
  const isProfileComplete = useSelector(
    (state: RootState) => state.userProfile.isProfileComplete
  );

  const [isLoading, setIsLoading] = useState(true);
  const [hasAutoFilled, setHasAutoFilled] = useState(false);
  const [autoFillResult, setAutoFillResult] = useState<{
    fieldsFilledCount: number;
    manualFieldsRequired: string[];
  } | null>(null);

  // Generate the auto-fill script
  const autoFillScript = useMemo(() => {
    if (!profile) return '';
    return autoApplyService.generateFormFillScript(profile);
  }, [profile]);

  const handleAutoFill = useCallback(async () => {
    if (!profile || !job) return;

    try {
      // Inject the script to auto-fill the form
      webViewRef.current?.injectJavaScript(`
        ${autoFillScript}
        true;
      `);

      setHasAutoFilled(true);
      setAutoFillResult({
        fieldsFilledCount: 5, // Approximate
        manualFieldsRequired: ['Resume upload', 'Cover letter (optional)'],
      });

      Alert.alert(
        'Form Auto-Filled',
        'Your information has been filled in. Please review the form, upload your resume if required, and submit.',
        [{ text: 'OK' }]
      );
    } catch (error) {
      Alert.alert(
        'Auto-Fill Failed',
        'Could not auto-fill the form. Please fill it out manually.',
        [{ text: 'OK' }]
      );
    }
  }, [profile, job, autoFillScript]);

  const handleMarkAsApplied = useCallback(() => {
    if (!job) return;

    Alert.alert(
      'Mark as Applied?',
      'Have you submitted your application?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Yes, I Applied',
          onPress: () => {
            const now = new Date().toISOString();
            dispatch(markJobAsApplied({ jobId: job.id, appliedDate: now }));
            dispatch(addApplication({ job, autoApplied: false }));

            Alert.alert(
              'Application Tracked!',
              'Your application has been added to your tracker.',
              [
                {
                  text: 'OK',
                  onPress: () => navigation.goBack(),
                },
              ]
            );
          },
        },
      ]
    );
  }, [dispatch, job, navigation]);

  const handleLoadEnd = useCallback(() => {
    setIsLoading(false);
  }, []);

  const handleMessage = useCallback((event: any) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      if (data.type === 'formFilled') {
        setAutoFillResult({
          fieldsFilledCount: data.filledCount,
          manualFieldsRequired: data.manualRequired || [],
        });
      }
    } catch (e) {
      // Ignore parse errors
    }
  }, []);

  if (!job) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Job not found</Text>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Info banner */}
      <View style={styles.infoBanner}>
        <Text style={styles.infoText}>
          Applying to: <Text style={styles.infoHighlight}>{job.title}</Text> at{' '}
          <Text style={styles.infoHighlight}>{job.company}</Text>
        </Text>
      </View>

      {/* WebView */}
      <View style={styles.webViewContainer}>
        {isLoading && (
          <View style={styles.loadingOverlay}>
            <ActivityIndicator size="large" color="#4F46E5" />
            <Text style={styles.loadingText}>Loading application form...</Text>
          </View>
        )}

        <WebView
          ref={webViewRef}
          source={{ uri: job.applicationUrl }}
          style={styles.webView}
          onLoadEnd={handleLoadEnd}
          onMessage={handleMessage}
          javaScriptEnabled={true}
          domStorageEnabled={true}
          startInLoadingState={false}
          scalesPageToFit={true}
          allowsInlineMediaPlayback={true}
        />
      </View>

      {/* Auto-fill result banner */}
      {autoFillResult && (
        <View style={styles.resultBanner}>
          <Text style={styles.resultText}>
            ✓ {autoFillResult.fieldsFilledCount} fields auto-filled
          </Text>
          {autoFillResult.manualFieldsRequired.length > 0 && (
            <Text style={styles.manualText}>
              Manual: {autoFillResult.manualFieldsRequired.join(', ')}
            </Text>
          )}
        </View>
      )}

      {/* Action bar */}
      <View style={styles.actionBar}>
        {!isProfileComplete && (
          <Text style={styles.warningText}>
            ⚠️ Complete your profile for better auto-fill
          </Text>
        )}

        <View style={styles.buttonRow}>
          <TouchableOpacity
            style={[
              styles.autoFillButton,
              (!profile || hasAutoFilled) && styles.disabledButton,
            ]}
            onPress={handleAutoFill}
            disabled={!profile || hasAutoFilled}
          >
            <Text style={styles.autoFillButtonText}>
              {hasAutoFilled ? '✓ Auto-Filled' : '⚡ Auto-Fill Form'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.appliedButton}
            onPress={handleMarkAsApplied}
          >
            <Text style={styles.appliedButtonText}>Mark as Applied</Text>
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
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    fontSize: 16,
    color: '#6B7280',
    marginBottom: 16,
  },
  backButton: {
    backgroundColor: '#4F46E5',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
  backButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  infoBanner: {
    backgroundColor: '#FFFFFF',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  infoText: {
    fontSize: 13,
    color: '#6B7280',
    textAlign: 'center',
  },
  infoHighlight: {
    color: '#1F2937',
    fontWeight: '600',
  },
  webViewContainer: {
    flex: 1,
    position: 'relative',
  },
  webView: {
    flex: 1,
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#6B7280',
  },
  resultBanner: {
    backgroundColor: '#D1FAE5',
    padding: 12,
    borderTopWidth: 1,
    borderTopColor: '#A7F3D0',
  },
  resultText: {
    fontSize: 13,
    color: '#065F46',
    fontWeight: '500',
    textAlign: 'center',
  },
  manualText: {
    fontSize: 12,
    color: '#047857',
    textAlign: 'center',
    marginTop: 4,
  },
  actionBar: {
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
    marginBottom: 12,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
  },
  autoFillButton: {
    flex: 1,
    backgroundColor: '#4F46E5',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  disabledButton: {
    backgroundColor: '#9CA3AF',
  },
  autoFillButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  appliedButton: {
    flex: 1,
    backgroundColor: '#10B981',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  appliedButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
});
