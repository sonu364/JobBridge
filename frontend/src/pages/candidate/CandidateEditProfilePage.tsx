import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Save, Trash2, X } from 'lucide-react';
import { candidateApi } from '../../api/services';
import { extractErrorMessage } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import type { Skill, SkillProficiency } from '../../types';
import { Badge, ErrorBanner, PageHeader, Skeleton } from '../../components/ui';
import { humanizeEnum, parseJsonArray } from '../../utils/format';

interface EducationEntry {
  degree: string;
  institution: string;
  year: string;
  grade: string;
}

interface ExperienceEntry {
  role: string;
  company: string;
  duration: string;
  description: string;
}

export function CandidateEditProfilePage() {
  const toast = useToast();
  const { refreshUser } = useAuth();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [headline, setHeadline] = useState('');
  const [bio, setBio] = useState('');
  const [location, setLocation] = useState('');
  const [currentTitle, setCurrentTitle] = useState('');
  const [yearsOfExperience, setYearsOfExperience] = useState(0);
  const [expectedSalary, setExpectedSalary] = useState('');
  const [linkedinUrl, setLinkedinUrl] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [portfolioUrl, setPortfolioUrl] = useState('');
  const [openToWork, setOpenToWork] = useState(true);

  const [education, setEducation] = useState<EducationEntry[]>([]);
  const [experience, setExperience] = useState<ExperienceEntry[]>([]);

  const [skills, setSkills] = useState<Skill[]>([]);
  const [newSkillName, setNewSkillName] = useState('');
  const [newSkillProf, setNewSkillProf] = useState<SkillProficiency>('INTERMEDIATE');
  const [addingSkill, setAddingSkill] = useState(false);

  useEffect(() => {
    candidateApi
      .profile()
      .then((p) => {
        setFullName(p.fullName || '');
        setPhone(p.phone || '');
        setHeadline(p.headline || '');
        setBio(p.bio || '');
        setLocation(p.location || '');
        setCurrentTitle(p.currentTitle || '');
        setYearsOfExperience(p.yearsOfExperience || 0);
        setExpectedSalary(p.expectedSalary ? String(p.expectedSalary) : '');
        setLinkedinUrl(p.linkedinUrl || '');
        setGithubUrl(p.githubUrl || '');
        setPortfolioUrl(p.portfolioUrl || '');
        setOpenToWork(p.openToWork);
        setSkills(p.skills || []);
        setEducation(parseJsonArray<EducationEntry>(p.educationDetails));
        setExperience(parseJsonArray<ExperienceEntry>(p.workExperienceDetails));
      })
      .catch((err) => setError(extractErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await candidateApi.updateProfile({
        fullName,
        phone,
        headline,
        bio,
        location,
        currentTitle,
        yearsOfExperience: Number(yearsOfExperience) || 0,
        expectedSalary: expectedSalary ? Number(expectedSalary) : undefined,
        linkedinUrl,
        githubUrl,
        portfolioUrl,
        openToWork,
        educationDetails: JSON.stringify(education.filter((e) => e.degree.trim() || e.institution.trim())),
        workExperienceDetails: JSON.stringify(experience.filter((e) => e.role.trim() || e.company.trim())),
      });
      await refreshUser();
      toast.success('Profile updated successfully!');
      navigate('/candidate/profile');
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleAddSkill = async () => {
    if (!newSkillName.trim()) return;
    setAddingSkill(true);
    try {
      const updated = await candidateApi.addSkill({
        skillName: newSkillName.trim(),
        proficiency: newSkillProf,
      });
      setSkills(updated);
      setNewSkillName('');
      toast.success('Skill added!');
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setAddingSkill(false);
    }
  };

  const handleRemoveSkill = async (skillId: number) => {
    try {
      await candidateApi.removeSkill(skillId);
      setSkills((prev) => prev.filter((s) => s.id !== skillId));
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  if (loading) return <Skeleton className="h-96 w-full" />;

  return (
    <div className="max-w-4xl space-y-6">
      <PageHeader
        title="Edit Candidate Profile"
        subtitle="Keep your skills, education, and experience updated to improve job match scores."
        breadcrumbs={[
          { label: 'Candidate', to: '/candidate/dashboard' },
          { label: 'Profile', to: '/candidate/profile' },
          { label: 'Edit' },
        ]}
      />

      {error && <ErrorBanner message={error} />}

      {/* Skills Card (instant API persistence) */}
      <div className="card p-6 space-y-4">
        <h2 className="text-base font-semibold text-slate-900">Technical Skills</h2>
        <div className="flex flex-wrap gap-2">
          {skills.map((s) => (
            <Badge key={s.id} className="bg-blue-50 text-blue-700 ring-blue-200 !pr-1.5">
              {s.name} · {humanizeEnum(s.proficiency)}
              <button
                type="button"
                onClick={() => handleRemoveSkill(s.id)}
                className="ml-1.5 rounded-full p-0.5 hover:bg-blue-200/70"
                aria-label={`Remove ${s.name}`}
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ))}
        </div>
        <div className="flex flex-col sm:flex-row gap-2.5">
          <input
            value={newSkillName}
            onChange={(e) => setNewSkillName(e.target.value)}
            className="input-field flex-1"
            placeholder="e.g. Spring Boot, React, MySQL"
          />
          <select
            value={newSkillProf}
            onChange={(e) => setNewSkillProf(e.target.value as SkillProficiency)}
            className="input-field sm:w-44"
          >
            <option value="BEGINNER">Beginner</option>
            <option value="INTERMEDIATE">Intermediate</option>
            <option value="ADVANCED">Advanced</option>
            <option value="EXPERT">Expert</option>
          </select>
          <button type="button" onClick={handleAddSkill} disabled={addingSkill} className="btn-secondary">
            <Plus className="h-4 w-4" /> Add Skill
          </button>
        </div>
      </div>

      {/* Main Profile Form */}
      <form onSubmit={handleSave} className="space-y-6">
        <div className="card p-6 space-y-4">
          <h2 className="text-base font-semibold text-slate-900">Personal Details</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
              <input value={fullName} onChange={(e) => setFullName(e.target.value)} className="input-field" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Phone</label>
              <input value={phone} onChange={(e) => setPhone(e.target.value)} className="input-field" />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">Professional Headline</label>
              <input value={headline} onChange={(e) => setHeadline(e.target.value)} className="input-field" placeholder="Java Full Stack Developer | Spring Boot, React & MySQL" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Current Title</label>
              <input value={currentTitle} onChange={(e) => setCurrentTitle(e.target.value)} className="input-field" placeholder="Junior Software Engineer" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Location</label>
              <input value={location} onChange={(e) => setLocation(e.target.value)} className="input-field" placeholder="Bengaluru, India" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Years of Experience</label>
              <input type="number" min={0} max={50} value={yearsOfExperience} onChange={(e) => setYearsOfExperience(Number(e.target.value))} className="input-field" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Expected Annual Salary (INR)</label>
              <input type="number" min={0} value={expectedSalary} onChange={(e) => setExpectedSalary(e.target.value)} className="input-field" placeholder="800000" />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">Bio / Summary</label>
              <textarea rows={4} value={bio} onChange={(e) => setBio(e.target.value)} className="input-field" placeholder="Tell recruiters about your strengths and career goals..." />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">LinkedIn URL</label>
              <input value={linkedinUrl} onChange={(e) => setLinkedinUrl(e.target.value)} className="input-field" placeholder="https://linkedin.com/in/..." />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">GitHub URL</label>
              <input value={githubUrl} onChange={(e) => setGithubUrl(e.target.value)} className="input-field" placeholder="https://github.com/..." />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Portfolio URL</label>
              <input value={portfolioUrl} onChange={(e) => setPortfolioUrl(e.target.value)} className="input-field" placeholder="https://yourportfolio.dev" />
            </div>
            <div className="flex items-end pb-2">
              <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                <input type="checkbox" checked={openToWork} onChange={(e) => setOpenToWork(e.target.checked)} className="h-4 w-4 rounded border-slate-300 text-blue-600" />
                Open to new opportunities
              </label>
            </div>
          </div>
        </div>

        {/* Work Experience */}
        <div className="card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">Work Experience</h2>
            <button
              type="button"
              onClick={() => setExperience([...experience, { role: '', company: '', duration: '', description: '' }])}
              className="btn-secondary !py-1.5 !px-3"
            >
              <Plus className="h-4 w-4" /> Add Experience
            </button>
          </div>
          {experience.map((exp, idx) => (
            <div key={idx} className="rounded-lg border border-slate-200 p-4 space-y-3 bg-slate-50/40">
              <div className="flex justify-end">
                <button type="button" onClick={() => setExperience(experience.filter((_, i) => i !== idx))} className="text-xs text-red-600 hover:underline inline-flex items-center gap-1">
                  <Trash2 className="h-3.5 w-3.5" /> Remove
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input className="input-field" placeholder="Role / Title" value={exp.role} onChange={(e) => {
                  const next = [...experience]; next[idx].role = e.target.value; setExperience(next);
                }} />
                <input className="input-field" placeholder="Company" value={exp.company} onChange={(e) => {
                  const next = [...experience]; next[idx].company = e.target.value; setExperience(next);
                }} />
                <input className="input-field" placeholder="Duration (e.g. 2024–2025)" value={exp.duration} onChange={(e) => {
                  const next = [...experience]; next[idx].duration = e.target.value; setExperience(next);
                }} />
              </div>
              <textarea rows={2} className="input-field" placeholder="Key contributions..." value={exp.description} onChange={(e) => {
                const next = [...experience]; next[idx].description = e.target.value; setExperience(next);
              }} />
            </div>
          ))}
        </div>

        {/* Education */}
        <div className="card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">Education</h2>
            <button
              type="button"
              onClick={() => setEducation([...education, { degree: '', institution: '', year: '', grade: '' }])}
              className="btn-secondary !py-1.5 !px-3"
            >
              <Plus className="h-4 w-4" /> Add Education
            </button>
          </div>
          {education.map((edu, idx) => (
            <div key={idx} className="rounded-lg border border-slate-200 p-4 space-y-3 bg-slate-50/40">
              <div className="flex justify-end">
                <button type="button" onClick={() => setEducation(education.filter((_, i) => i !== idx))} className="text-xs text-red-600 hover:underline inline-flex items-center gap-1">
                  <Trash2 className="h-3.5 w-3.5" /> Remove
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input className="input-field" placeholder="Degree (e.g. B.Tech CS)" value={edu.degree} onChange={(e) => {
                  const next = [...education]; next[idx].degree = e.target.value; setEducation(next);
                }} />
                <input className="input-field" placeholder="Institution" value={edu.institution} onChange={(e) => {
                  const next = [...education]; next[idx].institution = e.target.value; setEducation(next);
                }} />
                <input className="input-field" placeholder="Graduation Year" value={edu.year} onChange={(e) => {
                  const next = [...education]; next[idx].year = e.target.value; setEducation(next);
                }} />
                <input className="input-field" placeholder="Grade / CGPA" value={edu.grade} onChange={(e) => {
                  const next = [...education]; next[idx].grade = e.target.value; setEducation(next);
                }} />
              </div>
            </div>
          ))}
        </div>

        <div className="flex justify-end gap-3">
          <button type="button" onClick={() => navigate('/candidate/profile')} className="btn-secondary">
            Cancel
          </button>
          <button type="submit" disabled={saving} className="btn-primary">
            <Save className="h-4 w-4" />
            {saving ? 'Saving...' : 'Save Profile'}
          </button>
        </div>
      </form>
    </div>
  );
}
