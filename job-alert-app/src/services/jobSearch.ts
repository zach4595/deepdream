import axios from 'axios';
import { Job, JobPreferences, JobSource } from '../types';

// API configuration - replace with your actual job API endpoints
const API_CONFIG = {
  baseUrl: process.env.JOB_API_URL || 'https://api.jobsearch.example.com',
  apiKey: process.env.JOB_API_KEY || '',
};

// Job board API integrations
const JOB_BOARD_APIS = {
  indeed: 'https://api.indeed.com/v2',
  linkedin: 'https://api.linkedin.com/v2',
  glassdoor: 'https://api.glassdoor.com/v1',
};

class JobSearchService {
  private apiClient = axios.create({
    baseURL: API_CONFIG.baseUrl,
    timeout: 30000,
    headers: {
      'Content-Type': 'application/json',
      'X-API-Key': API_CONFIG.apiKey,
    },
  });

  // Search for jobs based on user preferences
  async searchJobs(preferences: JobPreferences, page: number = 1): Promise<Job[]> {
    try {
      const params = this.buildSearchParams(preferences, page);
      const response = await this.apiClient.get('/jobs/search', { params });
      return this.normalizeJobResults(response.data.jobs || []);
    } catch (error) {
      console.error('Job search error:', error);
      // Return mock data for development/demo
      return this.getMockJobs(preferences);
    }
  }

  // Get detailed job information
  async getJobDetails(jobId: string): Promise<Job | null> {
    try {
      const response = await this.apiClient.get(`/jobs/${jobId}`);
      return this.normalizeJob(response.data);
    } catch (error) {
      console.error('Get job details error:', error);
      return null;
    }
  }

  // Build search parameters from preferences
  private buildSearchParams(preferences: JobPreferences, page: number) {
    return {
      q: preferences.keywords.join(' '),
      title: preferences.jobTitles.join(','),
      location: preferences.locations.join(','),
      remote: preferences.remoteOnly,
      hybrid: preferences.hybridOk,
      salary_min: preferences.salaryMin,
      salary_max: preferences.salaryMax,
      job_type: preferences.jobTypes.join(','),
      experience: preferences.experienceLevels.join(','),
      exclude: preferences.excludeKeywords.join(','),
      page,
      per_page: 20,
    };
  }

  // Normalize job data from different sources
  private normalizeJobResults(jobs: any[]): Job[] {
    return jobs.map(job => this.normalizeJob(job));
  }

  private normalizeJob(data: any): Job {
    return {
      id: data.id || data.job_id || String(Date.now()),
      title: data.title || data.job_title || 'Unknown Position',
      company: data.company || data.company_name || 'Unknown Company',
      companyLogo: data.company_logo || data.logo_url,
      location: data.location || data.job_location || 'Remote',
      remote: data.remote || data.is_remote || false,
      hybrid: data.hybrid || data.is_hybrid || false,
      salary: data.salary
        ? {
            min: data.salary.min || data.salary_min,
            max: data.salary.max || data.salary_max,
            currency: data.salary.currency || 'USD',
            period: data.salary.period || 'yearly',
          }
        : undefined,
      jobType: data.job_type || data.employment_type || 'full-time',
      experienceLevel: data.experience_level || data.seniority || 'mid',
      description: data.description || data.job_description || '',
      requirements: data.requirements || data.qualifications || [],
      benefits: data.benefits || [],
      skills: data.skills || data.required_skills || [],
      postedDate: data.posted_date || data.created_at || new Date().toISOString(),
      applicationDeadline: data.application_deadline,
      applicationUrl: data.application_url || data.apply_url || '',
      source: this.determineSource(data),
      matchScore: data.match_score,
      applied: false,
      saved: false,
    };
  }

  private determineSource(data: any): JobSource {
    if (data.source) return data.source as JobSource;
    if (data.via?.includes('linkedin')) return 'linkedin';
    if (data.via?.includes('indeed')) return 'indeed';
    if (data.via?.includes('glassdoor')) return 'glassdoor';
    return 'other';
  }

  // Calculate match score between job and user preferences
  calculateMatchScore(job: Job, preferences: JobPreferences): number {
    let score = 0;
    const maxScore = 100;

    // Keyword match (30 points)
    const keywordMatches = preferences.keywords.filter(
      kw =>
        job.title.toLowerCase().includes(kw.toLowerCase()) ||
        job.description.toLowerCase().includes(kw.toLowerCase())
    );
    score += (keywordMatches.length / Math.max(preferences.keywords.length, 1)) * 30;

    // Job title match (20 points)
    const titleMatch = preferences.jobTitles.some(
      title =>
        job.title.toLowerCase().includes(title.toLowerCase()) ||
        title.toLowerCase().includes(job.title.toLowerCase())
    );
    if (titleMatch) score += 20;

    // Location match (15 points)
    if (preferences.remoteOnly && job.remote) {
      score += 15;
    } else if (preferences.locations.some(loc => job.location.toLowerCase().includes(loc.toLowerCase()))) {
      score += 15;
    }

    // Salary match (15 points)
    if (job.salary && preferences.salaryMin) {
      if (job.salary.max >= preferences.salaryMin) {
        score += 15;
      }
    } else {
      score += 7; // Neutral if no salary info
    }

    // Job type match (10 points)
    if (preferences.jobTypes.includes(job.jobType)) {
      score += 10;
    }

    // Experience level match (10 points)
    if (preferences.experienceLevels.includes(job.experienceLevel)) {
      score += 10;
    }

    // Penalty for excluded keywords
    const excludeMatches = preferences.excludeKeywords.filter(
      kw =>
        job.title.toLowerCase().includes(kw.toLowerCase()) ||
        job.description.toLowerCase().includes(kw.toLowerCase())
    );
    score -= excludeMatches.length * 20;

    return Math.max(0, Math.min(maxScore, Math.round(score)));
  }

  // Mock data for development
  private getMockJobs(preferences: JobPreferences): Job[] {
    const mockJobs: Job[] = [
      {
        id: '1',
        title: 'Senior Software Engineer',
        company: 'TechCorp Inc.',
        companyLogo: 'https://via.placeholder.com/100',
        location: 'San Francisco, CA',
        remote: true,
        hybrid: false,
        salary: { min: 150000, max: 200000, currency: 'USD', period: 'yearly' },
        jobType: 'full-time',
        experienceLevel: 'senior',
        description:
          'We are looking for a Senior Software Engineer to join our growing team. You will be responsible for designing, developing, and maintaining high-quality software solutions.',
        requirements: [
          '5+ years of software development experience',
          'Strong proficiency in JavaScript/TypeScript',
          'Experience with React or React Native',
          'Bachelor\'s degree in Computer Science or related field',
        ],
        benefits: ['Health insurance', '401k matching', 'Unlimited PTO', 'Remote work'],
        skills: ['JavaScript', 'TypeScript', 'React', 'Node.js', 'AWS'],
        postedDate: new Date().toISOString(),
        applicationUrl: 'https://techcorp.com/careers/senior-software-engineer',
        source: 'linkedin',
        matchScore: 95,
        applied: false,
        saved: false,
      },
      {
        id: '2',
        title: 'Full Stack Developer',
        company: 'StartupXYZ',
        companyLogo: 'https://via.placeholder.com/100',
        location: 'New York, NY',
        remote: true,
        hybrid: true,
        salary: { min: 120000, max: 160000, currency: 'USD', period: 'yearly' },
        jobType: 'full-time',
        experienceLevel: 'mid',
        description:
          'Join our fast-paced startup as a Full Stack Developer. Work on cutting-edge technology and make an impact from day one.',
        requirements: [
          '3+ years of full stack development',
          'Experience with modern frontend frameworks',
          'Backend experience with Node.js or Python',
          'Database design and optimization skills',
        ],
        benefits: ['Equity', 'Health insurance', 'Flexible hours', 'Learning budget'],
        skills: ['React', 'Node.js', 'PostgreSQL', 'Docker', 'Kubernetes'],
        postedDate: new Date(Date.now() - 86400000).toISOString(),
        applicationUrl: 'https://startupxyz.com/jobs/fullstack',
        source: 'indeed',
        matchScore: 88,
        applied: false,
        saved: false,
      },
      {
        id: '3',
        title: 'Mobile App Developer',
        company: 'AppWorks',
        companyLogo: 'https://via.placeholder.com/100',
        location: 'Austin, TX',
        remote: false,
        hybrid: true,
        salary: { min: 100000, max: 140000, currency: 'USD', period: 'yearly' },
        jobType: 'full-time',
        experienceLevel: 'mid',
        description:
          'We need a talented Mobile App Developer to help us build the next generation of mobile applications.',
        requirements: [
          '3+ years of mobile development experience',
          'Experience with React Native or Flutter',
          'Published apps on App Store or Google Play',
          'Strong UI/UX sensibility',
        ],
        benefits: ['Health insurance', '401k', 'Gym membership', 'Catered lunches'],
        skills: ['React Native', 'iOS', 'Android', 'JavaScript', 'Swift'],
        postedDate: new Date(Date.now() - 172800000).toISOString(),
        applicationUrl: 'https://appworks.io/careers/mobile-developer',
        source: 'glassdoor',
        matchScore: 82,
        applied: false,
        saved: false,
      },
      {
        id: '4',
        title: 'Frontend Engineer',
        company: 'DesignStudio',
        location: 'Remote',
        remote: true,
        hybrid: false,
        salary: { min: 110000, max: 150000, currency: 'USD', period: 'yearly' },
        jobType: 'full-time',
        experienceLevel: 'mid',
        description:
          'Join our design-focused company as a Frontend Engineer. We build beautiful, performant web applications.',
        requirements: [
          '3+ years of frontend development',
          'Expert-level CSS and animations',
          'Experience with design systems',
          'Eye for design and attention to detail',
        ],
        benefits: ['Remote work', 'Health insurance', 'Conference budget', 'New equipment'],
        skills: ['React', 'CSS', 'Figma', 'Storybook', 'TypeScript'],
        postedDate: new Date(Date.now() - 259200000).toISOString(),
        applicationUrl: 'https://designstudio.com/jobs/frontend',
        source: 'company',
        matchScore: 78,
        applied: false,
        saved: false,
      },
      {
        id: '5',
        title: 'DevOps Engineer',
        company: 'CloudScale',
        location: 'Seattle, WA',
        remote: true,
        hybrid: true,
        salary: { min: 140000, max: 180000, currency: 'USD', period: 'yearly' },
        jobType: 'full-time',
        experienceLevel: 'senior',
        description:
          'We are looking for a DevOps Engineer to help us scale our infrastructure and improve our deployment processes.',
        requirements: [
          '5+ years of DevOps/SRE experience',
          'Expert in AWS, GCP, or Azure',
          'Strong scripting skills (Python, Bash)',
          'Experience with Kubernetes and Docker',
        ],
        benefits: ['Stock options', 'Health insurance', 'Unlimited PTO', 'Home office budget'],
        skills: ['AWS', 'Kubernetes', 'Terraform', 'Python', 'CI/CD'],
        postedDate: new Date(Date.now() - 345600000).toISOString(),
        applicationUrl: 'https://cloudscale.io/careers/devops',
        source: 'linkedin',
        matchScore: 72,
        applied: false,
        saved: false,
      },
    ];

    // Calculate match scores based on preferences
    return mockJobs.map(job => ({
      ...job,
      matchScore: this.calculateMatchScore(job, preferences),
    })).sort((a, b) => (b.matchScore || 0) - (a.matchScore || 0));
  }
}

export const jobSearchService = new JobSearchService();
