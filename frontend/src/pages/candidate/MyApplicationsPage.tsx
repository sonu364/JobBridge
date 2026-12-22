import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, Eye } from 'lucide-react';
import { applicationsApi } from '../../api/services';
import { extractErrorMessage } from '../../api/client';
import { useToast } from '../../context/ToastContext';
import type { Application, ApplicationStatus } from '../../types';
import { Badge, EmptyState, ErrorBanner, PageHeader, Pagination, Skeleton } from '../../components/ui';
import {
  APPLICATION_STATUSES,
  formatDate,
  getApplicationBadgeClass,
  getMatchBadgeClass,
  humanizeEnum,
} from '../../utils/format';

export function MyApplicationsPage() {
  const toast = useToast();
  const [apps, setApps] = useState<Application[]>([]);
  const [status, setStatus] = useState<ApplicationStatus | ''>('');
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await applicationsApi.my(status, page, 10);
      setApps(res.content);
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

  const handleWithdraw = async (id: number) => {
    if (!window.confirm('Are you sure you want to withdraw this application?')) return;
    try {
      await applicationsApi.withdraw(id);
      toast.success('Application withdrawn.');
      load();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Applications"
        subtitle="Track the real-time status of every role you have applied to."
        breadcrumbs={[{ label: 'Candidate', to: '/candidate/dashboard' }, { label: 'Applications' }]}
        action={
          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value as ApplicationStatus | '');
              setPage(0);
            }}
            className="input-field !w-48"
          >
            <option value="">All Statuses</option>
            {APPLICATION_STATUSES.map((st) => (
              <option key={st} value={st}>{humanizeEnum(st)}</option>
            ))}
          </select>
        }
      />

      {error && <ErrorBanner message={error} />}

      {loading ? (
        <Skeleton className="h-64 w-full" />
      ) : apps.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No applications found"
          description="Apply to roles that match your skills and monitor every update right here."
          actionLabel="Browse Jobs"
          actionTo="/candidate/jobs"
        />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3">Role & Company</th>
                  <th className="px-5 py-3">Skill Match</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Applied</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {apps.map((app) => (
                  <tr key={app.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-4">
                      <Link to={`/candidate/applications/${app.id}`} className="font-semibold text-slate-900 hover:text-blue-600">
                        {app.jobTitle}
                      </Link>
                      <div className="text-xs text-slate-500 mt-0.5">{app.companyName} · {app.jobLocation}</div>
                    </td>
                    <td className="px-5 py-4">
                      <Badge className={getMatchBadgeClass(app.matchScore)}>{app.matchScore}%</Badge>
                    </td>
                    <td className="px-5 py-4">
                      <Badge className={getApplicationBadgeClass(app.status)}>{humanizeEnum(app.status)}</Badge>
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-500">{formatDate(app.appliedAt)}</td>
                    <td className="px-5 py-4 text-right space-x-2 whitespace-nowrap">
                      <Link to={`/candidate/applications/${app.id}`} className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline">
                        <Eye className="h-3.5 w-3.5" /> Details
                      </Link>
                      {app.status !== 'WITHDRAWN' && app.status !== 'REJECTED' && app.status !== 'OFFERED' && (
                        <button
                          onClick={() => handleWithdraw(app.id)}
                          className="text-xs font-semibold text-red-600 hover:underline cursor-pointer"
                        >
                          Withdraw
                        </button>
                      )}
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
