import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Briefcase, Building2, CheckCircle2, Users } from 'lucide-react';
import { Bar, BarChart, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { adminApi } from '../../api/services';
import { extractErrorMessage } from '../../api/client';
import { useToast } from '../../context/ToastContext';
import type { AdminDashboard } from '../../types';
import { Badge, ErrorBanner, PageHeader, Skeleton, StatCard } from '../../components/ui';
import { getReportBadgeClass, humanizeEnum } from '../../utils/format';

const COLORS = ['#2563eb', '#4f46e5', '#059669', '#d97706', '#dc2626', '#64748b'];

export function AdminDashboardPage({ analyticsOnly = false }: { analyticsOnly?: boolean }) {
  const toast = useToast();
  const [data, setData] = useState<AdminDashboard | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = () => {
    setLoading(true);
    adminApi
      .dashboard()
      .then(setData)
      .catch((err) => setError(extractErrorMessage(err)))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const handleQuickApprove = async (id: number) => {
    try {
      await adminApi.approveRecruiter(id);
      toast.success('Recruiter approved!');
      load();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-56" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-28" />)}
        </div>
        <Skeleton className="h-64" />
      </div>
    );
  }

  if (error || !data) return <ErrorBanner message={error || 'Unable to load admin metrics.'} />;

  const statusData = Object.entries(data.applicationsByStatus || {}).map(([name, value]) => ({
    name: humanizeEnum(name),
    value,
  }));

  const jobTypeData = Object.entries(data.jobsByType || {})
    .filter(([, v]) => v > 0)
    .map(([name, value]) => ({
      name: humanizeEnum(name),
      value,
    }));

  return (
    <div className="space-y-6">
      <PageHeader
        title={analyticsOnly ? 'Platform Analytics' : 'Admin Dashboard'}
        subtitle="Platform-wide health, approvals, moderation, and hiring pipeline insights."
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Users" value={data.totalUsers} sublabel={`${data.totalCandidates} candidates · ${data.totalRecruiters} recruiters`} icon={Users} />
        <StatCard label="Active Jobs" value={data.activeJobs} sublabel={`${data.totalJobs} total · ${data.totalCompanies} companies`} icon={Briefcase} accent="bg-emerald-50 text-emerald-600" />
        <StatCard label="Pending Approvals" value={data.pendingRecruiters} sublabel="Recruiters awaiting review" icon={CheckCircle2} accent="bg-amber-50 text-amber-600" />
        <StatCard label="Pending Reports" value={data.pendingReports} sublabel={`${data.suspendedUsers} suspended account(s)`} icon={AlertTriangle} accent="bg-red-50 text-red-600" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-5">
          <h2 className="text-base font-semibold text-slate-900 mb-4">Applications by Status</h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={statusData} margin={{ top: 5, right: 10, left: -20, bottom: 25 }}>
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} interval={0} angle={-15} textAnchor="end" />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                <Tooltip />
                <Bar dataKey="value" fill="#2563eb" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-5">
          <h2 className="text-base font-semibold text-slate-900 mb-4">Jobs by Type</h2>
          {jobTypeData.length === 0 ? (
            <p className="text-sm text-slate-500 text-center py-24">No jobs posted yet.</p>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={jobTypeData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={85} label>
                    {jobTypeData.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {!analyticsOnly && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Pending Recruiter Approvals */}
          <div className="card p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900">
                <Building2 className="h-4 w-4 text-blue-600" /> Pending Recruiter Approvals
              </h2>
              <Link to="/admin/approvals" className="text-xs font-semibold text-blue-600 hover:underline">View all →</Link>
            </div>
            {data.pendingRecruiterList.length === 0 ? (
              <p className="text-sm text-slate-500 py-6 text-center">No recruiters waiting for approval.</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {data.pendingRecruiterList.map((r) => (
                  <div key={r.id} className="py-3 flex items-center justify-between gap-3">
                    <div>
                      <div className="text-sm font-semibold text-slate-900">{r.fullName}</div>
                      <div className="text-xs text-slate-500">{r.company?.name} · {r.email}</div>
                    </div>
                    <button onClick={() => handleQuickApprove(r.id)} className="btn-primary !py-1.5 !px-3 !text-xs">
                      Approve
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Pending Job Reports */}
          <div className="card p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900">
                <AlertTriangle className="h-4 w-4 text-red-600" /> Recent Reported Jobs
              </h2>
              <Link to="/admin/reports" className="text-xs font-semibold text-blue-600 hover:underline">Review all →</Link>
            </div>
            {data.recentReports.length === 0 ? (
              <p className="text-sm text-slate-500 py-6 text-center">No pending reports.</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {data.recentReports.map((rep) => (
                  <div key={rep.id} className="py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="truncate text-sm font-semibold text-slate-900">{rep.jobTitle}</div>
                      <div className="text-xs text-slate-500">{rep.reason} · by {rep.reportedByName}</div>
                    </div>
                    <Badge className={getReportBadgeClass(rep.status)}>{humanizeEnum(rep.status)}</Badge>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
