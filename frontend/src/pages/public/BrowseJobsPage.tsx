import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { candidateApi, jobsApi } from '../../api/services';
import { extractErrorMessage } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import type { ExperienceLevel, Job, JobType } from '../../types';
import { JobCard } from '../../components/JobCard';
import { EmptyState, ErrorBanner, JobListSkeleton, PageHeader, Pagination } from '../../components/ui';
import { EXPERIENCE_LEVELS, JOB_TYPES } from '../../utils/format';

export function BrowseJobsPage({ insideDashboard = false }: { insideDashboard?: boolean }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const { user, isAuthenticated } = useAuth();
  const toast = useToast();

  const [keyword, setKeyword] = useState(searchParams.get('keyword') || '');
  const [location, setLocation] = useState(searchParams.get('location') || '');
  const [jobType, setJobType] = useState<JobType | ''>((searchParams.get('jobType') as JobType) || '');
  const [experienceLevel, setExperienceLevel] = useState<ExperienceLevel | ''>(
    (searchParams.get('experienceLevel') as ExperienceLevel) || ''
  );
  const [remoteOnly, setRemoteOnly] = useState(searchParams.get('remoteOnly') === 'true');
  const [sortBy, setSortBy] = useState(searchParams.get('sortBy') || 'createdAt');
  const [page, setPage] = useState(Number(searchParams.get('page') || 0));

  const [jobs, setJobs] = useState<Job[]>([]);
  const [totalElements, setTotalElements] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchJobs = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await jobsApi.search({
        keyword: keyword || undefined,
        location: location || undefined,
        jobType: jobType || undefined,
        experienceLevel: experienceLevel || undefined,
        remoteOnly: remoteOnly || undefined,
        sortBy,
        sortDir: sortBy === 'title' ? 'asc' : 'desc',
        page,
        size: 10,
      });
      setJobs(res.content);
      setTotalElements(res.totalElements);
      setTotalPages(res.totalPages);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [keyword, location, jobType, experienceLevel, remoteOnly, sortBy, page]);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  const handleApplyFilters = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(0);
    const params: Record<string, string> = {};
    if (keyword) params.keyword = keyword;
    if (location) params.location = location;
    if (jobType) params.jobType = jobType;
    if (experienceLevel) params.experienceLevel = experienceLevel;
    if (remoteOnly) params.remoteOnly = 'true';
    setSearchParams(params);
  };

  const resetFilters = () => {
    setKeyword('');
    setLocation('');
    setJobType('');
    setExperienceLevel('');
    setRemoteOnly(false);
    setSortBy('createdAt');
    setPage(0);
    setSearchParams({});
  };

  const handleToggleSave = async (job: Job) => {
    if (!isAuthenticated || user?.role !== 'CANDIDATE') {
      toast.info('Sign in as a candidate to save jobs.');
      return;
    }
    try {
      if (job.saved) {
        await candidateApi.unsaveJob(job.id);
        toast.success('Removed from saved jobs.');
      } else {
        await candidateApi.saveJob(job.id);
        toast.success('Job saved!');
      }
      setJobs((prev) => prev.map((j) => (j.id === job.id ? { ...j, saved: !j.saved } : j)));
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  return (
    <div className={insideDashboard ? '' : 'mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8'}>
      <PageHeader
        title="Browse Jobs"
        subtitle={loading ? 'Searching open positions...' : `${totalElements} active position${totalElements === 1 ? '' : 's'} found`}
        breadcrumbs={
          insideDashboard
            ? [{ label: 'Candidate', to: '/candidate/dashboard' }, { label: 'Browse Jobs' }]
            : [{ label: 'Home', to: '/' }, { label: 'Browse Jobs' }]
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
        {/* Filter Sidebar */}
        <aside className="lg:col-span-1">
          <form onSubmit={handleApplyFilters} className="card p-5 space-y-4 sticky top-20">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                <SlidersHorizontal className="h-4 w-4 text-blue-600" /> Filters
              </h2>
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" /> Reset
              </button>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1" htmlFor="filter-keyword">
                Keyword or Skill
              </label>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="filter-keyword"
                  value={keyword}
                  onChange={(e) => {
                    setKeyword(e.target.value);
                    setPage(0);
                  }}
                  className="input-field !pl-9"
                  placeholder="Java, React, NovaTech..."
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1" htmlFor="filter-location">
                Location
              </label>
              <input
                id="filter-location"
                value={location}
                onChange={(e) => {
                  setLocation(e.target.value);
                  setPage(0);
                }}
                className="input-field"
                placeholder="Bengaluru, Hyderabad..."
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1" htmlFor="filter-type">
                Job Type
              </label>
              <select
                id="filter-type"
                value={jobType}
                onChange={(e) => {
                  setJobType(e.target.value as JobType | '');
                  setPage(0);
                }}
                className="input-field"
              >
                <option value="">All types</option>
                {JOB_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1" htmlFor="filter-exp">
                Experience Level
              </label>
              <select
                id="filter-exp"
                value={experienceLevel}
                onChange={(e) => {
                  setExperienceLevel(e.target.value as ExperienceLevel | '');
                  setPage(0);
                }}
                className="input-field"
              >
                <option value="">All levels</option>
                {EXPERIENCE_LEVELS.map((l) => (
                  <option key={l.value} value={l.value}>
                    {l.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1" htmlFor="filter-sort">
                Sort By
              </label>
              <select
                id="filter-sort"
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value);
                  setPage(0);
                }}
                className="input-field"
              >
                <option value="createdAt">Most Recent</option>
                <option value="salaryMax">Highest Salary</option>
                <option value="viewsCount">Most Viewed</option>
                <option value="title">Title (A–Z)</option>
              </select>
            </div>

            <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={remoteOnly}
                onChange={(e) => {
                  setRemoteOnly(e.target.checked);
                  setPage(0);
                }}
                className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              Remote-friendly only
            </label>
          </form>
        </aside>

        {/* Job Results */}
        <div className="lg:col-span-3 space-y-4">
          {error && <ErrorBanner message={error} />}
          {loading ? (
            <JobListSkeleton />
          ) : jobs.length === 0 ? (
            <EmptyState
              title="No matching jobs found"
              description="Try broadening your search keyword, location, or job filters to discover more openings."
              actionLabel="Reset Filters"
              onAction={resetFilters}
            />
          ) : (
            <>
              {jobs.map((job) => (
                <JobCard
                  key={job.id}
                  job={job}
                  onToggleSave={user?.role === 'CANDIDATE' ? handleToggleSave : undefined}
                  showMatch={user?.role === 'CANDIDATE'}
                />
              ))}
              <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
