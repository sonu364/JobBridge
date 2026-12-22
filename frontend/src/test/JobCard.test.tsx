import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { JobCard } from '../components/JobCard';
import { formatSalary, humanizeEnum } from '../utils/format';
import type { Job } from '../types';

const mockJob: Job = {
  id: 1,
  title: 'Java Spring Boot Developer',
  description: 'Build REST APIs with Spring Boot and MySQL.',
  location: 'Bengaluru, India',
  remoteAllowed: true,
  jobType: 'FULL_TIME',
  experienceLevel: 'FRESHER',
  salaryMin: 600000,
  salaryMax: 900000,
  currency: 'INR',
  openPositions: 2,
  status: 'ACTIVE',
  viewsCount: 15,
  applicantsCount: 3,
  company: { id: 1, name: 'NovaTech Systems' },
  recruiterId: 1,
  recruiterName: 'Akash Jadhav',
  skills: [{ id: 1, name: 'Java' }, { id: 2, name: 'Spring Boot' }],
  matchScore: 85,
  matchLevel: 'EXCELLENT',
  createdAt: new Date().toISOString(),
};

describe('JobBridge frontend utilities and components', () => {
  it('formats INR salary ranges concisely', () => {
    expect(formatSalary(600000, 950000, 'INR')).toBe('₹6L – ₹9.5L / yr');
  });

  it('humanizes backend enum names', () => {
    expect(humanizeEnum('INTERVIEW_SCHEDULED')).toBe('Interview Scheduled');
  });

  it('renders JobCard with title, company, skills, and match badge', () => {
    render(
      <MemoryRouter>
        <JobCard job={mockJob} showMatch />
      </MemoryRouter>
    );
    expect(screen.getByText('Java Spring Boot Developer')).toBeInTheDocument();
    expect(screen.getByText('NovaTech Systems')).toBeInTheDocument();
    expect(screen.getByText('85% Match')).toBeInTheDocument();
    expect(screen.getByText('Spring Boot')).toBeInTheDocument();
  });
});
