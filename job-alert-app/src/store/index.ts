import { configureStore } from '@reduxjs/toolkit';
import userProfileReducer from './slices/userProfileSlice';
import jobPreferencesReducer from './slices/jobPreferencesSlice';
import jobsReducer from './slices/jobsSlice';
import applicationsReducer from './slices/applicationsSlice';
import alertsReducer from './slices/alertsSlice';

export const store = configureStore({
  reducer: {
    userProfile: userProfileReducer,
    jobPreferences: jobPreferencesReducer,
    jobs: jobsReducer,
    applications: applicationsReducer,
    alerts: alertsReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
