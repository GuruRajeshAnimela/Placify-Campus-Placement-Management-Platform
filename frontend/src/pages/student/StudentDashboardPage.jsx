import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Briefcase, Calendar, CheckCircle2, FileText, GitBranch } from 'lucide-react';
import { applicationApi, jobApi, studentApi } from '../../api/clients';
import { PageTransition, SkeletonCard, StatCard, StatusBadge } from '../../components/ui/MotionPrimitives';
import { ProgressTracker } from '../../components/ui/ProgressTracker';
import { primaryBtnCls, secondaryBtnCls } from '../../components/ui/FormControls';

export function StudentDashboardPage() {
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [interviews, setInterviews] = useState([]);

  useEffect(() => {
    let active = true;
    Promise.allSettled([
      studentApi.get('/api/students/me'),
      jobApi.get('/api/jobs'),
      applicationApi.get('/api/applications/my'),
      applicationApi.get('/api/interviews/my'),
    ])
      .then(([pRes, jRes, aRes, iRes]) => {
        if (!active) return;
        if (pRes.status === 'fulfilled') setProfile(pRes.value.data);
        if (jRes.status === 'fulfilled') setJobs(jRes.value.data || []);
        if (aRes.status === 'fulfilled') setApplications(aRes.value.data || []);
        if (iRes.status === 'fulfilled') setInterviews(iRes.value.data || []);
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

  const eligibleJobsCount = jobs.filter((j) => j.studentEligibility?.eligible).length;
  const upcomingInterviews = interviews.filter((i) => i.status === 'SCHEDULED').length;
  const latestApp = applications[0];

  return (
    <PageTransition className="space-y-6">
      {(!profile?.profileCompleted || !profile?.hasResume) && (
        <div className="rounded-xl border border-[#84F40C]/30 bg-[#84F40C]/8 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <FileText className="h-5 w-5 text-[#9EFF00] shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-white">Complete your placement readiness</p>
              <p className="text-xs text-[#8B949E]">
                {!profile?.profileCompleted && 'Update your academic profile (CGPA, department, graduation year). '}
                {!profile?.hasResume && 'Upload your PDF resume before applying to campus drives.'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {!profile?.profileCompleted && (
              <Link to="/student/profile" className={primaryBtnCls}>
                Complete Profile
              </Link>
            )}
            {!profile?.hasResume && (
              <Link to="/student/resume" className={secondaryBtnCls}>
                Upload Resume
              </Link>
            )}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Placement Status"
          value={profile?.placementStatus === 'PLACED' ? 'Placed' : 'Active'}
          hint={profile?.placedCompany ? `${profile.placedCompany} • ${profile.placedPackageLpa || '—'} LPA` : `CGPA: ${profile?.cgpa ?? 'Not set'}`}
          icon={CheckCircle2}
          highlight={profile?.placementStatus === 'PLACED'}
        />
        <StatCard
          label="Eligible Drives"
          value={eligibleJobsCount}
          hint={`${jobs.length} approved openings`}
          icon={Briefcase}
          highlight
        />
        <StatCard
          label="Applications"
          value={applications.length}
          hint="Live stage tracking"
          icon={GitBranch}
        />
        <StatCard
          label="Interviews"
          value={upcomingInterviews}
          hint="Scheduled upcoming rounds"
          icon={Calendar}
        />
      </div>

      {latestApp ? (
        <div className="rounded-xl border border-[#252A32] bg-[#1C2026] p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-wider text-[#6E7681]">Latest Application Progress</p>
              <h2 className="mt-1 text-base font-semibold text-white">
                {latestApp.companyName} — {latestApp.jobTitle}
              </h2>
            </div>
            <div className="flex items-center gap-3">
              <StatusBadge status={latestApp.status} />
              <Link
                to="/student/applications"
                className="inline-flex items-center gap-1 text-xs font-medium text-[#9EFF00] hover:underline"
              >
                View all <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
          <ProgressTracker stages={latestApp.stages} orientation="horizontal" />
        </div>
      ) : (
        <div className="rounded-xl border border-[#252A32] bg-[#1C2026] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-white">Ready to apply?</h2>
            <p className="mt-1 text-sm text-[#8B949E]">
              Browse verified university drives and check your automatic eligibility score.
            </p>
          </div>
          <Link to="/student/jobs" className={primaryBtnCls}>
            Browse Jobs <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      )}
    </PageTransition>
  );
}
