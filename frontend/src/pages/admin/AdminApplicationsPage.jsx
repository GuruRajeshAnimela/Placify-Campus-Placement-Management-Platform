import { useEffect, useState } from 'react';
import { Eye, FileSpreadsheet } from 'lucide-react';
import { applicationApi, getErrorMessage } from '../../api/clients';
import { useToast } from '../../context/ToastContext';
import { EmptyState, Modal, PageTransition, SkeletonCard, StatusBadge } from '../../components/ui/MotionPrimitives';
import { ProgressTracker } from '../../components/ui/ProgressTracker';
import { secondaryBtnCls } from '../../components/ui/FormControls';

export function AdminApplicationsPage() {
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [apps, setApps] = useState([]);
  const [activeApp, setActiveApp] = useState(null);

  useEffect(() => {
    applicationApi
      .get('/api/applications/university')
      .then((res) => setApps(res.data || []))
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <SkeletonCard rows={5} />;

  return (
    <PageTransition>
      {apps.length === 0 ? (
        <EmptyState
          icon={FileSpreadsheet}
          title="No applications recorded"
          description="Student applications within your university will appear here."
        />
      ) : (
        <div className="rounded-xl border border-[#252A32] bg-[#1C2026] overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#252A32] bg-[#121417] text-[11px] uppercase tracking-wider text-[#6E7681]">
              <tr>
                <th className="px-4 py-3">Student</th>
                <th className="px-4 py-3">Company / Role</th>
                <th className="px-4 py-3">Current Stage</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Tracker</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#252A32]">
              {apps.map((app) => (
                <tr key={app.id} className="hover:bg-[#252A32]/30">
                  <td className="px-4 py-3.5">
                    <p className="font-medium text-white">{app.studentName}</p>
                    <p className="text-xs text-[#6E7681]">
                      {app.registrationNumber || '—'} • {app.department || '—'} • CGPA {app.cgpa ?? '—'}
                    </p>
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="text-white text-xs font-medium">{app.companyName}</p>
                    <p className="text-xs text-[#8B949E]">{app.jobTitle}</p>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-[#9EFF00] font-medium">
                    {app.currentStageName || 'Application'}
                  </td>
                  <td className="px-4 py-3.5">
                    <StatusBadge status={app.status} />
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <button onClick={() => setActiveApp(app)} className={secondaryBtnCls}>
                      <Eye className="h-3.5 w-3.5" /> Inspect
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        open={Boolean(activeApp)}
        onClose={() => setActiveApp(null)}
        title={activeApp ? `${activeApp.studentName} — ${activeApp.companyName}` : ''}
        subtitle={activeApp?.jobTitle || ''}
      >
        {activeApp && <ProgressTracker stages={activeApp.stages} orientation="vertical" />}
      </Modal>
    </PageTransition>
  );
}
