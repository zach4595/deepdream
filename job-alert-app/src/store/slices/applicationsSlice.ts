import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import * as SecureStore from 'expo-secure-store';
import { JobApplication, ApplicationStatus, ApplicationResponse, Job } from '../../types';

interface ApplicationsState {
  applications: JobApplication[];
  todayAutoApplyCount: number;
  isLoading: boolean;
  error: string | null;
}

const initialState: ApplicationsState = {
  applications: [],
  todayAutoApplyCount: 0,
  isLoading: false,
  error: null,
};

// Load applications from storage
export const loadApplications = createAsyncThunk(
  'applications/load',
  async () => {
    const data = await SecureStore.getItemAsync('applications');
    if (data) {
      return JSON.parse(data) as JobApplication[];
    }
    return [];
  }
);

// Save applications to storage
export const saveApplications = createAsyncThunk(
  'applications/save',
  async (applications: JobApplication[]) => {
    await SecureStore.setItemAsync('applications', JSON.stringify(applications));
    return applications;
  }
);

const applicationsSlice = createSlice({
  name: 'applications',
  initialState,
  reducers: {
    addApplication: (
      state,
      action: PayloadAction<{ job: Job; autoApplied: boolean }>
    ) => {
      const { job, autoApplied } = action.payload;
      const newApplication: JobApplication = {
        id: Date.now().toString(),
        jobId: job.id,
        job,
        status: 'applied',
        appliedDate: new Date().toISOString(),
        autoApplied,
        responses: [],
      };
      state.applications.unshift(newApplication);

      if (autoApplied) {
        state.todayAutoApplyCount += 1;
      }
    },

    updateApplicationStatus: (
      state,
      action: PayloadAction<{ applicationId: string; status: ApplicationStatus }>
    ) => {
      const { applicationId, status } = action.payload;
      const application = state.applications.find(a => a.id === applicationId);
      if (application) {
        application.status = status;
      }
    },

    addApplicationNote: (
      state,
      action: PayloadAction<{ applicationId: string; notes: string }>
    ) => {
      const { applicationId, notes } = action.payload;
      const application = state.applications.find(a => a.id === applicationId);
      if (application) {
        application.notes = notes;
      }
    },

    setFollowUpDate: (
      state,
      action: PayloadAction<{ applicationId: string; date: string }>
    ) => {
      const { applicationId, date } = action.payload;
      const application = state.applications.find(a => a.id === applicationId);
      if (application) {
        application.followUpDate = date;
      }
    },

    addResponse: (
      state,
      action: PayloadAction<{ applicationId: string; response: ApplicationResponse }>
    ) => {
      const { applicationId, response } = action.payload;
      const application = state.applications.find(a => a.id === applicationId);
      if (application) {
        application.responses.push(response);
      }
    },

    removeApplication: (state, action: PayloadAction<string>) => {
      state.applications = state.applications.filter(a => a.id !== action.payload);
    },

    resetDailyAutoApplyCount: (state) => {
      state.todayAutoApplyCount = 0;
    },

    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadApplications.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loadApplications.fulfilled, (state, action) => {
        state.isLoading = false;
        state.applications = action.payload;

        // Calculate today's auto-apply count
        const today = new Date().toDateString();
        state.todayAutoApplyCount = action.payload.filter(
          a => a.autoApplied && new Date(a.appliedDate).toDateString() === today
        ).length;
      })
      .addCase(loadApplications.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Failed to load applications';
      })
      .addCase(saveApplications.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(saveApplications.fulfilled, (state, action) => {
        state.isLoading = false;
        state.applications = action.payload;
      })
      .addCase(saveApplications.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Failed to save applications';
      });
  },
});

export const {
  addApplication,
  updateApplicationStatus,
  addApplicationNote,
  setFollowUpDate,
  addResponse,
  removeApplication,
  resetDailyAutoApplyCount,
  clearError,
} = applicationsSlice.actions;

export default applicationsSlice.reducer;
