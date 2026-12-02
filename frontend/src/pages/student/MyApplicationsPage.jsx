import { useEffect, useState } from 'react';
import { GitBranch, Eye } from 'lucide-react';
import { applicationApi, getErrorMessage } from '../../api/clients';
import { useToast } from '../../context/ToastContext';
import {
  EmptyState,
  Modal,
  PageTransition,
  SkeletonCard,
  StatusBadge,
} from '../../components/ui/MotionPrimitives';
import { ProgressTracker } from '../../components/ui/ProgressTracker';
import { secondaryBtnCls } from '../../components/ui/FormControls';

export function MyApplicationsPage() {
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [applications, setApplications] = useState([]);
  const [activeApp, setActiveApp] = useState(null);

  useEffect(() => {
    applicationApi
      .get('/api/applications/my')
      .then((res) => setApplications(res.data || []))
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-4">
        <SkeletonCard rows={4} />
        <SkeletonCard rows={4} />
      </div>
    );
  }

  return (
    <PageTransition className="space-y-4">
      {applications.length === 0 ? (
        <EmptyState
          icon={GitBranch}
          title="No job applications yet"
          description="Apply to eligible drives from Browse Jobs to track every recruitment round live."
        />
      ) : (
        applications.map((app) => (
          <div
            key={app.id}
            className="rounded-xl border border-[#252A32] bg-[#1C2026] p-5 space-y-4"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h3 className="text-base font-semibold text-white">
                    {app.companyName} — {app.jobTitle}
                  </h3>
                  <StatusBadge status={app.status} />
                </div>
                <p className="mt-1 text-xs text-[#8B949E]">
                  Applied {new Date(app.appliedAt).toLocaleDateString()} • Current Stage:{' '}
                  <span className="text-[#9EFF00] font-medium">{app.currentStageName || 'Application'}</span>
                </p>
              </div>
              <button onClick={() => setActiveApp(app)} className={secondaryBtnCls}>
                <Eye className="h-4 w-4" />
                <span>Full Timeline</span>
              </button>
            </div>

            <ProgressTracker stages={app.stages} orientation="horizontal" />
          </div>
        ))
      )}

      <Modal
        open={Boolean(activeApp)}
        onClose={() => setActiveApp(null)}
        title={activeApp ? `${activeApp.companyName} — ${activeApp.jobTitle}` : ''}
        subtitle={activeApp ? `Application #${activeApp.id} • Status: ${activeApp.status}` : ''}
      >
        {activeApp && <ProgressTracker stages={activeApp.stages} orientation="vertical" />}
      </Modal>
    </PageTransition>
  );
}
