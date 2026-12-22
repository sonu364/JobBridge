import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { jobsApi } from '../../api/services';
import type { Job, PublicStats } from '../../types';
import { JobCard } from '../../components/JobCard';

export function LandingPage() {
  const [keyword, setKeyword] = useState('');
  const [location, setLocation] = useState('');
  const [stats, setStats] = useState<PublicStats | null>(null);
  const [featuredJobs, setFeaturedJobs] = useState<Job[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    jobsApi.getPublicStats().then(setStats).catch(() => {});
    jobsApi
      .search({ page: 0, size: 4, sortBy: 'createdAt', sortDir: 'desc' })
      .then((res) => setFeaturedJobs(res.content))
      .catch(() => {});
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (keyword.trim()) params.set('keyword', keyword.trim());
    if (location.trim()) params.set('location', location.trim());
    navigate(`/jobs${params.toString() ? `?${params.toString()}` : ''}`);
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 ring-1 ring-inset ring-blue-200">
              <Sparkles className="h-3.5 w-3.5" />
              Skill-Based Hiring for Modern Teams
            </span>
            <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
              Find the right role with clarity, speed, and <span className="text-blue-600">real skill matching</span>
            </h1>
            <p className="mt-5 text-lg text-slate-600 leading-relaxed">
              JobBridge connects ambitious developers and professionals with verified hiring teams. Track every application, schedule interviews seamlessly, and hire with confidence.
            </p>

            {/* Search Bar */}
            <form
              onSubmit={handleSearch}
              className="mt-8 flex flex-col sm:flex-row gap-2.5 rounded-xl border border-slate-200 bg-white p-2.5 shadow-sm"
            >
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  placeholder="Job title, skill, or company (e.g. Spring Boot)"
                  className="w-full rounded-lg border-0 py-2.5 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div className="hidden sm:block w-px bg-slate-200 my-1" />
              <div className="relative sm:w-52">
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Location (e.g. Bengaluru)"
                  className="w-full rounded-lg border-0 py-2.5 px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <button type="submit" className="btn-primary !px-6">
                Search Jobs
              </button>
            </form>

            <div className="mt-4 flex flex-wrap justify-center gap-x-5 gap-y-2 text-xs text-slate-500">
              <span>Popular:</span>
              {['Java', 'Spring Boot', 'React', 'MySQL', 'Internship'].map((term) => (
                <Link
                  key={term}
                  to={`/jobs?keyword=${encodeURIComponent(term)}`}
                  className="font-medium text-slate-700 hover:text-blue-600 underline decoration-slate-300 underline-offset-2"
                >
                  {term}
                </Link>
              ))}
            </div>
          </div>

          {/* Live Stats Strip */}
          <div className="mt-14 grid grid-cols-2 gap-4 sm:grid-cols-4 max-w-4xl mx-auto">
            {[
              { label: 'Active Openings', value: stats?.activeJobs ?? '—', icon: Briefcase },
              { label: 'Verified Companies', value: stats?.companies ?? '—', icon: Building2 },
              { label: 'Registered Candidates', value: stats?.candidates ?? '—', icon: Users },
              { label: 'Applications Tracked', value: stats?.applications ?? '—', icon: CheckCircle2 },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.label} className="rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-4 text-center">
                  <Icon className="mx-auto h-5 w-5 text-blue-600 mb-1.5" />
                  <div className="text-2xl font-bold text-slate-900">{item.value}</div>
                  <div className="text-xs font-medium text-slate-500 mt-0.5">{item.label}</div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Jobs */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">Latest Opportunities</h2>
            <p className="mt-1 text-sm text-slate-500">Fresh roles published by approved recruiters on JobBridge.</p>
          </div>
          <Link to="/jobs" className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700">
            Browse all jobs <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {featuredJobs.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {featuredJobs.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        ) : (
          <div className="card p-10 text-center text-sm text-slate-500">
            Explore active openings across engineering, product, and operations on our job board.
          </div>
        )}
      </section>

      {/* Core Platform Pillars */}
      <section className="border-t border-slate-200 bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">Everything you need to hire or get hired</h2>
            <p className="mt-2 text-sm text-slate-500">
              Built for transparency across candidates, recruiters, and platform administrators.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {[
              {
                icon: Sparkles,
                title: 'Deterministic Skill Matching',
                desc: 'See exact match percentages with matched and missing skills before you apply — transparent Java-powered logic with zero guesswork.',
              },
              {
                icon: Calendar,
                title: 'Integrated Interview Scheduling',
                desc: 'Recruiters schedule, reschedule, and share feedback while candidates get instant status updates and in-app notifications.',
              },
              {
                icon: ShieldCheck,
                title: 'Secure & Role-Based Access',
                desc: 'JWT authentication, BCrypt password hashing, verified PDF resume storage, recruiter approval workflows, and admin moderation.',
              },
            ].map((f) => {
              const Icon = f.icon;
              return (
                <div key={f.title} className="card p-6">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600 mb-4">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-base font-semibold text-slate-900">{f.title}</h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="rounded-2xl bg-slate-900 px-6 py-12 text-center sm:px-12">
          <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Ready to accelerate your career or build your team?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-slate-300">
            Create a free candidate or recruiter account in under a minute and start connecting on JobBridge.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link to="/register?role=CANDIDATE" className="btn-primary !px-6 !py-2.5">
              Join as Candidate
            </Link>
            <Link
              to="/register?role=RECRUITER"
              className="inline-flex items-center justify-center rounded-lg border border-slate-700 bg-slate-800 px-6 py-2.5 text-sm font-semibold text-white hover:bg-slate-700 transition-colors"
            >
              Hire Talent
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
