import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, Edit3, PlusCircle, Trash2, Users } from 'lucide-react';
import { jobsApi, recruiterApi } from '../../api/services';
import { extractErrorMessage } from '../../api/client';
import { useToast } from '../../context/ToastContext';
import type { Job, JobStatus } from '../../types';
import { Badge, EmptyState, ErrorBanner, PageHeader, Pagination, Skeleton } from '../../components/ui';
import { formatDate, formatSalary, getJobStatusBadgeClass, humanizeEnum } from '../../utils/format';

export function ManageJobsPage() {
  const toast = useToast();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [status, setStatus] = useState<JobStatus | ''>('');
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await recruiterApi.myJobs(status, page, 10);
      setJobs(res.content);
      setTotalPages(res.totalPages);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [status, page]);

  useEffect(() => {
    load();
  }, [load]);

  const handleDelete = async (id: number, title: string) => {
    if (!window.confirm(`Delete "${title}" and its applications? This cannot be undone.`)) return;
    try {
      await jobsApi.remove(id);
      toast.success('Job deleted.');
      load();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Manage Jobs"
        subtitle="Edit, monitor, and review applicants for your posted vacancies."
        breadcrumbs={[{ label: 'Recruiter', to: '/recruiter/dashboard' }, { label: 'Manage Jobs' }]}
        action={
          <div className="flex items-center gap-2.5">
            <select
              value={status}
              onChange={(e) => {
                setStatus(e.target.value as JobStatus | '');
                setPage(0);
              }}
              className="input-field !w-36"
            >
              <option value="">All Status</option>
              <option value="ACTIVE">Active</option>
              <option value="DRAFT">Draft</option>
              <option value="CLOSED">Closed</option>
            </select>
            <Link to="/recruiter/jobs/new" className="btn-primary">
              <PlusCircle className="h-4 w-4" /> Post Job
            </Link>
          </div>
        }
      />

      {error && <ErrorBanner message={error} />}

      {loading ? (
        <Skeleton className="h-64 w-full" />
      ) : jobs.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No jobs posted yet"
          description="Publish your first vacancy to start receiving skill-matched applications."
          actionLabel="Post New Job"
          actionTo="/recruiter/jobs/new"
        />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3">Job Title</th>
                  <th className="px-5 py-3">Compensation</th>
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
                      <div className="text-xs text-slate-500">{job.location} · {humanizeEnum(job.jobType)}</div>
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-700">
                      {formatSalary(job.salaryMin, job.salaryMax, job.currency)}
                    </td>
                    <td className="px-5 py-4">
                      <Link
                        to={`/recruiter/applicants?jobId=${job.id}`}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:underline"
                      >
                        <Users className="h-3.5 w-3.5" /> {job.applicantsCount}
                      </Link>
                    </td>
                    <td className="px-5 py-4">
                      <Badge className={getJobStatusBadgeClass(job.status)}>{humanizeEnum(job.status)}</Badge>
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-500">{formatDate(job.createdAt)}</td>
                    <td className="px-5 py-4 text-right whitespace-nowrap space-x-2">
                      <Link to={`/recruiter/jobs/${job.id}/edit`} className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700 hover:text-blue-600">
                        <Edit3 className="h-3.5 w-3.5" /> Edit
                      </Link>
                      <button
                        onClick={() => handleDelete(job.id, job.title)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:underline cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Delete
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
