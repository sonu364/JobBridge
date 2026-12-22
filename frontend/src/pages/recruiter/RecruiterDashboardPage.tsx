import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, Briefcase, Calendar, CheckCircle2, PlusCircle, Users } from 'lucide-react';
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { recruiterApi } from '../../api/services';
import { extractErrorMessage } from '../../api/client';
import type { RecruiterDashboard } from '../../types';
import { Badge, ErrorBanner, PageHeader, Skeleton, StatCard } from '../../components/ui';
import { formatDateTime, getApplicationBadgeClass, getMatchBadgeClass, humanizeEnum } from '../../utils/format';

export function RecruiterDashboardPage() {
  const [data, setData] = useState<RecruiterDashboard | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    recruiterApi
      .dashboard()
      .then(setData)
      .catch((err) => setError(extractErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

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

  if (error || !data) return <ErrorBanner message={error || 'Unable to load dashboard.'} />;

  const chartData = Object.entries(data.applicantsByStatus || {}).map(([name, count]) => ({
    name: humanizeEnum(name),
    count,
  }));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Recruiter Dashboard"
        subtitle="Manage your open roles, review top applicants, and coordinate interviews."
        action={
          <Link to="/recruiter/jobs/new" className="btn-primary">
            <PlusCircle className="h-4 w-4" /> Post New Job
          </Link>
        }
      />

      {!data.approved && (
        <div className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold">Approval Pending:</span> Your recruiter account is awaiting administrator approval. You can update your company profile now and start publishing jobs once approved.
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Active Jobs" value={data.activeJobs} sublabel={`${data.totalJobs} total posted`} icon={Briefcase} />
        <StatCard label="Total Applicants" value={data.totalApplicants} icon={Users} accent="bg-indigo-50 text-indigo-600" />
        <StatCard label="Shortlisted Pipeline" value={data.shortlistedCount} icon={CheckCircle2} accent="bg-emerald-50 text-emerald-600" />
        <StatCard label="Interviews Scheduled" value={data.interviewsScheduled} icon={Calendar} accent="bg-amber-50 text-amber-600" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card p-5 lg:col-span-2">
          <h2 className="text-base font-semibold text-slate-900 mb-4">Application Pipeline</h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 20 }}>
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} interval={0} angle={-15} textAnchor="end" />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                <Tooltip />
                <Bar dataKey="count" fill="#2563eb" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-slate-900">Upcoming Interviews</h2>
            <Link to="/recruiter/interviews" className="text-xs font-semibold text-blue-600 hover:underline">
              View all →
            </Link>
          </div>
          {data.upcomingInterviews.length === 0 ? (
            <p className="text-sm text-slate-500 py-8 text-center">No interviews scheduled.</p>
          ) : (
            <div className="space-y-3">
              {data.upcomingInterviews.map((iv) => (
                <div key={iv.id} className="rounded-lg border border-slate-200 bg-slate-50/70 p-3">
                  <div className="text-sm font-semibold text-slate-900">{iv.candidateName}</div>
                  <div className="text-xs text-slate-500">{iv.jobTitle}</div>
                  <div className="mt-1.5 text-xs font-medium text-blue-700">{formatDateTime(iv.scheduledAt)}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="card p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-slate-900">Recent Applicants</h2>
          <Link to="/recruiter/applicants" className="text-xs font-semibold text-blue-600 hover:underline">
            Manage all applicants →
          </Link>
        </div>
        {data.recentApplications.length === 0 ? (
          <p className="text-sm text-slate-500 py-6 text-center">No applications received yet.</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {data.recentApplications.map((app) => (
              <div key={app.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <Link to={`/recruiter/candidates/${app.candidateId}`} className="text-sm font-semibold text-slate-900 hover:text-blue-600">
                    {app.candidateName}
                  </Link>
                  <p className="text-xs text-slate-500">Applied for {app.jobTitle}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge className={getMatchBadgeClass(app.matchScore)}>{app.matchScore}% match</Badge>
                  <Badge className={getApplicationBadgeClass(app.status)}>{humanizeEnum(app.status)}</Badge>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
