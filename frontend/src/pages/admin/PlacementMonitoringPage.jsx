import { useEffect, useState } from 'react';
import { Activity, CheckCircle2, Clock, XCircle } from 'lucide-react';
import { applicationApi, getErrorMessage } from '../../api/clients';
import { useToast } from '../../context/ToastContext';
import { EmptyState, PageTransition, SkeletonCard, StatCard } from '../../components/ui/MotionPrimitives';

export function PlacementMonitoringPage() {
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);

  useEffect(() => {
    applicationApi
      .get('/api/applications/stats')
      .then((res) => setStats(res.data))
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <SkeletonCard rows={5} />;

  return (
    <PageTransition className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="In Progress" value={stats?.inProgressCount || 0} icon={Clock} />
        <StatCard label="Shortlisted" value={stats?.shortlistedCount || 0} icon={Activity} highlight />
        <StatCard label="Selected" value={stats?.selectedCount || 0} icon={CheckCircle2} highlight />
        <StatCard label="Rejected" value={stats?.rejectedCount || 0} icon={XCircle} />
      </div>

      {(!stats?.driveSummaries || stats.driveSummaries.length === 0) ? (
        <EmptyState
          icon={Activity}
          title="No placement drive activity yet"
          description="Drive-by-drive pipeline statistics appear once students apply to approved openings."
        />
      ) : (
        <div className="rounded-xl border border-[#252A32] bg-[#1C2026] overflow-x-auto">
          <div className="px-5 py-4 border-b border-[#252A32]">
            <h2 className="text-sm font-semibold text-white">Company-wise Drive Breakdown</h2>
          </div>
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#252A32] bg-[#121417] text-[11px] uppercase tracking-wider text-[#6E7681]">
              <tr>
                <th className="px-4 py-3">Company</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Applicants</th>
                <th className="px-4 py-3">Shortlisted</th>
                <th className="px-4 py-3">Selected</th>
                <th className="px-4 py-3">Avg Package</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#252A32]">
              {stats.driveSummaries.map((d, idx) => (
                <tr key={idx} className="hover:bg-[#252A32]/30">
                  <td className="px-4 py-3 font-medium text-white">{d.companyName}</td>
                  <td className="px-4 py-3 text-xs text-[#8B949E]">{d.jobTitle}</td>
                  <td className="px-4 py-3 text-xs text-white">{d.applicants}</td>
                  <td className="px-4 py-3 text-xs text-[#84F40C]">{d.shortlisted}</td>
                  <td className="px-4 py-3 text-xs font-semibold text-[#9EFF00]">{d.selected}</td>
                  <td className="px-4 py-3 text-xs text-white">
                    {d.avgPackageLpa ? `${d.avgPackageLpa} LPA` : '—'}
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
