import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Award, Briefcase, Building2, PlusCircle, Users } from 'lucide-react';
import { applicationApi, jobApi } from '../../api/clients';
import { PageTransition, SkeletonCard, StatCard, StatusBadge } from '../../components/ui/MotionPrimitives';
import { primaryBtnCls, secondaryBtnCls } from '../../components/ui/FormControls';

export function RecruiterDashboardPage() {
  const [loading, setLoading] = useState(true);
  const [company, setCompany] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [stats, setStats] = useState(null);

  useEffect(() => {
    let active = true;
    Promise.allSettled([
      jobApi.get('/api/companies/me'),
      jobApi.get('/api/jobs/my'),
      applicationApi.get('/api/applications/stats'),
    ])
      .then(([cRes, jRes, sRes]) => {
        if (!active) return;
        if (cRes.status === 'fulfilled') setCompany(cRes.value.data || null);
        if (jRes.status === 'fulfilled') setJobs(jRes.value.data || []);
        if (sRes.status === 'fulfilled') setStats(sRes.value.data || null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <SkeletonCard rows={2} />
        <SkeletonCard rows={2} />
        <SkeletonCard rows={2} />
        <SkeletonCard rows={2} />
      </div>
    );
  }

  const verified = company?.verificationStatus === 'APPROVED';

  return (
    <PageTransition className="space-y-6">
      {(!company || !verified) && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/8 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-amber-300 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-white">
                {!company
                  ? 'Submit your Company Profile for verification'
                  : `Company Verification Status: ${company.verificationStatus}`}
              </p>
              <p className="text-xs text-[#8B949E]">
                {!company
                  ? 'Complete your organization details so the university placement admin can approve your account.'
                  : company.verificationStatus === 'PENDING'
                  ? 'Your company profile is awaiting approval by the university placement admin before you can post jobs.'
                  : company.verificationNotes || 'Please update your company profile for re-verification.'}
              </p>
            </div>
          </div>
          <Link to="/recruiter/company" className={primaryBtnCls}>
            {company ? 'View Company Profile' : 'Setup Company'}
          </Link>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Company Status"
          value={company ? company.verificationStatus : 'NOT SET'}
          hint={company?.name || 'Complete profile'}
          icon={Building2}
          highlight={verified}
        />
        <StatCard
          label="My Job Postings"
          value={jobs.length}
          hint={`${jobs.filter((j) => j.approvalStatus === 'APPROVED' && j.status === 'OPEN').length} live drives`}
          icon={Briefcase}
        />
        <StatCard
          label="Total Applicants"
          value={stats?.totalApplications || 0}
          hint={`${stats?.shortlistedCount || 0} shortlisted`}
          icon={Users}
          highlight
        />
        <StatCard
          label="Candidates Selected"
          value={stats?.selectedCount || 0}
          hint={`${stats?.scheduledInterviewsCount || 0} interviews scheduled`}
          icon={Award}
        />
      </div>

      <div className="rounded-xl border border-[#252A32] bg-[#1C2026] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-semibold text-white">Campus Hiring Pipeline</h2>
            {company && <StatusBadge status={company.verificationStatus} />}
          </div>
          <p className="mt-1 text-sm text-[#8B949E]">
            Configure custom recruitment stages per job and advance candidates in real time.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link to="/recruiter/applications" className={secondaryBtnCls}>
            Review Applicants
          </Link>
          {verified && (
            <Link to="/recruiter/jobs/new" className={primaryBtnCls}>
              <PlusCircle className="h-4 w-4" />
              Post New Job
            </Link>
          )}
        </div>
      </div>
    </PageTransition>
  );
}
