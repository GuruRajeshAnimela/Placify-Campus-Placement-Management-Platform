import { useEffect, useState } from 'react';
import { Award } from 'lucide-react';
import { applicationApi, getErrorMessage } from '../../api/clients';
import { useToast } from '../../context/ToastContext';
import { EmptyState, PageTransition, SkeletonCard, StatusBadge } from '../../components/ui/MotionPrimitives';

export function RecruiterResultsPage() {
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [results, setResults] = useState([]);

  useEffect(() => {
    applicationApi
      .get('/api/results/recruiter')
      .then((res) => setResults(res.data || []))
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <SkeletonCard rows={4} />;

  return (
    <PageTransition>
      {results.length === 0 ? (
        <EmptyState
          icon={Award}
          title="No placement results published yet"
          description="Use the Decide action in Applications to mark candidates Selected or Not Selected."
        />
      ) : (
        <div className="rounded-xl border border-[#252A32] bg-[#1C2026] overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#252A32] bg-[#121417] text-[11px] uppercase tracking-wider text-[#6E7681]">
              <tr>
                <th className="px-4 py-3">Candidate</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Package</th>
                <th className="px-4 py-3">Location</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Published</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#252A32]">
              {results.map((r) => (
                <tr key={r.id} className="hover:bg-[#252A32]/30">
                  <td className="px-4 py-3.5">
                    <p className="font-medium text-white">{r.studentName}</p>
                    <p className="text-xs text-[#6E7681]">
                      {r.registrationNumber || '—'} • {r.department || '—'}
                    </p>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-white">{r.offerRole || r.jobTitle}</td>
                  <td className="px-4 py-3.5 text-xs text-[#9EFF00] font-semibold">
                    {r.packageLpa ? `${r.packageLpa} LPA` : '—'}
                  </td>
                  <td className="px-4 py-3.5 text-xs text-[#8B949E]">{r.joiningLocation || '—'}</td>
                  <td className="px-4 py-3.5">
                    <StatusBadge status={r.resultStatus} />
                  </td>
                  <td className="px-4 py-3.5 text-xs text-[#6E7681]">
                    {new Date(r.publishedAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </PageTransition>
  );
}
