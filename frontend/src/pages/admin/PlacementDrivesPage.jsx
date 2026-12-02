import { useEffect, useState } from 'react';
import { Compass } from 'lucide-react';
import { applicationApi, getErrorMessage, jobApi } from '../../api/clients';
import { useToast } from '../../context/ToastContext';
import { EmptyState, PageTransition, SkeletonCard, StatusBadge } from '../../components/ui/MotionPrimitives';

export function PlacementDrivesPage() {
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [jobs, setJobs] = useState([]);
  const [apps, setApps] = useState([]);

  useEffect(() => {
    Promise.all([jobApi.get('/api/jobs'), applicationApi.get('/api/applications/university')])
      .then(([jRes, aRes]) => {
        setJobs((jRes.data || []).filter((j) => j.approvalStatus === 'APPROVED'));
        setApps(aRes.data || []);
      })
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <SkeletonCard rows={5} />;

  return (
    <PageTransition className="space-y-4">
      {jobs.length === 0 ? (
        <EmptyState
          icon={Compass}
          title="No active placement drives"
          description="Approved company drives will appear here along with live applicant counts and hiring stages."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {jobs.map((job) => {
            const jobApps = apps.filter((a) => a.jobId === job.id);
            const selected = jobApps.filter((a) => a.status === 'SELECTED').length;
            const shortlisted = jobApps.filter((a) => a.status === 'SHORTLISTED').length;

            return (
              <div key={job.id} className="rounded-xl border border-[#252A32] bg-[#1C2026] p-5 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs text-[#8B949E]">{job.companyName}</p>
                    <h3 className="text-base font-semibold text-white">{job.title}</h3>
                  </div>
                  <StatusBadge status={job.status} />
                </div>

                <div className="grid grid-cols-3 gap-2 text-xs">
                  <div className="rounded-lg border border-[#252A32] bg-[#121417] p-2.5">
                    <p className="text-[#6E7681]">Applicants</p>
                    <p className="text-sm font-semibold text-white mt-0.5">{jobApps.length}</p>
                  </div>
                  <div className="rounded-lg border border-[#252A32] bg-[#121417] p-2.5">
                    <p className="text-[#6E7681]">Shortlisted</p>
                    <p className="text-sm font-semibold text-[#84F40C] mt-0.5">{shortlisted}</p>
                  </div>
                  <div className="rounded-lg border border-[#252A32] bg-[#121417] p-2.5">
                    <p className="text-[#6E7681]">Selected</p>
                    <p className="text-sm font-semibold text-[#9EFF00] mt-0.5">{selected}</p>
                  </div>
                </div>

                <div>
                  <p className="text-[11px] uppercase tracking-wider text-[#6E7681] mb-2">
                    Recruitment Workflow
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {(job.stages || []).map((s) => (
                      <span
                        key={s.id || s.stageOrder}
                        className="rounded-md border border-[#252A32] bg-[#121417] px-2.5 py-1 text-[11px] text-white"
                      >
                        {s.stageOrder}. {s.stageName}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </PageTransition>
  );
}
