import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { Job } from '../../types';
import { jobSearchService } from '../../services/jobSearch';
import { RootState } from '../index';

interface JobsState {
  jobs: Job[];
  savedJobs: Job[];
  currentJob: Job | null;
  isLoading: boolean;
  isRefreshing: boolean;
  error: string | null;
  page: number;
  hasMore: boolean;
  lastSearchQuery: string;
}

const initialState: JobsState = {
  jobs: [],
  savedJobs: [],
  currentJob: null,
  isLoading: false,
  isRefreshing: false,
  error: null,
  page: 1,
  hasMore: true,
  lastSearchQuery: '',
};

// Search for jobs based on preferences
export const searchJobs = createAsyncThunk(
  'jobs/search',
  async (_, { getState }) => {
    const state = getState() as RootState;
    const preferences = state.jobPreferences.preferences;
    const jobs = await jobSearchService.searchJobs(preferences);
    return jobs;
  }
);

// Load more jobs (pagination)
export const loadMoreJobs = createAsyncThunk(
  'jobs/loadMore',
  async (_, { getState }) => {
    const state = getState() as RootState;
    const { page } = state.jobs;
    const preferences = state.jobPreferences.preferences;
    const jobs = await jobSearchService.searchJobs(preferences, page + 1);
    return jobs;
  }
);

// Refresh jobs
export const refreshJobs = createAsyncThunk(
  'jobs/refresh',
  async (_, { getState }) => {
    const state = getState() as RootState;
    const preferences = state.jobPreferences.preferences;
    const jobs = await jobSearchService.searchJobs(preferences, 1);
    return jobs;
  }
);

// Get job details
export const getJobDetails = createAsyncThunk(
  'jobs/getDetails',
  async (jobId: string) => {
    const job = await jobSearchService.getJobDetails(jobId);
    return job;
  }
);

const jobsSlice = createSlice({
  name: 'jobs',
  initialState,
  reducers: {
    setCurrentJob: (state, action: PayloadAction<Job | null>) => {
      state.currentJob = action.payload;
    },
    toggleSaveJob: (state, action: PayloadAction<string>) => {
      const jobId = action.payload;
      const job = state.jobs.find(j => j.id === jobId);

      if (job) {
        job.saved = !job.saved;
        if (job.saved) {
          state.savedJobs.push({ ...job });
        } else {
          state.savedJobs = state.savedJobs.filter(j => j.id !== jobId);
        }
      }

      // Also update saved jobs list
      const savedIndex = state.savedJobs.findIndex(j => j.id === jobId);
      if (savedIndex !== -1) {
        state.savedJobs[savedIndex].saved = state.jobs.find(j => j.id === jobId)?.saved ?? false;
        if (!state.savedJobs[savedIndex].saved) {
          state.savedJobs.splice(savedIndex, 1);
        }
      }
    },
    markJobAsApplied: (state, action: PayloadAction<{ jobId: string; appliedDate: string }>) => {
      const { jobId, appliedDate } = action.payload;
      const job = state.jobs.find(j => j.id === jobId);
      if (job) {
        job.applied = true;
        job.appliedDate = appliedDate;
      }

      if (state.currentJob?.id === jobId) {
        state.currentJob.applied = true;
        state.currentJob.appliedDate = appliedDate;
      }

      const savedJob = state.savedJobs.find(j => j.id === jobId);
      if (savedJob) {
        savedJob.applied = true;
        savedJob.appliedDate = appliedDate;
      }
    },
    clearJobs: (state) => {
      state.jobs = [];
      state.page = 1;
      state.hasMore = true;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Search jobs
      .addCase(searchJobs.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(searchJobs.fulfilled, (state, action) => {
        state.isLoading = false;
        state.jobs = action.payload;
        state.page = 1;
        state.hasMore = action.payload.length >= 20;
      })
      .addCase(searchJobs.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Failed to search jobs';
      })
      // Load more
      .addCase(loadMoreJobs.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loadMoreJobs.fulfilled, (state, action) => {
        state.isLoading = false;
        state.jobs = [...state.jobs, ...action.payload];
        state.page += 1;
        state.hasMore = action.payload.length >= 20;
      })
      .addCase(loadMoreJobs.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Failed to load more jobs';
      })
      // Refresh
      .addCase(refreshJobs.pending, (state) => {
        state.isRefreshing = true;
        state.error = null;
      })
      .addCase(refreshJobs.fulfilled, (state, action) => {
        state.isRefreshing = false;
        state.jobs = action.payload;
        state.page = 1;
        state.hasMore = action.payload.length >= 20;
      })
      .addCase(refreshJobs.rejected, (state, action) => {
        state.isRefreshing = false;
        state.error = action.error.message || 'Failed to refresh jobs';
      })
      // Get details
      .addCase(getJobDetails.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getJobDetails.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentJob = action.payload;
      })
      .addCase(getJobDetails.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Failed to get job details';
      });
  },
});

export const {
  setCurrentJob,
  toggleSaveJob,
  markJobAsApplied,
  clearJobs,
  clearError,
} = jobsSlice.actions;

export default jobsSlice.reducer;
