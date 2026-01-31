import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import * as SecureStore from 'expo-secure-store';
import {
  JobPreferences,
  JobType,
  ExperienceLevel,
  CompanySize,
  AlertFrequency,
} from '../../types';

interface JobPreferencesState {
  preferences: JobPreferences;
  isLoading: boolean;
  error: string | null;
}

const defaultPreferences: JobPreferences = {
  keywords: [],
  excludeKeywords: [],
  jobTitles: [],
  locations: [],
  remoteOnly: false,
  hybridOk: true,
  salaryMin: undefined,
  salaryMax: undefined,
  jobTypes: ['full-time'],
  experienceLevels: ['mid'],
  industries: [],
  companySizes: [],
  alertFrequency: 'daily',
  autoApplyEnabled: false,
  autoApplyDailyLimit: 10,
};

const initialState: JobPreferencesState = {
  preferences: defaultPreferences,
  isLoading: false,
  error: null,
};

// Async thunks for persistence
export const loadPreferences = createAsyncThunk(
  'jobPreferences/load',
  async () => {
    const data = await SecureStore.getItemAsync('jobPreferences');
    if (data) {
      return JSON.parse(data) as JobPreferences;
    }
    return defaultPreferences;
  }
);

export const savePreferences = createAsyncThunk(
  'jobPreferences/save',
  async (preferences: JobPreferences) => {
    await SecureStore.setItemAsync('jobPreferences', JSON.stringify(preferences));
    return preferences;
  }
);

const jobPreferencesSlice = createSlice({
  name: 'jobPreferences',
  initialState,
  reducers: {
    // Keywords
    addKeyword: (state, action: PayloadAction<string>) => {
      if (!state.preferences.keywords.includes(action.payload)) {
        state.preferences.keywords.push(action.payload);
      }
    },
    removeKeyword: (state, action: PayloadAction<string>) => {
      state.preferences.keywords = state.preferences.keywords.filter(k => k !== action.payload);
    },

    // Exclude keywords
    addExcludeKeyword: (state, action: PayloadAction<string>) => {
      if (!state.preferences.excludeKeywords.includes(action.payload)) {
        state.preferences.excludeKeywords.push(action.payload);
      }
    },
    removeExcludeKeyword: (state, action: PayloadAction<string>) => {
      state.preferences.excludeKeywords = state.preferences.excludeKeywords.filter(
        k => k !== action.payload
      );
    },

    // Job titles
    addJobTitle: (state, action: PayloadAction<string>) => {
      if (!state.preferences.jobTitles.includes(action.payload)) {
        state.preferences.jobTitles.push(action.payload);
      }
    },
    removeJobTitle: (state, action: PayloadAction<string>) => {
      state.preferences.jobTitles = state.preferences.jobTitles.filter(t => t !== action.payload);
    },

    // Locations
    addLocation: (state, action: PayloadAction<string>) => {
      if (!state.preferences.locations.includes(action.payload)) {
        state.preferences.locations.push(action.payload);
      }
    },
    removeLocation: (state, action: PayloadAction<string>) => {
      state.preferences.locations = state.preferences.locations.filter(l => l !== action.payload);
    },

    // Remote/hybrid settings
    setRemoteOnly: (state, action: PayloadAction<boolean>) => {
      state.preferences.remoteOnly = action.payload;
    },
    setHybridOk: (state, action: PayloadAction<boolean>) => {
      state.preferences.hybridOk = action.payload;
    },

    // Salary range
    setSalaryRange: (state, action: PayloadAction<{ min?: number; max?: number }>) => {
      state.preferences.salaryMin = action.payload.min;
      state.preferences.salaryMax = action.payload.max;
    },

    // Job types
    toggleJobType: (state, action: PayloadAction<JobType>) => {
      const index = state.preferences.jobTypes.indexOf(action.payload);
      if (index === -1) {
        state.preferences.jobTypes.push(action.payload);
      } else {
        state.preferences.jobTypes.splice(index, 1);
      }
    },

    // Experience levels
    toggleExperienceLevel: (state, action: PayloadAction<ExperienceLevel>) => {
      const index = state.preferences.experienceLevels.indexOf(action.payload);
      if (index === -1) {
        state.preferences.experienceLevels.push(action.payload);
      } else {
        state.preferences.experienceLevels.splice(index, 1);
      }
    },

    // Industries
    addIndustry: (state, action: PayloadAction<string>) => {
      if (!state.preferences.industries.includes(action.payload)) {
        state.preferences.industries.push(action.payload);
      }
    },
    removeIndustry: (state, action: PayloadAction<string>) => {
      state.preferences.industries = state.preferences.industries.filter(
        i => i !== action.payload
      );
    },

    // Company sizes
    toggleCompanySize: (state, action: PayloadAction<CompanySize>) => {
      const index = state.preferences.companySizes.indexOf(action.payload);
      if (index === -1) {
        state.preferences.companySizes.push(action.payload);
      } else {
        state.preferences.companySizes.splice(index, 1);
      }
    },

    // Alert frequency
    setAlertFrequency: (state, action: PayloadAction<AlertFrequency>) => {
      state.preferences.alertFrequency = action.payload;
    },

    // Auto-apply settings
    setAutoApplyEnabled: (state, action: PayloadAction<boolean>) => {
      state.preferences.autoApplyEnabled = action.payload;
    },
    setAutoApplyDailyLimit: (state, action: PayloadAction<number>) => {
      state.preferences.autoApplyDailyLimit = Math.max(1, Math.min(50, action.payload));
    },

    // Reset to defaults
    resetPreferences: (state) => {
      state.preferences = defaultPreferences;
    },

    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadPreferences.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loadPreferences.fulfilled, (state, action) => {
        state.isLoading = false;
        state.preferences = action.payload;
      })
      .addCase(loadPreferences.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Failed to load preferences';
      })
      .addCase(savePreferences.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(savePreferences.fulfilled, (state, action) => {
        state.isLoading = false;
        state.preferences = action.payload;
      })
      .addCase(savePreferences.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Failed to save preferences';
      });
  },
});

export const {
  addKeyword,
  removeKeyword,
  addExcludeKeyword,
  removeExcludeKeyword,
  addJobTitle,
  removeJobTitle,
  addLocation,
  removeLocation,
  setRemoteOnly,
  setHybridOk,
  setSalaryRange,
  toggleJobType,
  toggleExperienceLevel,
  addIndustry,
  removeIndustry,
  toggleCompanySize,
  setAlertFrequency,
  setAutoApplyEnabled,
  setAutoApplyDailyLimit,
  resetPreferences,
  clearError,
} = jobPreferencesSlice.actions;

export default jobPreferencesSlice.reducer;
