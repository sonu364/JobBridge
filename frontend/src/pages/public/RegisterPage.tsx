import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Briefcase, User as UserIcon } from 'lucide-react';
import { authApi } from '../../api/services';
import { extractErrorMessage } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { ErrorBanner, LogoMark } from '../../components/ui';

const schema = z.object({
  fullName: z.string().min(2, 'Full name is required'),
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  phone: z.string().optional(),
  location: z.string().optional(),
  headline: z.string().optional(),
  companyName: z.string().optional(),
  industry: z.string().optional(),
  designation: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

export function RegisterPage() {
  const [searchParams] = useSearchParams();
  const initialRole = searchParams.get('role') === 'RECRUITER' ? 'RECRUITER' : 'CANDIDATE';
  const [role, setRole] = useState<'CANDIDATE' | 'RECRUITER'>(initialRole);
  const [error, setError] = useState('');
  const { setSession, getDashboardPath } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const onSubmit = async (values: FormValues) => {
    setError('');
    try {
      if (role === 'CANDIDATE') {
        const auth = await authApi.registerCandidate({
          fullName: values.fullName,
          email: values.email,
          password: values.password,
          phone: values.phone,
          location: values.location,
          headline: values.headline,
        });
        setSession(auth);
        toast.success('Welcome to JobBridge! Your candidate account is ready.');
        navigate(getDashboardPath('CANDIDATE'));
      } else {
        if (!values.companyName?.trim()) {
          setError('Company name is required for recruiter accounts.');
          return;
        }
        const auth = await authApi.registerRecruiter({
          fullName: values.fullName,
          email: values.email,
          password: values.password,
          phone: values.phone,
          companyName: values.companyName,
          industry: values.industry,
          companyLocation: values.location,
          designation: values.designation,
        });
        setSession(auth);
        toast.success('Recruiter account created! Pending admin approval to publish jobs.');
        navigate(getDashboardPath('RECRUITER'));
      }
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-10rem)] max-w-lg flex-col justify-center px-4 py-12">
      <div className="card p-7">
        <div className="text-center mb-6">
          <div className="flex justify-center mb-3">
            <LogoMark />
          </div>
          <h1 className="text-xl font-bold text-slate-900">Create your JobBridge account</h1>
          <p className="mt-1 text-sm text-slate-500">Choose how you’d like to use the platform</p>
        </div>

        {/* Role Selector */}
        <div className="grid grid-cols-2 gap-3 mb-6">
          <button
            type="button"
            onClick={() => setRole('CANDIDATE')}
            className={`flex items-center justify-center gap-2 rounded-lg border px-4 py-3 text-sm font-semibold transition-colors cursor-pointer ${
              role === 'CANDIDATE'
                ? 'border-blue-600 bg-blue-50 text-blue-700'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            <UserIcon className="h-4 w-4" /> Candidate
          </button>
          <button
            type="button"
            onClick={() => setRole('RECRUITER')}
            className={`flex items-center justify-center gap-2 rounded-lg border px-4 py-3 text-sm font-semibold transition-colors cursor-pointer ${
              role === 'RECRUITER'
                ? 'border-blue-600 bg-blue-50 text-blue-700'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Briefcase className="h-4 w-4" /> Recruiter
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {error && <ErrorBanner message={error} />}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1" htmlFor="reg-name">Full Name</label>
              <input id="reg-name" {...register('fullName')} className="input-field" placeholder="Rohit Sawase" />
              {errors.fullName && <p className="mt-1 text-xs text-red-600">{errors.fullName.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1" htmlFor="reg-phone">Phone</label>
              <input id="reg-phone" {...register('phone')} className="input-field" placeholder="+91 94210 68374" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1" htmlFor="reg-email">Email Address</label>
            <input id="reg-email" type="email" {...register('email')} className="input-field" placeholder="you@example.com" />
            {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1" htmlFor="reg-password">Password</label>
            <input id="reg-password" type="password" {...register('password')} className="input-field" placeholder="At least 8 characters" />
            {errors.password && <p className="mt-1 text-xs text-red-600">{errors.password.message}</p>}
          </div>

          {role === 'CANDIDATE' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1" htmlFor="reg-headline">Headline</label>
                <input id="reg-headline" {...register('headline')} className="input-field" placeholder="Java Developer" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1" htmlFor="reg-loc">Location</label>
                <input id="reg-loc" {...register('location')} className="input-field" placeholder="Bengaluru, India" />
              </div>
            </div>
          ) : (
            <div className="space-y-4 pt-1 border-t border-slate-100">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1" htmlFor="reg-company">Company Name *</label>
                  <input id="reg-company" {...register('companyName')} className="input-field" placeholder="Acme Tech Pvt Ltd" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1" htmlFor="reg-industry">Industry</label>
                  <input id="reg-industry" {...register('industry')} className="input-field" placeholder="SaaS / FinTech" />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1" htmlFor="reg-desig">Designation</label>
                  <input id="reg-desig" {...register('designation')} className="input-field" placeholder="Technical Recruiter" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1" htmlFor="reg-cloc">Company Location</label>
                  <input id="reg-cloc" {...register('location')} className="input-field" placeholder="Hyderabad, India" />
                </div>
              </div>
              <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                New recruiter accounts require administrator approval before publishing job listings.
              </p>
            </div>
          )}

          <button type="submit" disabled={isSubmitting} className="btn-primary w-full !py-2.5">
            {isSubmitting ? 'Creating account...' : `Create ${role === 'CANDIDATE' ? 'Candidate' : 'Recruiter'} Account`}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-blue-600 hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
