import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, Edit3, ExternalLink, MapPin, Save } from 'lucide-react';
import { recruiterApi } from '../../api/services';
import { extractErrorMessage } from '../../api/client';
import { useToast } from '../../context/ToastContext';
import type { Company, RecruiterProfile } from '../../types';
import { Badge, ErrorBanner, PageHeader, Skeleton } from '../../components/ui';

export function CompanyProfilePage({ editMode = false }: { editMode?: boolean }) {
  const toast = useToast();
  const [recruiter, setRecruiter] = useState<RecruiterProfile | null>(null);
  const [company, setCompany] = useState<Partial<Company>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    recruiterApi
      .profile()
      .then((r) => {
        setRecruiter(r);
        setCompany(r.company || {});
      })
      .catch((err) => setError(extractErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!company.name?.trim()) {
      setError('Company name is required.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      const updated = await recruiterApi.updateCompany({
        name: company.name,
        industry: company.industry,
        companySize: company.companySize,
        website: company.website,
        location: company.location,
        headquarters: company.headquarters,
        description: company.description,
        foundedYear: company.foundedYear ? Number(company.foundedYear) : undefined,
        logoUrl: company.logoUrl,
      });
      setCompany(updated);
      toast.success('Company profile saved!');
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Skeleton className="h-72 w-full" />;
  if (error && !recruiter) return <ErrorBanner message={error} />;

  if (!editMode) {
    return (
      <div className="max-w-4xl space-y-6">
        <PageHeader
          title="Company Profile"
          subtitle="How your organization appears on public job postings."
          breadcrumbs={[{ label: 'Recruiter', to: '/recruiter/dashboard' }, { label: 'Company Profile' }]}
          action={
            <Link to="/recruiter/company/edit" className="btn-primary">
              <Edit3 className="h-4 w-4" /> Edit Company Profile
            </Link>
          }
        />

        <div className="card p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 font-bold text-lg text-slate-700">
                {company.name ? company.name.slice(0, 2).toUpperCase() : <Building2 className="h-7 w-7" />}
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-900">{company.name || 'Company Not Configured'}</h2>
                <p className="text-sm text-blue-600 font-medium">{company.industry || 'Industry not set'}</p>
                <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
                  {company.location && (
                    <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {company.location}</span>
                  )}
                  {company.companySize && <span>{company.companySize}</span>}
                  {company.foundedYear && <span>Founded {company.foundedYear}</span>}
                </div>
              </div>
            </div>
            <Badge className={recruiter?.approved ? 'bg-emerald-50 text-emerald-700 ring-emerald-200' : 'bg-amber-50 text-amber-700 ring-amber-200'}>
              {recruiter?.approved ? 'Approved Recruiter' : 'Pending Approval'}
            </Badge>
          </div>

          <p className="text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-4">
            {company.description || 'Add a compelling company description to attract top talent.'}
          </p>

          {company.website && (
            <a href={company.website} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:underline">
              {company.website} <ExternalLink className="h-4 w-4" />
            </a>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader
        title="Edit Company Profile"
        subtitle="Update your company details visible to candidates."
        breadcrumbs={[
          { label: 'Recruiter', to: '/recruiter/dashboard' },
          { label: 'Company Profile', to: '/recruiter/company' },
          { label: 'Edit' },
        ]}
      />
      <form onSubmit={handleSave} className="card p-6 space-y-4">
        {error && <ErrorBanner message={error} />}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-slate-700 mb-1">Company Name *</label>
            <input required className="input-field" value={company.name || ''} onChange={(e) => setCompany({ ...company, name: e.target.value })} />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Industry</label>
            <input className="input-field" value={company.industry || ''} onChange={(e) => setCompany({ ...company, industry: e.target.value })} placeholder="FinTech, SaaS, Enterprise" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Company Size</label>
            <select className="input-field" value={company.companySize || ''} onChange={(e) => setCompany({ ...company, companySize: e.target.value })}>
              <option value="">Select size</option>
              <option>1-10 employees</option>
              <option>11-50 employees</option>
              <option>51-200 employees</option>
              <option>201-500 employees</option>
              <option>500+ employees</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Primary Location</label>
            <input className="input-field" value={company.location || ''} onChange={(e) => setCompany({ ...company, location: e.target.value })} />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Headquarters</label>
            <input className="input-field" value={company.headquarters || ''} onChange={(e) => setCompany({ ...company, headquarters: e.target.value })} />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Website</label>
            <input className="input-field" value={company.website || ''} onChange={(e) => setCompany({ ...company, website: e.target.value })} placeholder="https://..." />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Founded Year</label>
            <input type="number" className="input-field" value={company.foundedYear || ''} onChange={(e) => setCompany({ ...company, foundedYear: e.target.value ? Number(e.target.value) : undefined })} />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-slate-700 mb-1">About the Company</label>
            <textarea rows={5} className="input-field" value={company.description || ''} onChange={(e) => setCompany({ ...company, description: e.target.value })} />
          </div>
        </div>
        <div className="flex justify-end gap-2.5 pt-2">
          <Link to="/recruiter/company" className="btn-secondary">Cancel</Link>
          <button type="submit" disabled={saving} className="btn-primary">
            <Save className="h-4 w-4" /> {saving ? 'Saving...' : 'Save Company Profile'}
          </button>
        </div>
      </form>
    </div>
  );
}
