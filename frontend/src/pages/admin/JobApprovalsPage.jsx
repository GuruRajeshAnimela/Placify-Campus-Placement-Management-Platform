import { useEffect, useState } from 'react';
import { Check, CheckSquare, X } from 'lucide-react';
import { getErrorMessage, jobApi } from '../../api/clients';
import { useToast } from '../../context/ToastContext';
import { EmptyState, PageTransition, SkeletonCard, StatusBadge } from '../../components/ui/MotionPrimitives';
import { dangerBtnCls, primaryBtnCls } from '../../components/ui/FormControls';

export function JobApprovalsPage() {
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [jobs, setJobs] = useState([]);
  const [notesMap, setNotesMap] = useState({});

  const load = async () => {
    try {
      const res = await jobApi.get('/api/jobs');
      setJobs(res.data || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const decide = async (jobId, status) => {
    try {
      await jobApi.patch(`/api/jobs/${jobId}/approval`, {
        status,
        notes: notesMap[jobId] || (status === 'APPROVED' ? 'Approved for campus drive' : 'Requires revision'),
      });
      toast.success(`Job ${status.toLowerCase()}`);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (loading) return <SkeletonCard rows={5} />;

  return (
    <PageTransition className="space-y-4">
      {jobs.length === 0 ? (
        <EmptyState
          icon={CheckSquare}
          title="No job postings submitted"
          description="Verified recruiters' job postings appear here for placement cell approval."
        />
      ) : (
        jobs.map((job) => (
          <div key={job.id} className="rounded-xl border border-[#252A32] bg-[#1C2026] p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h3 className="text-base font-semibold text-white">
                    {job.companyName} — {job.title}
                  </h3>
                  <StatusBadge status={job.approvalStatus} />
                  <StatusBadge status={job.status} />
                </div>
                <p className="mt-1 text-xs text-[#8B949E]">
                  {job.location} • {job.workMode} • {job.packageLpa ? `${job.packageLpa} LPA` : job.roleType} • Min CGPA{' '}
                  {job.eligibilityCriteria?.minCgpa ?? 0} • Depts: {job.eligibilityCriteria?.allowedDepartments || 'ALL'}
                </p>
              </div>
            </div>

            <p className="text-xs text-[#8B949E] line-clamp-3">{job.description}</p>

            <div className="flex flex-wrap gap-1.5">
              {(job.stages || []).map((s) => (
                <span
                  key={s.id || s.stageOrder}
                  className="rounded-md border border-[#252A32] bg-[#121417] px-2.5 py-1 text-[11px] text-[#8B949E]"
                >
                  {s.stageOrder}. {s.stageName}
                </span>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-3 border-t border-[#252A32]">
              <input
                value={notesMap[job.id] ?? job.approvalNotes ?? ''}
                onChange={(e) => setNotesMap({ ...notesMap, [job.id]: e.target.value })}
                placeholder="Approval or feedback note..."
                className="flex-1 rounded-lg border border-[#252A32] bg-[#121417] px-3 py-2 text-xs text-white placeholder-[#6E7681] focus:border-[#84F40C] focus:outline-none"
              />
              <div className="flex items-center gap-2">
                <button onClick={() => decide(job.id, 'APPROVED')} className={primaryBtnCls}>
                  <Check className="h-4 w-4" />
                  Approve
                </button>
                <button onClick={() => decide(job.id, 'REJECTED')} className={dangerBtnCls}>
                  <X className="h-4 w-4" />
                  Reject
                </button>
              </div>
            </div>
          </div>
        ))
      )}
    </PageTransition>
  );
}
