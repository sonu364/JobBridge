import { Link } from 'react-router-dom';
import { Award, CheckCircle2, Shield, Target } from 'lucide-react';
import { PageHeader } from '../../components/ui';

export function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <PageHeader
        title="About JobBridge"
        subtitle="A clean, transparent recruitment platform connecting skilled talent with verified hiring teams."
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'About Us' }]}
      />

      <div className="card p-8 space-y-6">
        <p className="text-base text-slate-600 leading-relaxed">
          JobBridge was built around a simple belief: hiring shouldn’t feel like sending resumes into a black hole. Candidates deserve clear skill requirements, honest status updates, and reliable interview scheduling. Recruiters deserve a clean workspace to publish vacancies, review qualified applicants, and move fast without spreadsheet sprawl.
        </p>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3 pt-4 border-t border-slate-100">
          {[
            { icon: Target, title: 'Mission', text: 'Make early-career and experienced technical hiring transparent, structured, and merit-driven.' },
            { icon: Shield, title: 'Trust & Safety', text: 'Every recruiter account is reviewed by platform admins, and reported listings are moderated promptly.' },
            { icon: Award, title: 'Engineering Quality', text: 'Powered by Java 21, Spring Boot 3, Spring Security JWT, MySQL 8, React, and TypeScript.' },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title}>
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600 mb-3">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="font-semibold text-slate-900">{item.title}</h3>
                <p className="mt-1.5 text-sm text-slate-600">{item.text}</p>
              </div>
            );
          })}
        </div>

        <div className="pt-6 border-t border-slate-100">
          <h3 className="text-lg font-semibold text-slate-900 mb-3">How JobBridge works</h3>
          <ul className="space-y-2.5 text-sm text-slate-600">
            {[
              'Candidates build a rich profile with skills, education, experience, and PDF resumes.',
              'Our Java skill matcher scores every active job based on required (2x weight) and preferred (1x weight) skills.',
              'Duplicate applications are blocked at both the service and database constraint levels.',
              'Recruiters shortlist applicants, leave structured notes, and schedule online or in-person interviews.',
              'Administrators oversee recruiter approvals, user status, job moderation, and platform analytics.',
            ].map((point) => (
              <li key={point} className="flex items-start gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-wrap gap-3 pt-4">
          <Link to="/jobs" className="btn-primary">Browse Open Roles</Link>
          <Link to="/contact" className="btn-secondary">Contact Our Team</Link>
        </div>
      </div>
    </div>
  );
}
