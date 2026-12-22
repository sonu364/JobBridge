import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, Search, Trash2 } from 'lucide-react';
import { adminApi } from '../../api/services';
import { extractErrorMessage } from '../../api/client';
import { useToast } from '../../context/ToastContext';
import type { Job, JobStatus } from '../../types';
import { Badge, EmptyState, ErrorBanner, PageHeader, Pagination, Skeleton } from '../../components/ui';
import { formatDate, getJobStatusBadgeClass, humanizeEnum } from '../../utils/format';

export function AdminJobsPage() {
  const toast = useToast();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [keyword, setKeyword] = useState('');
  const [status, setStatus] = useState<JobStatus | ''>('');
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminApi.jobs(keyword, status, page, 10);
      setJobs(res.content);
      setTotalPages(res.totalPages);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [keyword, status, page]);

  useEffect(() => {
    load();
  }, [load]);

  const handleStatusChange = async (jobId: number, next: JobStatus) => {
    try {
      await adminApi.updateJobStatus(jobId, next);
      toast.success('Job status updated.');
      load();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  const handleDelete = async (jobId: number, title: string) => {
    if (!window.confirm(`Permanently delete "${title}"?`)) return;
    try {
      await adminApi.deleteJob(jobId);
      toast.success('Job deleted.');
      load();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Job Management"
        subtitle="Oversee, moderate, and manage all job postings across JobBridge."
        breadcrumbs={[{ label: 'Admin', to: '/admin/dashboard' }, { label: 'Job Management' }]}
      />

      <div className="card p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input value={keyword} onChange={(e) => { setKeyword(e.target.value); setPage(0); }} className="input-field !pl-9" placeholder="Search job title or company..." />
        </div>
        <select value={status} onChange={(e) => { setStatus(e.target.value as JobStatus | ''); setPage(0); }} className="input-field sm:w-44">
          <option value="">All Statuses</option>
          <option value="ACTIVE">Active</option>
          <option value="CLOSED">Closed</option>
          <option value="DRAFT">Draft</option>
          <option value="REMOVED">Removed</option>
        </select>
      </div>

      {error && <ErrorBanner message={error} />}

      {loading ? (
        <Skeleton className="h-64 w-full" />
      ) : jobs.length === 0 ? (
        <EmptyState icon={Briefcase} title="No jobs found" description="No postings match the current filter." />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3">Job & Company</th>
                  <th className="px-5 py-3">Applicants</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Posted</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {jobs.map((job) => (
                  <tr key={job.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-4">
                      <Link to={`/jobs/${job.id}`} className="font-semibold text-slate-900 hover:text-blue-600">
                        {job.title}
                      </Link>
                      <div className="text-xs text-slate-500">{job.company?.name} · {job.location}</div>
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-700">{job.applicantsCount}</td>
                    <td className="px-5 py-4">
                      <Badge className={getJobStatusBadgeClass(job.status)}>{humanizeEnum(job.status)}</Badge>
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-500">{formatDate(job.createdAt)}</td>
                    <td className="px-5 py-4 text-right whitespace-nowrap space-x-2">
                      <select
                        value={job.status}
                        onChange={(e) => handleStatusChange(job.id, e.target.value as JobStatus)}
                        className="rounded border border-slate-200 bg-white px-2 py-1 text-xs"
                      >
                        <option value="ACTIVE">Active</option>
                        <option value="CLOSED">Closed</option>
                        <option value="DRAFT">Draft</option>
                        <option value="REMOVED">Removed</option>
                      </select>
                      <button
                        onClick={() => handleDelete(job.id, job.title)}
                        className="inline-flex items-center text-red-600 hover:text-red-700 cursor-pointer"
                        aria-label="Delete job"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-5 pb-4">
            <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
          </div>
        </div>
      )}
    </div>
  );
}
