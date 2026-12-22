import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Bookmark,
  BookmarkCheck,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  Flag,
  MapPin,
  Sparkles,
  Users,
  XCircle,
} from 'lucide-react';
import { applicationsApi, candidateApi, jobsApi, resumesApi } from '../../api/services';
import { extractErrorMessage } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import type { Job, Resume } from '../../types';
import { Badge, Breadcrumbs, ErrorBanner, Modal, Skeleton } from '../../components/ui';
import { formatDate, formatSalary, getMatchBadgeClass, humanizeEnum } from '../../utils/format';

export function JobDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const { user, isAuthenticated } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [applyOpen, setApplyOpen] = useState(false);
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [selectedResumeId, setSelectedResumeId] = useState<string>('');
  const [coverLetter, setCoverLetter] = useState('');
  const [applying, setApplying] = useState(false);

  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('Misleading job description');
  const [reportDescription, setReportDescription] = useState('');
  const [reporting, setReporting] = useState(false);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    jobsApi
      .getById(Number(id), true)
      .then(setJob)
      .catch((err) => setError(extractErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [id]);

  const openApplyModal = async () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/jobs/${id}` } });
      return;
    }
    if (user?.role !== 'CANDIDATE') {
      toast.info('Only candidate accounts can apply for jobs.');
      return;
    }
    try {
      const list = await resumesApi.list();
      setResumes(list);
      const primary = list.find((r) => r.primary) || list[0];
      if (primary) setSelectedResumeId(String(primary.id));
    } catch {
      // Allow applying without a resume if candidate has none uploaded yet
    }
    setApplyOpen(true);
  };

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!job) return;
    setApplying(true);
    try {
      await applicationsApi.apply({
        jobId: job.id,
        resumeId: selectedResumeId ? Number(selectedResumeId) : undefined,
        coverLetter: coverLetter.trim() || undefined,
      });
      setJob({ ...job, alreadyApplied: true, applicantsCount: job.applicantsCount + 1 });
      setApplyOpen(false);
      setCoverLetter('');
      toast.success('Application submitted successfully!');
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setApplying(false);
    }
  };

  const handleToggleSave = async () => {
    if (!job) return;
    if (!isAuthenticated || user?.role !== 'CANDIDATE') {
      toast.info('Sign in as a candidate to save jobs.');
      return;
    }
    try {
      if (job.saved) {
        await candidateApi.unsaveJob(job.id);
        setJob({ ...job, saved: false });
        toast.success('Job removed from saved list.');
      } else {
        await candidateApi.saveJob(job.id);
        setJob({ ...job, saved: true });
        toast.success('Job saved!');
      }
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  const handleReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!job) return;
    setReporting(true);
    try {
      const res = await jobsApi.report(job.id, {
        reason: reportReason,
        description: reportDescription.trim() || undefined,
      });
      toast.success(res.message);
      setReportOpen(false);
      setReportDescription('');
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setReporting(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-10 space-y-4">
        <Skeleton className="h-6 w-48" />
        <Skeleton className="h-44 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 space-y-4">
        <ErrorBanner message={error || 'Job listing not found.'} />
        <Link to="/jobs" className="btn-secondary">← Back to Browse Jobs</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <Breadcrumbs
        items={[
          { label: 'Home', to: '/' },
          { label: 'Browse Jobs', to: '/jobs' },
          { label: job.title },
        ]}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Main Job Details */}
        <div className="lg:col-span-2 space-y-6">
          <div className="card p-6">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="flex items-start gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 font-bold text-slate-700">
                  {job.company?.name ? job.company.name.slice(0, 2).toUpperCase() : <Building2 className="h-6 w-6" />}
                </div>
                <div>
                  <h1 className="text-2xl font-bold tracking-tight text-slate-900">{job.title}</h1>
                  <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-600">
                    <span className="font-semibold text-slate-900">{job.company?.name}</span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-4 w-4 text-slate-400" />
                      {job.location}
                      {job.remoteAllowed && ' (Remote Allowed)'}
                    </span>
                  </div>
                </div>
              </div>
              {job.matchScore !== undefined && (
                <Badge className={`${getMatchBadgeClass(job.matchScore, job.matchLevel)} !text-sm !px-3 !py-1`}>
                  <Sparkles className="mr-1.5 h-3.5 w-3.5" />
                  {job.matchScore}% Skill Match
                </Badge>
              )}
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              <Badge className="bg-slate-100 text-slate-700 ring-slate-200">
                <Briefcase className="mr-1 h-3 w-3" /> {humanizeEnum(job.jobType)}
              </Badge>
              <Badge className="bg-slate-100 text-slate-700 ring-slate-200">{humanizeEnum(job.experienceLevel)}</Badge>
              <Badge className="bg-emerald-50 text-emerald-700 ring-emerald-200">
                {formatSalary(job.salaryMin, job.salaryMax, job.currency)}
              </Badge>
              <Badge className="bg-slate-100 text-slate-700 ring-slate-200">
                <Users className="mr-1 h-3 w-3" /> {job.openPositions} Opening{job.openPositions > 1 ? 's' : ''}
              </Badge>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-5">
              {job.alreadyApplied ? (
                <button disabled className="btn-primary !bg-emerald-600 !opacity-100">
                  <CheckCircle2 className="h-4 w-4" /> Already Applied
                </button>
              ) : (
                <button onClick={openApplyModal} className="btn-primary !px-6">
                  Apply Now
                </button>
              )}
              {user?.role === 'CANDIDATE' && (
                <button onClick={handleToggleSave} className="btn-secondary">
                  {job.saved ? (
                    <>
                      <BookmarkCheck className="h-4 w-4 text-blue-600" /> Saved
                    </>
                  ) : (
                    <>
                      <Bookmark className="h-4 w-4" /> Save Job
                    </>
                  )}
                </button>
              )}
              {isAuthenticated && (
                <button
                  onClick={() => setReportOpen(true)}
                  className="ml-auto inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-red-600 cursor-pointer"
                >
                  <Flag className="h-3.5 w-3.5" /> Report Job
                </button>
              )}
            </div>
          </div>

          {/* Skill Match Breakdown for logged-in candidates */}
          {user?.role === 'CANDIDATE' && job.matchScore !== undefined && (
            <div className="card p-6">
              <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900 mb-3">
                <Sparkles className="h-4 w-4 text-blue-600" /> Skill Match Analysis
              </h2>
              <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden mb-4">
                <div
                  className="h-full bg-blue-600 rounded-full transition-all"
                  style={{ width: `${job.matchScore}%` }}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div>
                  <h3 className="font-medium text-emerald-700 mb-2 flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4" /> Matched Skills ({job.matchedSkills?.length || 0})
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {job.matchedSkills && job.matchedSkills.length > 0 ? (
                      job.matchedSkills.map((s) => (
                        <Badge key={s} className="bg-emerald-50 text-emerald-700 ring-emerald-200">{s}</Badge>
                      ))
                    ) : (
                      <span className="text-slate-500 text-xs">No matching skills yet — update your profile!</span>
                    )}
                  </div>
                </div>
                <div>
                  <h3 className="font-medium text-slate-700 mb-2 flex items-center gap-1.5">
                    <XCircle className="h-4 w-4 text-amber-500" /> Missing Skills ({job.missingSkills?.length || 0})
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {job.missingSkills && job.missingSkills.length > 0 ? (
                      job.missingSkills.map((s) => (
                        <Badge key={s} className="bg-amber-50 text-amber-700 ring-amber-200">{s}</Badge>
                      ))
                    ) : (
                      <span className="text-emerald-700 text-xs">You match every listed skill!</span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Description */}
          <div className="card p-6 space-y-6">
            <section>
              <h2 className="text-base font-semibold text-slate-900 mb-2">Job Description</h2>
              <p className="text-sm text-slate-600 whitespace-pre-line leading-relaxed">{job.description}</p>
            </section>
            {job.responsibilities && (
              <section>
                <h2 className="text-base font-semibold text-slate-900 mb-2">Key Responsibilities</h2>
                <p className="text-sm text-slate-600 whitespace-pre-line leading-relaxed">{job.responsibilities}</p>
              </section>
            )}
            {job.requirements && (
              <section>
                <h2 className="text-base font-semibold text-slate-900 mb-2">Requirements</h2>
                <p className="text-sm text-slate-600 whitespace-pre-line leading-relaxed">{job.requirements}</p>
              </section>
            )}
            {job.skills && job.skills.length > 0 && (
              <section>
                <h2 className="text-base font-semibold text-slate-900 mb-2.5">Skills</h2>
                <div className="flex flex-wrap gap-2">
                  {job.skills.map((s) => (
                    <Badge
                      key={s.id}
                      className={
                        s.required
                          ? 'bg-blue-50 text-blue-700 ring-blue-200'
                          : 'bg-slate-100 text-slate-600 ring-slate-200'
                      }
                    >
                      {s.name} {s.required ? '(Required)' : '(Preferred)'}
                    </Badge>
                  ))}
                </div>
              </section>
            )}
          </div>
        </div>

        {/* Right Sidebar */}
        <aside className="space-y-6">
          <div className="card p-5 space-y-3 text-sm">
            <h2 className="text-sm font-semibold text-slate-900">Job Overview</h2>
            <div className="flex items-center justify-between text-slate-600">
              <span className="inline-flex items-center gap-1.5"><Clock className="h-4 w-4 text-slate-400" /> Posted</span>
              <span className="font-medium text-slate-900">{formatDate(job.createdAt)}</span>
            </div>
            {job.applicationDeadline && (
              <div className="flex items-center justify-between text-slate-600">
                <span className="inline-flex items-center gap-1.5"><Calendar className="h-4 w-4 text-slate-400" /> Deadline</span>
                <span className="font-medium text-slate-900">{formatDate(job.applicationDeadline)}</span>
              </div>
            )}
            <div className="flex items-center justify-between text-slate-600">
              <span>Applicants</span>
              <span className="font-medium text-slate-900">{job.applicantsCount}</span>
            </div>
            <div className="flex items-center justify-between text-slate-600">
              <span>Views</span>
              <span className="font-medium text-slate-900">{job.viewsCount}</span>
            </div>
          </div>

          {job.company && (
            <div className="card p-5 space-y-3 text-sm">
              <h2 className="text-sm font-semibold text-slate-900">About {job.company.name}</h2>
              {job.company.industry && <p className="text-xs font-medium text-blue-600">{job.company.industry}</p>}
              <p className="text-slate-600 leading-relaxed">
                {job.company.description || 'Verified hiring company on JobBridge.'}
              </p>
              <div className="space-y-1.5 pt-2 border-t border-slate-100 text-xs text-slate-500">
                {job.company.companySize && <div>Size: {job.company.companySize}</div>}
                {job.company.location && <div>Location: {job.company.location}</div>}
                {job.company.foundedYear && <div>Founded: {job.company.foundedYear}</div>}
              </div>
              {job.company.website && (
                <a
                  href={job.company.website}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:underline pt-1"
                >
                  Visit Website <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          )}
        </aside>
      </div>

      {/* Apply Modal */}
      <Modal open={applyOpen} title={`Apply for ${job.title}`} onClose={() => setApplyOpen(false)}>
        <form onSubmit={handleApply} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1" htmlFor="apply-resume">
              Select Resume (PDF)
            </label>
            {resumes.length > 0 ? (
              <select
                id="apply-resume"
                value={selectedResumeId}
                onChange={(e) => setSelectedResumeId(e.target.value)}
                className="input-field"
              >
                {resumes.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.originalFileName} {r.primary ? '(Primary)' : ''}
                  </option>
                ))}
              </select>
            ) : (
              <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg p-3">
                You haven’t uploaded a resume yet. You can still apply now or{' '}
                <Link to="/candidate/resumes" className="font-semibold underline">
                  upload a PDF resume first
                </Link>
                .
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1" htmlFor="apply-cover">
              Cover Letter (Optional)
            </label>
            <textarea
              id="apply-cover"
              rows={5}
              value={coverLetter}
              onChange={(e) => setCoverLetter(e.target.value)}
              className="input-field"
              placeholder="Briefly share why you are a great fit for this role..."
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <button type="button" onClick={() => setApplyOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={applying} className="btn-primary">
              {applying ? 'Submitting...' : 'Submit Application'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Report Modal */}
      <Modal open={reportOpen} title="Report Job Posting" onClose={() => setReportOpen(false)}>
        <form onSubmit={handleReport} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1" htmlFor="report-reason">
              Reason
            </label>
            <select
              id="report-reason"
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
              className="input-field"
            >
              <option>Misleading job description</option>
              <option>Spam or fraudulent posting</option>
              <option>Unclear compensation structure</option>
              <option>Inappropriate content</option>
              <option>Expired or duplicate listing</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1" htmlFor="report-desc">
              Additional Details
            </label>
            <textarea
              id="report-desc"
              rows={4}
              value={reportDescription}
              onChange={(e) => setReportDescription(e.target.value)}
              className="input-field"
              placeholder="Provide any context to help our team review this posting..."
            />
          </div>
          <div className="flex justify-end gap-2.5">
            <button type="button" onClick={() => setReportOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={reporting} className="btn-danger">
              {reporting ? 'Submitting...' : 'Submit Report'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
