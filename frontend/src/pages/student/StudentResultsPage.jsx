import { useEffect, useState } from 'react';
import { Award, Building2, Calendar, MapPin } from 'lucide-react';
import { applicationApi, getErrorMessage } from '../../api/clients';
import { useToast } from '../../context/ToastContext';
import { EmptyState, PageTransition, SkeletonCard, StatusBadge } from '../../components/ui/MotionPrimitives';

export function StudentResultsPage() {
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [results, setResults] = useState([]);

  useEffect(() => {
    applicationApi
      .get('/api/results/my')
      .then((res) => setResults(res.data || []))
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <SkeletonCard rows={4} />;

  return (
    <PageTransition className="space-y-4">
      {results.length === 0 ? (
        <EmptyState
          icon={Award}
          title="No placement results published yet"
          description="Final selection decisions and offer details published by recruiters will appear here."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {results.map((r) => (
            <div
              key={r.id}
              className={`rounded-xl border p-5 space-y-3 ${
                r.resultStatus === 'SELECTED'
                  ? 'border-[#84F40C]/40 bg-[#1C2026]'
                  : 'border-[#252A32] bg-[#1C2026]'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="inline-flex items-center gap-1.5 text-xs text-[#8B949E]">
                    <Building2 className="h-3.5 w-3.5" /> {r.companyName}
                  </p>
                  <h3 className="mt-0.5 text-base font-semibold text-white">
                    {r.offerRole || r.jobTitle}
                  </h3>
                </div>
                <StatusBadge status={r.resultStatus} />
              </div>

              {r.resultStatus === 'SELECTED' && (
                <div className="grid grid-cols-2 gap-2.5 pt-1 text-xs">
                  <div className="rounded-lg border border-[#252A32] bg-[#121417] p-3">
                    <p className="text-[#6E7681]">Offered Package</p>
                    <p className="mt-0.5 text-sm font-semibold text-[#9EFF00]">
                      {r.packageLpa ? `${r.packageLpa} LPA` : 'Confirmed'}
                    </p>
                  </div>
                  <div className="rounded-lg border border-[#252A32] bg-[#121417] p-3">
                    <p className="text-[#6E7681]">Joining Location</p>
                    <p className="mt-0.5 text-sm font-medium text-white flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-[#84F40C]" />
                      {r.joiningLocation || 'TBD'}
                    </p>
                  </div>
                  {r.joiningDate && (
                    <div className="col-span-2 rounded-lg border border-[#252A32] bg-[#121417] p-3 flex items-center gap-2">
                      <Calendar className="h-3.5 w-3.5 text-[#84F40C]" />
                      <span className="text-[#8B949E]">Tentative Joining:</span>
                      <span className="text-white font-medium">{r.joiningDate}</span>
                    </div>
                  )}
                </div>
              )}

              {r.offerNotes && (
                <p className="text-xs text-[#8B949E] border-t border-[#252A32] pt-2.5">
                  {r.offerNotes}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </PageTransition>
  );
}
