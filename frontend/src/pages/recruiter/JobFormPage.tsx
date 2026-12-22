import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Plus, Save, X } from 'lucide-react';
import { jobsApi } from '../../api/services';
import { extractErrorMessage } from '../../api/client';
import { useToast } from '../../context/ToastContext';
import type { ExperienceLevel, JobStatus, JobType } from '../../types';
import { Badge, ErrorBanner, PageHeader, Skeleton } from '../../components/ui';
import { EXPERIENCE_LEVELS, JOB_TYPES } from '../../utils/format';

interface SkillDraft {
  name: string;
  required: boolean;
}

export function JobFormPage() {
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const toast = useToast();

  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [responsibilities, setResponsibilities] = useState('');
  const [requirements, setRequirements] = useState('');
  const [location, setLocation] = useState('');
  const [remoteAllowed, setRemoteAllowed] = useState(false);
  const [jobType, setJobType] = useState<JobType>('FULL_TIME');
  const [experienceLevel, setExperienceLevel] = useState<ExperienceLevel>('FRESHER');
  const [salaryMin, setSalaryMin] = useState('');
  const [salaryMax, setSalaryMax] = useState('');
  const [openPositions, setOpenPositions] = useState(1);
  const [applicationDeadline, setApplicationDeadline] = useState('');
  const [status, setStatus] = useState<JobStatus>('ACTIVE');

  const [skills, setSkills] = useState<SkillDraft[]>([]);
  const [skillInput, setSkillInput] = useState('');
  const [skillRequired, setSkillRequired] = useState(true);

  useEffect(() => {
    if (!id) return;
    jobsApi
      .getById(Number(id), false)
      .then((job) => {
        setTitle(job.title);
        setDescription(job.description);
        setResponsibilities(job.responsibilities || '');
        setRequirements(job.requirements || '');
        setLocation(job.location);
        setRemoteAllowed(job.remoteAllowed);
        setJobType(job.jobType);
        setExperienceLevel(job.experienceLevel);
        setSalaryMin(job.salaryMin ? String(job.salaryMin) : '');
        setSalaryMax(job.salaryMax ? String(job.salaryMax) : '');
        setOpenPositions(job.openPositions || 1);
        setApplicationDeadline(job.applicationDeadline || '');
        setStatus(job.status);
        setSkills(job.skills.map((s) => ({ name: s.name, required: s.required ?? true })));
      })
      .catch((err) => setError(extractErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [id]);

  const addSkill = () => {
    const trimmed = skillInput.trim();
    if (!trimmed) return;
    if (skills.some((s) => s.name.toLowerCase() === trimmed.toLowerCase())) {
      setSkillInput('');
      return;
    }
    setSkills([...skills, { name: trimmed, required: skillRequired }]);
    setSkillInput('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    const payload = {
      title,
      description,
      responsibilities: responsibilities || null,
      requirements: requirements || null,
      location,
      remoteAllowed,
      jobType,
      experienceLevel,
      salaryMin: salaryMin ? Number(salaryMin) : null,
      salaryMax: salaryMax ? Number(salaryMax) : null,
      currency: 'INR',
      openPositions: Number(openPositions) || 1,
      applicationDeadline: applicationDeadline || null,
      status,
      skills,
    };

    try {
      if (isEdit && id) {
        await jobsApi.update(Number(id), payload);
        toast.success('Job updated successfully!');
      } else {
        await jobsApi.create(payload);
        toast.success('Job published successfully!');
      }
      navigate('/recruiter/jobs');
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Skeleton className="h-96 w-full" />;

  return (
    <div className="max-w-4xl space-y-6">
      <PageHeader
        title={isEdit ? 'Edit Job Posting' : 'Post New Job'}
        subtitle="Specify clear role details and required skills so candidates get accurate match scores."
        breadcrumbs={[
          { label: 'Recruiter', to: '/recruiter/dashboard' },
          { label: 'Manage Jobs', to: '/recruiter/jobs' },
          { label: isEdit ? 'Edit Job' : 'Post New Job' },
        ]}
      />

      <form onSubmit={handleSubmit} className="card p-6 space-y-5">
        {error && <ErrorBanner message={error} />}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-slate-700 mb-1">Job Title *</label>
            <input required className="input-field" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Java Spring Boot Developer" />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Location *</label>
            <input required className="input-field" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Bengaluru, India" />
          </div>

          <div className="flex items-end pb-2.5">
            <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
              <input type="checkbox" checked={remoteAllowed} onChange={(e) => setRemoteAllowed(e.target.checked)} className="h-4 w-4 rounded border-slate-300 text-blue-600" />
              Remote work allowed
            </label>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Job Type *</label>
            <select className="input-field" value={jobType} onChange={(e) => setJobType(e.target.value as JobType)}>
              {JOB_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Experience Level *</label>
            <select className="input-field" value={experienceLevel} onChange={(e) => setExperienceLevel(e.target.value as ExperienceLevel)}>
              {EXPERIENCE_LEVELS.map((l) => <option key={l.value} value={l.value}>{l.label}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Min Annual Salary (INR)</label>
            <input type="number" min={0} className="input-field" value={salaryMin} onChange={(e) => setSalaryMin(e.target.value)} placeholder="600000" />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Max Annual Salary (INR)</label>
            <input type="number" min={0} className="input-field" value={salaryMax} onChange={(e) => setSalaryMax(e.target.value)} placeholder="1000000" />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Open Positions</label>
            <input type="number" min={1} max={500} className="input-field" value={openPositions} onChange={(e) => setOpenPositions(Number(e.target.value))} />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Application Deadline</label>
            <input type="date" className="input-field" value={applicationDeadline} onChange={(e) => setApplicationDeadline(e.target.value)} />
          </div>

          {isEdit && (
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Listing Status</label>
              <select className="input-field" value={status} onChange={(e) => setStatus(e.target.value as JobStatus)}>
                <option value="ACTIVE">Active</option>
                <option value="DRAFT">Draft</option>
                <option value="CLOSED">Closed</option>
              </select>
            </div>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Job Description *</label>
          <textarea required rows={5} className="input-field" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Describe the role, team, and impact (at least 20 characters)..." />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Key Responsibilities</label>
          <textarea rows={3} className="input-field" value={responsibilities} onChange={(e) => setResponsibilities(e.target.value)} />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Requirements</label>
          <textarea rows={3} className="input-field" value={requirements} onChange={(e) => setRequirements(e.target.value)} />
        </div>

        {/* Skills Builder */}
        <div className="border-t border-slate-100 pt-4 space-y-3">
          <label className="block text-sm font-semibold text-slate-900">Required & Preferred Skills</label>
          <div className="flex flex-wrap gap-2">
            {skills.map((s) => (
              <Badge
                key={s.name}
                className={s.required ? 'bg-blue-50 text-blue-700 ring-blue-200 !pr-1.5' : 'bg-slate-100 text-slate-700 ring-slate-200 !pr-1.5'}
              >
                {s.name} ({s.required ? 'Required' : 'Preferred'})
                <button
                  type="button"
                  onClick={() => setSkills(skills.filter((x) => x.name !== s.name))}
                  className="ml-1.5 rounded-full p-0.5 hover:bg-black/10"
                >
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            ))}
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addSkill();
                }
              }}
              className="input-field flex-1"
              placeholder="e.g. Java, Spring Boot, MySQL"
            />
            <select
              value={skillRequired ? 'req' : 'pref'}
              onChange={(e) => setSkillRequired(e.target.value === 'req')}
              className="input-field sm:w-40"
            >
              <option value="req">Required (2×)</option>
              <option value="pref">Preferred (1×)</option>
            </select>
            <button type="button" onClick={addSkill} className="btn-secondary">
              <Plus className="h-4 w-4" /> Add
            </button>
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
          <Link to="/recruiter/jobs" className="btn-secondary">Cancel</Link>
          <button type="submit" disabled={saving} className="btn-primary">
            <Save className="h-4 w-4" />
            {saving ? 'Saving...' : isEdit ? 'Update Job' : 'Publish Job'}
          </button>
        </div>
      </form>
    </div>
  );
}
