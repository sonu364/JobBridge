import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Mail, MapPin, Phone, Send, CheckCircle2 } from 'lucide-react';
import { authApi } from '../../api/services';
import { extractErrorMessage } from '../../api/client';
import { useToast } from '../../context/ToastContext';
import { ErrorBanner, PageHeader } from '../../components/ui';

const schema = z.object({
  name: z.string().min(2, 'Please enter your name'),
  email: z.string().email('Enter a valid email address'),
  subject: z.string().min(3, 'Please enter a subject'),
  message: z.string().min(10, 'Message must be at least 10 characters'),
});

type FormValues = z.infer<typeof schema>;

export function ContactPage() {
  const toast = useToast();
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const onSubmit = async (values: FormValues) => {
    setError('');
    try {
      const res = await authApi.contact(values);
      toast.success(res.message);
      setSubmitted(true);
      reset();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <PageHeader
        title="Contact Us"
        subtitle="Have a question about JobBridge, recruiter onboarding, or technical support? Send us a message."
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Contact Us' }]}
      />

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <div className="space-y-4">
          {[
            { icon: Mail, title: 'Email', value: 'support@jobbridge.dev' },
            { icon: Phone, title: 'Phone', value: '+91 80 4123 4567' },
            { icon: MapPin, title: 'Headquarters', value: 'Bengaluru, Karnataka, India' },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="card p-5 flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">{item.title}</h3>
                  <p className="text-sm text-slate-600 mt-0.5">{item.value}</p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="card p-6 md:col-span-2">
          {submitted ? (
            <div className="py-10 text-center">
              <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600 mb-3" />
              <h3 className="text-lg font-semibold text-slate-900">Message sent!</h3>
              <p className="mt-1 text-sm text-slate-500">Our support team will get back to you within 1 business day.</p>
              <button onClick={() => setSubmitted(false)} className="btn-secondary mt-5">
                Send another message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {error && <ErrorBanner message={error} />}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1" htmlFor="contact-name">
                    Full Name
                  </label>
                  <input id="contact-name" {...register('name')} className="input-field" placeholder="Rohit Sawase" />
                  {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1" htmlFor="contact-email">
                    Email Address
                  </label>
                  <input id="contact-email" type="email" {...register('email')} className="input-field" placeholder="you@example.com" />
                  {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1" htmlFor="contact-subject">
                  Subject
                </label>
                <input id="contact-subject" {...register('subject')} className="input-field" placeholder="How can we help?" />
                {errors.subject && <p className="mt-1 text-xs text-red-600">{errors.subject.message}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1" htmlFor="contact-message">
                  Message
                </label>
                <textarea id="contact-message" rows={5} {...register('message')} className="input-field" placeholder="Write your message here..." />
                {errors.message && <p className="mt-1 text-xs text-red-600">{errors.message.message}</p>}
              </div>

              <button type="submit" disabled={isSubmitting} className="btn-primary">
                <Send className="h-4 w-4" />
                {isSubmitting ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
