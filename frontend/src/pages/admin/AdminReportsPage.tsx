import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle } from 'lucide-react';
import { adminApi } from '../../api/services';
import { extractErrorMessage } from '../../api/client';
import { useToast } from '../../context/ToastContext';
import type { ReportedJob, ReportStatus } from '../../types';
import { Badge, EmptyState, ErrorBanner, Modal, PageHeader, Pagination, Skeleton } from '../../components/ui';
import { formatDateTime, getReportBadgeClass, humanizeEnum } from '../../utils/format';

export function AdminReportsPage() {
  const toast = useToast();
  const [reports, setReports] = useState<ReportedJob[]>([]);
  const [status, setStatus] = useState<ReportStatus | ''>('');
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [selected, setSelected] = useState<ReportedJob | null>(null);
  const [nextStatus, setNextStatus] = useState<ReportStatus>('RESOLVED');
  const [adminNotes, setAdminNotes] = useState('');
  const [removeJob, setRemoveJob] = useState(false);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminApi.reports(status, page, 10);
      setReports(res.content);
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

  const handleResolve = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setSaving(true);
    try {
      await adminApi.resolveReport(selected.id, { status: nextStatus, adminNotes, removeJob });
      toast.success('Report updated.');
      setSelected(null);
      setAdminNotes('');
      setRemoveJob(false);
      load();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reported Jobs"
        subtitle="Review community reports and take moderation action where needed."
        breadcrumbs={[{ label: 'Admin', to: '/admin/dashboard' }, { label: 'Reported Jobs' }]}
        action={
          <select value={status} onChange={(e) => { setStatus(e.target.value as ReportStatus | ''); setPage(0); }} className="input-field !w-44">
            <option value="">All Reports</option>
            <option value="PENDING">Pending</option>
            <option value="REVIEWED">Reviewed</option>
            <option value="RESOLVED">Resolved</option>
            <option value="DISMISSED">Dismissed</option>
          </select>
        }
      />

      {error && <ErrorBanner message={error} />}

      {loading ? (
        <Skeleton className="h-48 w-full" />
      ) : reports.length === 0 ? (
        <EmptyState icon={AlertTriangle} title="No reports found" description="There are no reported jobs matching this filter." />
      ) : (
        <div className="space-y-3">
          {reports.map((rep) => (
            <div key={rep.id} className="card p-5 space-y-2">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <Link to={`/jobs/${rep.jobId}`} className="text-base font-semibold text-slate-900 hover:text-blue-600">
                    {rep.jobTitle}
                  </Link>
                  <p className="text-xs text-slate-500">
                    {rep.companyName} · Reported by {rep.reportedByName} ({rep.reportedByEmail}) on {formatDateTime(rep.createdAt)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge className={getReportBadgeClass(rep.status)}>{humanizeEnum(rep.status)}</Badge>
                  <button
                    onClick={() => { setSelected(rep); setNextStatus('RESOLVED'); setAdminNotes(rep.adminNotes || ''); }}
                    className="btn-secondary !py-1 !px-3 !text-xs"
                  >
                    Review
                  </button>
                </div>
              </div>
              <div className="text-sm font-medium text-red-700">Reason: {rep.reason}</div>
              {rep.description && <p className="text-sm text-slate-600">{rep.description}</p>}
              {rep.adminNotes && (
                <p className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded p-2">
                  <span className="font-semibold">Admin Notes:</span> {rep.adminNotes}
                </p>
              )}
            </div>
          ))}
          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </div>
      )}

      <Modal open={!!selected} title={`Review Report — ${selected?.jobTitle}`} onClose={() => setSelected(null)}>
        <form onSubmit={handleResolve} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Resolution Status</label>
            <select value={nextStatus} onChange={(e) => setNextStatus(e.target.value as ReportStatus)} className="input-field">
              <option value="REVIEWED">Reviewed</option>
              <option value="RESOLVED">Resolved</option>
              <option value="DISMISSED">Dismissed</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Admin Notes</label>
            <textarea rows={3} value={adminNotes} onChange={(e) => setAdminNotes(e.target.value)} className="input-field" placeholder="Summary of decision and action taken..." />
          </div>
          <label className="flex items-center gap-2 text-sm text-red-700 cursor-pointer">
            <input type="checkbox" checked={removeJob} onChange={(e) => setRemoveJob(e.target.checked)} className="h-4 w-4 rounded border-red-300 text-red-600" />
            Also remove this job listing from the public board
          </label>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setSelected(null)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary">{saving ? 'Saving...' : 'Save Decision'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
