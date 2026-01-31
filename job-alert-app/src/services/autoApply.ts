import { Job, UserProfile, FormFieldMapping, COMMON_FORM_FIELDS } from '../types';
import { sendAutoApplyNotification } from './notifications';

// Form field detection patterns
const FIELD_PATTERNS = {
  firstName: [
    /first[_-]?name/i,
    /fname/i,
    /given[_-]?name/i,
    /name.*first/i,
  ],
  lastName: [
    /last[_-]?name/i,
    /lname/i,
    /surname/i,
    /family[_-]?name/i,
    /name.*last/i,
  ],
  email: [
    /e?mail/i,
    /email[_-]?address/i,
  ],
  phone: [
    /phone/i,
    /tel/i,
    /mobile/i,
    /cell/i,
    /contact[_-]?number/i,
  ],
  linkedIn: [
    /linkedin/i,
    /linked[_-]?in/i,
  ],
  portfolio: [
    /portfolio/i,
    /website/i,
    /personal[_-]?url/i,
  ],
  resume: [
    /resume/i,
    /cv/i,
    /curriculum/i,
  ],
  coverLetter: [
    /cover[_-]?letter/i,
    /motivation/i,
  ],
  city: [
    /city/i,
    /town/i,
  ],
  state: [
    /state/i,
    /province/i,
    /region/i,
  ],
  zipCode: [
    /zip/i,
    /postal/i,
    /post[_-]?code/i,
  ],
  address: [
    /address/i,
    /street/i,
  ],
  yearsExperience: [
    /years?[_-]?(of)?[_-]?experience/i,
    /experience[_-]?years/i,
    /work[_-]?experience/i,
  ],
  currentTitle: [
    /current[_-]?title/i,
    /job[_-]?title/i,
    /position/i,
  ],
  salary: [
    /salary/i,
    /compensation/i,
    /expected[_-]?pay/i,
  ],
  startDate: [
    /start[_-]?date/i,
    /availability/i,
    /available[_-]?from/i,
  ],
};

export interface AutoApplyResult {
  success: boolean;
  jobId: string;
  error?: string;
  fieldsFilledCount: number;
  manualFieldsRequired: string[];
}

class AutoApplyService {
  // Generate JavaScript injection script for auto-filling forms
  generateFormFillScript(profile: UserProfile): string {
    const fieldMappings = this.createFieldMappings(profile);

    return `
      (function() {
        const profile = ${JSON.stringify(this.sanitizeProfile(profile))};
        const fieldPatterns = ${JSON.stringify(FIELD_PATTERNS)};

        function findInputByPatterns(patterns) {
          const allInputs = document.querySelectorAll('input, textarea, select');
          for (const input of allInputs) {
            const name = (input.name || '').toLowerCase();
            const id = (input.id || '').toLowerCase();
            const placeholder = (input.placeholder || '').toLowerCase();
            const label = findLabelText(input).toLowerCase();

            for (const pattern of patterns) {
              if (pattern.test(name) || pattern.test(id) ||
                  pattern.test(placeholder) || pattern.test(label)) {
                return input;
              }
            }
          }
          return null;
        }

        function findLabelText(input) {
          // Try to find associated label
          if (input.id) {
            const label = document.querySelector('label[for="' + input.id + '"]');
            if (label) return label.textContent || '';
          }
          // Check parent label
          const parentLabel = input.closest('label');
          if (parentLabel) return parentLabel.textContent || '';
          // Check sibling
          const prev = input.previousElementSibling;
          if (prev && prev.tagName === 'LABEL') return prev.textContent || '';
          return '';
        }

        function fillField(input, value) {
          if (!input || !value) return false;

          // Create and dispatch events to trigger form validation
          input.focus();
          input.value = value;

          const inputEvent = new Event('input', { bubbles: true });
          const changeEvent = new Event('change', { bubbles: true });

          input.dispatchEvent(inputEvent);
          input.dispatchEvent(changeEvent);
          input.blur();

          return true;
        }

        let filledCount = 0;
        const manualRequired = [];

        // Fill first name
        const fnInput = findInputByPatterns(fieldPatterns.firstName.map(p => new RegExp(p.source, p.flags)));
        if (fnInput && profile.firstName) {
          if (fillField(fnInput, profile.firstName)) filledCount++;
        }

        // Fill last name
        const lnInput = findInputByPatterns(fieldPatterns.lastName.map(p => new RegExp(p.source, p.flags)));
        if (lnInput && profile.lastName) {
          if (fillField(lnInput, profile.lastName)) filledCount++;
        }

        // Fill email
        const emailInput = findInputByPatterns(fieldPatterns.email.map(p => new RegExp(p.source, p.flags)));
        if (emailInput && profile.email) {
          if (fillField(emailInput, profile.email)) filledCount++;
        }

        // Fill phone
        const phoneInput = findInputByPatterns(fieldPatterns.phone.map(p => new RegExp(p.source, p.flags)));
        if (phoneInput && profile.phone) {
          if (fillField(phoneInput, profile.phone)) filledCount++;
        }

        // Fill LinkedIn
        const liInput = findInputByPatterns(fieldPatterns.linkedIn.map(p => new RegExp(p.source, p.flags)));
        if (liInput && profile.linkedInUrl) {
          if (fillField(liInput, profile.linkedInUrl)) filledCount++;
        }

        // Fill portfolio
        const portfolioInput = findInputByPatterns(fieldPatterns.portfolio.map(p => new RegExp(p.source, p.flags)));
        if (portfolioInput && profile.portfolioUrl) {
          if (fillField(portfolioInput, profile.portfolioUrl)) filledCount++;
        }

        // Fill city
        const cityInput = findInputByPatterns(fieldPatterns.city.map(p => new RegExp(p.source, p.flags)));
        if (cityInput && profile.address?.city) {
          if (fillField(cityInput, profile.address.city)) filledCount++;
        }

        // Fill state
        const stateInput = findInputByPatterns(fieldPatterns.state.map(p => new RegExp(p.source, p.flags)));
        if (stateInput && profile.address?.state) {
          if (fillField(stateInput, profile.address.state)) filledCount++;
        }

        // Check for resume upload (needs manual handling)
        const resumeInput = findInputByPatterns(fieldPatterns.resume.map(p => new RegExp(p.source, p.flags)));
        if (resumeInput && resumeInput.type === 'file') {
          manualRequired.push('Resume upload');
        }

        // Check for cover letter (needs manual handling or generation)
        const coverLetterInput = findInputByPatterns(fieldPatterns.coverLetter.map(p => new RegExp(p.source, p.flags)));
        if (coverLetterInput) {
          manualRequired.push('Cover letter');
        }

        // Return result
        return {
          success: filledCount > 0,
          filledCount: filledCount,
          manualRequired: manualRequired
        };
      })();
    `;
  }

  // Generate cover letter based on profile and job
  generateCoverLetter(profile: UserProfile, job: Job): string {
    const today = new Date().toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });

    return `${today}

Dear Hiring Manager,

I am writing to express my strong interest in the ${job.title} position at ${job.company}. With ${profile.yearsOfExperience} years of experience in ${profile.currentTitle || 'the field'}, I am confident that my skills and background make me an excellent candidate for this role.

${profile.summary || `Throughout my career, I have developed expertise in ${profile.skills.slice(0, 5).join(', ')}. My experience has prepared me well for the challenges and opportunities this position presents.`}

${profile.workExperience.length > 0 ? `In my most recent role at ${profile.workExperience[0].company}, I ${profile.workExperience[0].description || 'contributed significantly to the team\'s success and demonstrated my ability to deliver results'}.` : ''}

I am particularly excited about this opportunity at ${job.company} because ${job.remote ? 'it offers the flexibility of remote work while' : 'it would allow me to'} contribute to meaningful projects. The requirements you've outlined align well with my experience, especially in ${job.skills.slice(0, 3).join(', ')}.

I would welcome the opportunity to discuss how my background, skills, and enthusiasm would benefit your team. Thank you for considering my application.

Sincerely,
${profile.firstName} ${profile.lastName}
${profile.email}
${profile.phone}`;
  }

  // Check if a job is suitable for auto-apply
  canAutoApply(job: Job, profile: UserProfile): { canApply: boolean; reason?: string } {
    // Check if profile is complete enough
    if (!profile.firstName || !profile.lastName || !profile.email) {
      return { canApply: false, reason: 'Profile incomplete - missing basic info' };
    }

    if (!profile.resumeUri) {
      return { canApply: false, reason: 'No resume uploaded' };
    }

    // Check if job has easy apply or direct application
    if (!job.applicationUrl) {
      return { canApply: false, reason: 'No application URL available' };
    }

    // Check if already applied
    if (job.applied) {
      return { canApply: false, reason: 'Already applied to this job' };
    }

    return { canApply: true };
  }

  // Apply to a job using the WebView approach
  async applyToJob(
    job: Job,
    profile: UserProfile,
    webViewRef: any
  ): Promise<AutoApplyResult> {
    const canApply = this.canAutoApply(job, profile);
    if (!canApply.canApply) {
      return {
        success: false,
        jobId: job.id,
        error: canApply.reason,
        fieldsFilledCount: 0,
        manualFieldsRequired: [],
      };
    }

    try {
      // Generate and inject the form-fill script
      const script = this.generateFormFillScript(profile);
      const result = await webViewRef.current?.injectJavaScript(script);

      if (result?.success) {
        await sendAutoApplyNotification(job, true);
        return {
          success: true,
          jobId: job.id,
          fieldsFilledCount: result.filledCount,
          manualFieldsRequired: result.manualRequired || [],
        };
      }

      return {
        success: false,
        jobId: job.id,
        error: 'Could not fill form fields',
        fieldsFilledCount: 0,
        manualFieldsRequired: [],
      };
    } catch (error) {
      await sendAutoApplyNotification(job, false);
      return {
        success: false,
        jobId: job.id,
        error: error instanceof Error ? error.message : 'Unknown error',
        fieldsFilledCount: 0,
        manualFieldsRequired: [],
      };
    }
  }

  // Create field mappings from profile
  private createFieldMappings(profile: UserProfile): FormFieldMapping[] {
    return COMMON_FORM_FIELDS.map(field => ({
      ...field,
      value: this.getProfileValue(profile, field.profileKey),
    })) as FormFieldMapping[];
  }

  // Get a value from profile by key path
  private getProfileValue(profile: UserProfile, key: string): any {
    const keys = key.split('.');
    let value: any = profile;
    for (const k of keys) {
      value = value?.[k];
    }
    return value;
  }

  // Sanitize profile for injection (remove sensitive data)
  private sanitizeProfile(profile: UserProfile): Partial<UserProfile> {
    return {
      firstName: profile.firstName,
      lastName: profile.lastName,
      email: profile.email,
      phone: profile.phone,
      address: profile.address,
      linkedInUrl: profile.linkedInUrl,
      portfolioUrl: profile.portfolioUrl,
      currentTitle: profile.currentTitle,
      yearsOfExperience: profile.yearsOfExperience,
      skills: profile.skills,
      summary: profile.summary,
    };
  }
}

export const autoApplyService = new AutoApplyService();
