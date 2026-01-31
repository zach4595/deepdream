# Job Alert & Auto-Apply App

A React Native mobile application that helps you find jobs matching your preferences and automatically applies to them with a single tap.

## Features

### 🔍 Smart Job Search
- Search jobs based on keywords, titles, and locations
- Filter by job type (full-time, part-time, contract, etc.)
- Filter by experience level
- Set salary range preferences
- Remote/hybrid work filters
- Match score calculation to rank jobs by relevance

### 🔔 Job Alerts
- Get notified when new jobs match your preferences
- Configurable alert frequency (instant, daily, weekly)
- Badge notifications for unread alerts
- One-tap navigation to job details

### ⚡ Auto-Apply Feature
- Automatically fill out job application forms
- Profile-based form field detection and mapping
- Supports common form fields (name, email, phone, LinkedIn, etc.)
- Resume attachment support
- Cover letter generation
- Daily application limits to prevent over-applying

### 📋 Application Tracking
- Track all your job applications in one place
- Update application status (applied, phone screen, interview, offer, etc.)
- Add notes to applications
- Set follow-up reminders
- View auto-apply statistics

### 👤 User Profile
- Complete profile for better auto-fill accuracy
- Store personal information securely
- Upload resume (PDF, DOC, DOCX)
- Add skills, education, and work experience
- Profile completion indicator

## Tech Stack

- **Framework**: React Native with Expo
- **State Management**: Redux Toolkit
- **Navigation**: React Navigation 6
- **Storage**: Expo SecureStore (encrypted)
- **Notifications**: Expo Notifications
- **WebView**: react-native-webview (for auto-apply)

## Project Structure

```
job-alert-app/
├── App.tsx                 # Main app component
├── index.js               # Entry point
├── package.json           # Dependencies
└── src/
    ├── navigation/
    │   └── RootNavigator.tsx
    ├── screens/
    │   ├── JobsScreen.tsx
    │   ├── JobDetailScreen.tsx
    │   ├── AlertsScreen.tsx
    │   ├── ApplicationsScreen.tsx
    │   ├── ProfileScreen.tsx
    │   ├── PreferencesScreen.tsx
    │   └── ApplyScreen.tsx
    ├── services/
    │   ├── jobSearch.ts    # Job search API integration
    │   ├── notifications.ts # Push notifications
    │   └── autoApply.ts    # Auto-fill functionality
    ├── store/
    │   ├── index.ts
    │   └── slices/
    │       ├── userProfileSlice.ts
    │       ├── jobPreferencesSlice.ts
    │       ├── jobsSlice.ts
    │       ├── applicationsSlice.ts
    │       └── alertsSlice.ts
    └── types/
        └── index.ts        # TypeScript interfaces
```

## Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn
- Expo CLI
- iOS Simulator (Mac) or Android Emulator

### Installation

```bash
# Navigate to the app directory
cd job-alert-app

# Install dependencies
npm install

# Start the development server
npm start

# Run on iOS
npm run ios

# Run on Android
npm run android
```

### Configuration

1. **Job API**: Update `src/services/jobSearch.ts` with your job search API credentials
2. **Push Notifications**: Configure Expo push notifications in your Expo account
3. **Environment Variables**: Create a `.env` file for API keys

## How Auto-Apply Works

1. **Profile Setup**: User fills out their profile with personal information, resume, and skills
2. **Preferences Configuration**: User sets job preferences (keywords, location, salary, etc.)
3. **Job Matching**: App fetches and ranks jobs based on match score
4. **Auto-Fill**: When applying, the app:
   - Opens the job application URL in a WebView
   - Injects JavaScript to detect form fields
   - Automatically fills fields with profile data
   - User reviews and submits the application
5. **Tracking**: Application is automatically added to the tracker

## Screens Overview

| Screen | Description |
|--------|-------------|
| Jobs | Browse and search for jobs, view match scores |
| Job Detail | View full job details, apply with auto-fill |
| Alerts | View new job matches, manage notifications |
| Applications | Track application status and progress |
| Profile | Manage personal info for auto-fill |
| Preferences | Configure job search and auto-apply settings |

## Security Considerations

- All sensitive user data is stored using Expo SecureStore (encrypted)
- Resume files are stored locally on device
- No passwords or API keys are stored in the app
- Form auto-fill only works with user-initiated actions

## Future Enhancements

- [ ] LinkedIn Easy Apply integration
- [ ] Indeed/Glassdoor API integration
- [ ] AI-powered resume optimization
- [ ] Interview scheduling integration
- [ ] Salary negotiation tips
- [ ] Company research and reviews
- [ ] Networking features

## License

MIT License
