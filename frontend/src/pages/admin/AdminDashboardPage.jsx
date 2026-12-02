import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, Briefcase, Building2, CheckSquare, GraduationCap, ShieldCheck } from 'lucide-react';
import { applicationApi, jobApi, studentApi } from '../../api/clients';
import { PageTransition, SkeletonCard, StatCard } from '../../components/ui/MotionPrimitives';
import { secondaryBtnCls } from '../../components/ui/FormControls';

export function AdminDashboardPage() {
  const [loading, setLoading] = useState(true);
  const [studentStats, setStudentStats] = useState(null);
  const [jobStats, setJobStats] = useState(null);
  const [appStats, setAppStats] = useState(null);

  useEffect(() => {
    let active = true;
    Promise.allSettled([
      studentApi.get('/api/students/stats'),
      jobApi.get('/api/jobs/stats'),
      applicationApi.get('/api/applications/stats'),
    ])
      .then(([sRes, jRes, aRes]) => {
        if (!active) return;
        if (sRes.status === 'fulfilled') setStudentStats(sRes.value.data);
        if (jRes.status === 'fulfilled') setJobStats(jRes.value.data);
        if (aRes.status === 'fulfilled') setAppStats(aRes.value.data);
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

  const placedCount = Math.max(
    studentStats?.placedStudents || 0,
    appStats?.selectedCount || 0
  );

  return (
    <PageTransition className="space-y-6">
      {/* Strictly only the 4 essential statistic cards requested */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Total Students"
          value={studentStats?.totalStudents || 0}
          icon={GraduationCap}
        />
        <StatCard
          label="Registered Companies"
          value={jobStats?.totalCompanies || 0}
          icon={Building2}
        />
        <StatCard
          label="Active Job Openings"
          value={jobStats?.activeApprovedJobs || 0}
          icon={Briefcase}
          highlight
        />
        <StatCard
          label="Total Students Placed"
          value={placedCount}
          icon={Award}
          highlight
        />
      </div>

      {/* Minimal action shortcuts for pending admin queues */}
      {(jobStats?.pendingCompanies > 0 || jobStats?.pendingApprovalJobs > 0) && (
        <div className="rounded-xl border border-[#252A32] bg-[#1C2026] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-semibold text-white">Pending Approvals</h2>
            <p className="mt-1 text-xs text-[#8B949E]">
              {jobStats?.pendingCompanies || 0} company verification(s) and{' '}
              {jobStats?.pendingApprovalJobs || 0} job approval(s) awaiting review.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link to="/admin/verification" className={secondaryBtnCls}>
              <ShieldCheck className="h-4 w-4 text-[#84F40C]" />
              Verify Companies ({jobStats?.pendingCompanies || 0})
            </Link>
            <Link to="/admin/approvals" className={secondaryBtnCls}>
              <CheckSquare className="h-4 w-4 text-[#84F40C]" />
              Approve Jobs ({jobStats?.pendingApprovalJobs || 0})
            </Link>
          </div>
        </div>
      )}
    </PageTransition>
  );
}
