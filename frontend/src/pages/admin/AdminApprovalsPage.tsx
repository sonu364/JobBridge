import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { adminApi } from '../../api/services';
import { extractErrorMessage } from '../../api/client';
import { useToast } from '../../context/ToastContext';
import type { RecruiterProfile } from '../../types';
import { Badge, EmptyState, ErrorBanner, PageHeader, Pagination, Skeleton } from '../../components/ui';
import { formatDate } from '../../utils/format';

export function AdminApprovalsPage() {
  const toast = useToast();
  const [recruiters, setRecruiters] = useState<RecruiterProfile[]>([]);
  const [filter, setFilter] = useState<'pending' | 'all'>('pending');
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminApi.recruiters(filter === 'pending' ? false : undefined, page, 10);
      setRecruiters(res.content);
      setTotalPages(res.totalPages);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [filter, page]);

  useEffect(() => {
    load();
  }, [load]);

  const handleApprove = async (r: RecruiterProfile) => {
    try {
      await adminApi.approveRecruiter(r.id);
      toast.success(`${r.fullName} approved! They can now publish jobs.`);
      load();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Recruiter Approvals"
        subtitle="Verify new recruiter accounts and company details before allowing job postings."
        breadcrumbs={[{ label: 'Admin', to: '/admin/dashboard' }, { label: 'Approvals' }]}
        action={
          <div className="flex gap-2">
            <button onClick={() => { setFilter('pending'); setPage(0); }} className={filter === 'pending' ? 'btn-primary' : 'btn-secondary'}>
              Pending Only
            </button>
            <button onClick={() => { setFilter('all'); setPage(0); }} className={filter === 'all' ? 'btn-primary' : 'btn-secondary'}>
              All Recruiters
            </button>
          </div>
        }
      />

      {error && <ErrorBanner message={error} />}

      {loading ? (
        <Skeleton className="h-48 w-full" />
      ) : recruiters.length === 0 ? (
        <EmptyState
          icon={CheckCircle2}
          title="No pending approvals"
          description="All registered recruiter accounts have been reviewed."
        />
      ) : (
        <div className="space-y-3">
          {recruiters.map((r) => (
            <div key={r.id} className="card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2.5">
                  <h3 className="text-base font-semibold text-slate-900">{r.fullName}</h3>
                  <Badge className={r.approved ? 'bg-emerald-50 text-emerald-700 ring-emerald-200' : 'bg-amber-50 text-amber-700 ring-amber-200'}>
                    {r.approved ? 'Approved' : 'Pending Review'}
                  </Badge>
                </div>
                <p className="text-sm text-slate-600 mt-0.5">{r.designation || 'Recruiter'} at <span className="font-semibold">{r.company?.name || 'No company'}</span></p>
                <p className="text-xs text-slate-500 mt-1">{r.email} · {r.company?.location || '—'} · Registered {formatDate(r.createdAt)}</p>
              </div>
              {!r.approved && (
                <button onClick={() => handleApprove(r)} className="btn-primary shrink-0">
                  <CheckCircle2 className="h-4 w-4" /> Approve Recruiter
                </button>
              )}
            </div>
          ))}
          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </div>
      )}
    </div>
  );
}
