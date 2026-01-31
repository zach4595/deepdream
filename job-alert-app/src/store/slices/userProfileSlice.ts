import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import * as SecureStore from 'expo-secure-store';
import { UserProfile, Education, WorkExperience } from '../../types';

interface UserProfileState {
  profile: UserProfile | null;
  isLoading: boolean;
  error: string | null;
  isProfileComplete: boolean;
}

const initialState: UserProfileState = {
  profile: null,
  isLoading: false,
  error: null,
  isProfileComplete: false,
};

// Calculate profile completeness
const checkProfileComplete = (profile: UserProfile | null): boolean => {
  if (!profile) return false;
  return !!(
    profile.firstName &&
    profile.lastName &&
    profile.email &&
    profile.phone &&
    profile.resumeUri &&
    profile.skills.length > 0
  );
};

// Async thunks for persistence
export const loadProfile = createAsyncThunk(
  'userProfile/load',
  async () => {
    const profileData = await SecureStore.getItemAsync('userProfile');
    if (profileData) {
      return JSON.parse(profileData) as UserProfile;
    }
    return null;
  }
);

export const saveProfile = createAsyncThunk(
  'userProfile/save',
  async (profile: UserProfile) => {
    await SecureStore.setItemAsync('userProfile', JSON.stringify(profile));
    return profile;
  }
);

const userProfileSlice = createSlice({
  name: 'userProfile',
  initialState,
  reducers: {
    updateBasicInfo: (state, action: PayloadAction<Partial<UserProfile>>) => {
      if (state.profile) {
        state.profile = { ...state.profile, ...action.payload };
        state.isProfileComplete = checkProfileComplete(state.profile);
      }
    },
    updateAddress: (state, action: PayloadAction<UserProfile['address']>) => {
      if (state.profile) {
        state.profile.address = action.payload;
      }
    },
    addSkill: (state, action: PayloadAction<string>) => {
      if (state.profile && !state.profile.skills.includes(action.payload)) {
        state.profile.skills.push(action.payload);
        state.isProfileComplete = checkProfileComplete(state.profile);
      }
    },
    removeSkill: (state, action: PayloadAction<string>) => {
      if (state.profile) {
        state.profile.skills = state.profile.skills.filter(s => s !== action.payload);
        state.isProfileComplete = checkProfileComplete(state.profile);
      }
    },
    addEducation: (state, action: PayloadAction<Education>) => {
      if (state.profile) {
        state.profile.education.push(action.payload);
      }
    },
    updateEducation: (state, action: PayloadAction<Education>) => {
      if (state.profile) {
        const index = state.profile.education.findIndex(e => e.id === action.payload.id);
        if (index !== -1) {
          state.profile.education[index] = action.payload;
        }
      }
    },
    removeEducation: (state, action: PayloadAction<string>) => {
      if (state.profile) {
        state.profile.education = state.profile.education.filter(e => e.id !== action.payload);
      }
    },
    addWorkExperience: (state, action: PayloadAction<WorkExperience>) => {
      if (state.profile) {
        state.profile.workExperience.push(action.payload);
      }
    },
    updateWorkExperience: (state, action: PayloadAction<WorkExperience>) => {
      if (state.profile) {
        const index = state.profile.workExperience.findIndex(e => e.id === action.payload.id);
        if (index !== -1) {
          state.profile.workExperience[index] = action.payload;
        }
      }
    },
    removeWorkExperience: (state, action: PayloadAction<string>) => {
      if (state.profile) {
        state.profile.workExperience = state.profile.workExperience.filter(
          e => e.id !== action.payload
        );
      }
    },
    setResume: (state, action: PayloadAction<{ uri: string; fileName: string }>) => {
      if (state.profile) {
        state.profile.resumeUri = action.payload.uri;
        state.profile.resumeFileName = action.payload.fileName;
        state.isProfileComplete = checkProfileComplete(state.profile);
      }
    },
    createEmptyProfile: (state) => {
      state.profile = {
        id: Date.now().toString(),
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        address: {
          street: '',
          city: '',
          state: '',
          zipCode: '',
          country: 'USA',
        },
        currentTitle: '',
        yearsOfExperience: 0,
        skills: [],
        education: [],
        workExperience: [],
        summary: '',
      };
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadProfile.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loadProfile.fulfilled, (state, action) => {
        state.isLoading = false;
        state.profile = action.payload;
        state.isProfileComplete = checkProfileComplete(action.payload);
      })
      .addCase(loadProfile.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Failed to load profile';
      })
      .addCase(saveProfile.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(saveProfile.fulfilled, (state, action) => {
        state.isLoading = false;
        state.profile = action.payload;
        state.isProfileComplete = checkProfileComplete(action.payload);
      })
      .addCase(saveProfile.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Failed to save profile';
      });
  },
});

export const {
  updateBasicInfo,
  updateAddress,
  addSkill,
  removeSkill,
  addEducation,
  updateEducation,
  removeEducation,
  addWorkExperience,
  updateWorkExperience,
  removeWorkExperience,
  setResume,
  createEmptyProfile,
  clearError,
} = userProfileSlice.actions;

export default userProfileSlice.reducer;
