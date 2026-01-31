// User profile for auto-fill functionality
export interface UserProfile {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
  };
  linkedInUrl?: string;
  portfolioUrl?: string;
  resumeUri?: string;
  resumeFileName?: string;

  // Professional info
  currentTitle: string;
  yearsOfExperience: number;
  skills: string[];
  education: Education[];
  workExperience: WorkExperience[];

  // For cover letter generation
  summary: string;
}

export interface Education {
  id: string;
  institution: string;
  degree: string;
  field: string;
  graduationYear: number;
  gpa?: string;
}

export interface WorkExperience {
  id: string;
  company: string;
  title: string;
  location: string;
  startDate: string;
  endDate?: string;
  current: boolean;
  description: string;
  achievements: string[];
}

// Job alert preferences
export interface JobPreferences {
  keywords: string[];
  excludeKeywords: string[];
  jobTitles: string[];
  locations: string[];
  remoteOnly: boolean;
  hybridOk: boolean;
  salaryMin?: number;
  salaryMax?: number;
  jobTypes: JobType[];
  experienceLevels: ExperienceLevel[];
  industries: string[];
  companySizes: CompanySize[];
  alertFrequency: AlertFrequency;
  autoApplyEnabled: boolean;
  autoApplyDailyLimit: number;
}

export type JobType = 'full-time' | 'part-time' | 'contract' | 'internship' | 'temporary';
export type ExperienceLevel = 'entry' | 'mid' | 'senior' | 'lead' | 'executive';
export type CompanySize = 'startup' | 'small' | 'medium' | 'large' | 'enterprise';
export type AlertFrequency = 'instant' | 'daily' | 'weekly';

// Job listing
export interface Job {
  id: string;
  title: string;
  company: string;
  companyLogo?: string;
  location: string;
  remote: boolean;
  hybrid: boolean;
  salary?: {
    min: number;
    max: number;
    currency: string;
    period: 'hourly' | 'yearly';
  };
  jobType: JobType;
  experienceLevel: ExperienceLevel;
  description: string;
  requirements: string[];
  benefits: string[];
  skills: string[];
  postedDate: string;
  applicationDeadline?: string;
  applicationUrl: string;
  source: JobSource;
  matchScore?: number;
  applied: boolean;
  appliedDate?: string;
  saved: boolean;
}

export type JobSource = 'linkedin' | 'indeed' | 'glassdoor' | 'company' | 'other';

// Application tracking
export interface JobApplication {
  id: string;
  jobId: string;
  job: Job;
  status: ApplicationStatus;
  appliedDate: string;
  autoApplied: boolean;
  notes?: string;
  followUpDate?: string;
  responses: ApplicationResponse[];
}

export type ApplicationStatus =
  | 'applied'
  | 'viewed'
  | 'phone_screen'
  | 'interview'
  | 'offer'
  | 'rejected'
  | 'withdrawn';

export interface ApplicationResponse {
  id: string;
  date: string;
  type: 'email' | 'call' | 'meeting';
  notes: string;
}

// Auto-apply form field mapping
export interface FormFieldMapping {
  fieldName: string;
  fieldType: 'text' | 'email' | 'phone' | 'textarea' | 'select' | 'file' | 'checkbox';
  profileKey: keyof UserProfile | string;
  selector?: string;
  required: boolean;
}

// Common form fields for auto-fill
export const COMMON_FORM_FIELDS: FormFieldMapping[] = [
  { fieldName: 'first_name', fieldType: 'text', profileKey: 'firstName', required: true },
  { fieldName: 'last_name', fieldType: 'text', profileKey: 'lastName', required: true },
  { fieldName: 'email', fieldType: 'email', profileKey: 'email', required: true },
  { fieldName: 'phone', fieldType: 'phone', profileKey: 'phone', required: true },
  { fieldName: 'linkedin', fieldType: 'text', profileKey: 'linkedInUrl', required: false },
  { fieldName: 'portfolio', fieldType: 'text', profileKey: 'portfolioUrl', required: false },
  { fieldName: 'city', fieldType: 'text', profileKey: 'address.city', required: false },
  { fieldName: 'state', fieldType: 'text', profileKey: 'address.state', required: false },
  { fieldName: 'resume', fieldType: 'file', profileKey: 'resumeUri', required: true },
];

// Alert/Notification
export interface JobAlert {
  id: string;
  job: Job;
  createdAt: string;
  read: boolean;
  dismissed: boolean;
}
