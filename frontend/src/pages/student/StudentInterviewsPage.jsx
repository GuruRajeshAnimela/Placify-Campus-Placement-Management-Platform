import { useEffect, useState } from 'react';
import { Calendar, Clock, ExternalLink, MapPin, Video } from 'lucide-react';
import { applicationApi, getErrorMessage } from '../../api/clients';
import { useToast } from '../../context/ToastContext';
import { EmptyState, PageTransition, SkeletonCard, StatusBadge } from '../../components/ui/MotionPrimitives';

export function StudentInterviewsPage() {
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [interviews, setInterviews] = useState([]);

  useEffect(() => {
    applicationApi
      .get('/api/interviews/my')
      .then((res) => setInterviews(res.data || []))
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <SkeletonCard rows={4} />;

  return (
    <PageTransition className="space-y-4">
      {interviews.length === 0 ? (
        <EmptyState
          icon={Calendar}
          title="No interviews scheduled yet"
          description="When a recruiter schedules your assessment or interview round, date, time, and venue details appear here."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {interviews.map((item) => (
            <div
              key={item.id}
              className="rounded-xl border border-[#252A32] bg-[#1C2026] p-5 space-y-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs text-[#8B949E]">{item.companyName}</p>
                  <h3 className="text-base font-semibold text-white">{item.stageName}</h3>
                  <p className="text-xs text-[#6E7681]">{item.jobTitle}</p>
                </div>
                <StatusBadge status={item.status} />
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="rounded-lg border border-[#252A32] bg-[#121417] px-3 py-2 flex items-center gap-2">
                  <Calendar className="h-3.5 w-3.5 text-[#84F40C]" />
                  <span>{item.interviewDate}</span>
                </div>
                <div className="rounded-lg border border-[#252A32] bg-[#121417] px-3 py-2 flex items-center gap-2">
                  <Clock className="h-3.5 w-3.5 text-[#84F40C]" />
                  <span>{item.interviewTime}</span>
                </div>
              </div>

              <div className="rounded-lg border border-[#252A32] bg-[#121417] px-3 py-2.5 text-xs space-y-1">
                <div className="flex items-center gap-2 text-white font-medium">
                  {item.mode === 'ONLINE' ? (
                    <Video className="h-3.5 w-3.5 text-[#84F40C]" />
                  ) : (
                    <MapPin className="h-3.5 w-3.5 text-[#84F40C]" />
                  )}
                  <span>{item.mode === 'ONLINE' ? 'Online Meeting' : 'Campus Venue'}</span>
                </div>
                {item.venueOrLink?.startsWith('http') ? (
                  <a
                    href={item.venueOrLink}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[#9EFF00] hover:underline break-all"
                  >
                    {item.venueOrLink} <ExternalLink className="h-3 w-3 shrink-0" />
                  </a>
                ) : (
                  <p className="text-[#8B949E]">{item.venueOrLink}</p>
                )}
              </div>

              {item.instructions && (
                <p className="text-xs text-[#8B949E] border-t border-[#252A32] pt-2.5">
                  <span className="text-white font-medium">Instructions:</span> {item.instructions}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </PageTransition>
  );
}
