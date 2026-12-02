import { useEffect, useState } from 'react';
import { Calendar, CheckCircle2, Clock, XCircle } from 'lucide-react';
import { applicationApi, getErrorMessage } from '../../api/clients';
import { useToast } from '../../context/ToastContext';
import { EmptyState, PageTransition, SkeletonCard, StatusBadge } from '../../components/ui/MotionPrimitives';
import { dangerBtnCls, secondaryBtnCls } from '../../components/ui/FormControls';

export function RecruiterInterviewsPage() {
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [interviews, setInterviews] = useState([]);

  const load = async () => {
    try {
      const res = await applicationApi.get('/api/interviews/recruiter');
      setInterviews(res.data || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const updateStatus = async (id, status) => {
    try {
      await applicationApi.patch(`/api/interviews/${id}/status`, { status });
      toast.success(`Interview marked ${status}`);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (loading) return <SkeletonCard rows={4} />;

  return (
    <PageTransition className="space-y-4">
      {interviews.length === 0 ? (
        <EmptyState
          icon={Calendar}
          title="No scheduled interviews"
          description="Schedule interviews directly from the Applications page for shortlisted candidates."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {interviews.map((item) => (
            <div key={item.id} className="rounded-xl border border-[#252A32] bg-[#1C2026] p-5 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs text-[#8B949E]">{item.jobTitle}</p>
                  <h3 className="text-base font-semibold text-white">
                    {item.studentName} — {item.stageName}
                  </h3>
                </div>
                <StatusBadge status={item.status} />
              </div>

              <div className="flex flex-wrap gap-3 text-xs text-[#8B949E]">
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5 text-[#84F40C]" /> {item.interviewDate}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5 text-[#84F40C]" /> {item.interviewTime}
                </span>
                <span>{item.mode}</span>
              </div>

              <p className="text-xs text-white/90 break-all">{item.venueOrLink}</p>

              {item.status === 'SCHEDULED' && (
                <div className="flex items-center gap-2 pt-2 border-t border-[#252A32]">
                  <button
                    onClick={() => updateStatus(item.id, 'COMPLETED')}
                    className={secondaryBtnCls}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#84F40C]" />
                    Mark Completed
                  </button>
                  <button
                    onClick={() => updateStatus(item.id, 'CANCELLED')}
                    className={dangerBtnCls}
                  >
                    <XCircle className="h-3.5 w-3.5" />
                    Cancel
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </PageTransition>
  );
}
