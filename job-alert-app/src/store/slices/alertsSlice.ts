import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import * as SecureStore from 'expo-secure-store';
import { JobAlert, Job } from '../../types';

interface AlertsState {
  alerts: JobAlert[];
  unreadCount: number;
  isLoading: boolean;
  error: string | null;
}

const initialState: AlertsState = {
  alerts: [],
  unreadCount: 0,
  isLoading: false,
  error: null,
};

// Load alerts from storage
export const loadAlerts = createAsyncThunk('alerts/load', async () => {
  const data = await SecureStore.getItemAsync('jobAlerts');
  if (data) {
    return JSON.parse(data) as JobAlert[];
  }
  return [];
});

// Save alerts to storage
export const saveAlerts = createAsyncThunk(
  'alerts/save',
  async (alerts: JobAlert[]) => {
    await SecureStore.setItemAsync('jobAlerts', JSON.stringify(alerts));
    return alerts;
  }
);

const alertsSlice = createSlice({
  name: 'alerts',
  initialState,
  reducers: {
    addAlert: (state, action: PayloadAction<Job>) => {
      const newAlert: JobAlert = {
        id: Date.now().toString(),
        job: action.payload,
        createdAt: new Date().toISOString(),
        read: false,
        dismissed: false,
      };
      state.alerts.unshift(newAlert);
      state.unreadCount += 1;
    },

    addMultipleAlerts: (state, action: PayloadAction<Job[]>) => {
      const newAlerts: JobAlert[] = action.payload.map((job, index) => ({
        id: (Date.now() + index).toString(),
        job,
        createdAt: new Date().toISOString(),
        read: false,
        dismissed: false,
      }));
      state.alerts = [...newAlerts, ...state.alerts];
      state.unreadCount += newAlerts.length;
    },

    markAlertAsRead: (state, action: PayloadAction<string>) => {
      const alert = state.alerts.find(a => a.id === action.payload);
      if (alert && !alert.read) {
        alert.read = true;
        state.unreadCount = Math.max(0, state.unreadCount - 1);
      }
    },

    markAllAlertsAsRead: (state) => {
      state.alerts.forEach(alert => {
        alert.read = true;
      });
      state.unreadCount = 0;
    },

    dismissAlert: (state, action: PayloadAction<string>) => {
      const alert = state.alerts.find(a => a.id === action.payload);
      if (alert) {
        alert.dismissed = true;
        if (!alert.read) {
          state.unreadCount = Math.max(0, state.unreadCount - 1);
        }
      }
    },

    removeAlert: (state, action: PayloadAction<string>) => {
      const alert = state.alerts.find(a => a.id === action.payload);
      if (alert && !alert.read) {
        state.unreadCount = Math.max(0, state.unreadCount - 1);
      }
      state.alerts = state.alerts.filter(a => a.id !== action.payload);
    },

    clearDismissedAlerts: (state) => {
      state.alerts = state.alerts.filter(a => !a.dismissed);
    },

    clearAllAlerts: (state) => {
      state.alerts = [];
      state.unreadCount = 0;
    },

    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadAlerts.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loadAlerts.fulfilled, (state, action) => {
        state.isLoading = false;
        state.alerts = action.payload;
        state.unreadCount = action.payload.filter(a => !a.read && !a.dismissed).length;
      })
      .addCase(loadAlerts.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Failed to load alerts';
      })
      .addCase(saveAlerts.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(saveAlerts.fulfilled, (state, action) => {
        state.isLoading = false;
        state.alerts = action.payload;
      })
      .addCase(saveAlerts.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Failed to save alerts';
      });
  },
});

export const {
  addAlert,
  addMultipleAlerts,
  markAlertAsRead,
  markAllAlertsAsRead,
  dismissAlert,
  removeAlert,
  clearDismissedAlerts,
  clearAllAlerts,
  clearError,
} = alertsSlice.actions;

export default alertsSlice.reducer;
