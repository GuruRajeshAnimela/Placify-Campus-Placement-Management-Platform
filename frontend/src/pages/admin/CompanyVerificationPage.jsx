import { useEffect, useState } from 'react';
import { Check, ExternalLink, ShieldCheck, X } from 'lucide-react';
import { getErrorMessage, jobApi } from '../../api/clients';
import { useToast } from '../../context/ToastContext';
import { EmptyState, PageTransition, SkeletonCard, StatusBadge } from '../../components/ui/MotionPrimitives';
import { dangerBtnCls, primaryBtnCls } from '../../components/ui/FormControls';

export function CompanyVerificationPage() {
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [companies, setCompanies] = useState([]);
  const [notesMap, setNotesMap] = useState({});

  const load = async () => {
    try {
      const res = await jobApi.get('/api/companies');
      setCompanies(res.data || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const decide = async (companyId, status) => {
    try {
      await jobApi.patch(`/api/companies/${companyId}/verify`, {
        status,
        notes: notesMap[companyId] || (status === 'APPROVED' ? 'Verified by University Placement Cell' : 'Verification declined'),
      });
      toast.success(`Company marked ${status}`);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (loading) return <SkeletonCard rows={5} />;

  return (
    <PageTransition className="space-y-4">
      {companies.length === 0 ? (
        <EmptyState
          icon={ShieldCheck}
          title="No companies awaiting verification"
          description="Companies submitted by registered recruiters appear here for review."
        />
      ) : (
        companies.map((c) => (
          <div
            key={c.id}
            className="rounded-xl border border-[#252A32] bg-[#1C2026] p-5 space-y-4"
          >
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h3 className="text-base font-semibold text-white">{c.name}</h3>
                  <StatusBadge status={c.verificationStatus} />
                </div>
                <p className="mt-1 text-xs text-[#8B949E]">
                  {c.industry} • {c.location || 'Location N/A'} • Contact: {c.contactName} ({c.contactEmail})
                </p>
                {c.website && (
                  <a
                    href={c.website}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-1 inline-flex items-center gap-1 text-xs text-[#9EFF00] hover:underline"
                  >
                    {c.website} <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            </div>

            <p className="text-xs text-[#8B949E] leading-relaxed">{c.description}</p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-3 border-t border-[#252A32]">
              <input
                value={notesMap[c.id] ?? c.verificationNotes ?? ''}
                onChange={(e) => setNotesMap({ ...notesMap, [c.id]: e.target.value })}
                placeholder="Verification notes (optional)..."
                className="flex-1 rounded-lg border border-[#252A32] bg-[#121417] px-3 py-2 text-xs text-white placeholder-[#6E7681] focus:border-[#84F40C] focus:outline-none"
              />
              <div className="flex items-center gap-2">
                <button
                  onClick={() => decide(c.id, 'APPROVED')}
                  className={primaryBtnCls}
                >
                  <Check className="h-4 w-4" />
                  Approve
                </button>
                <button
                  onClick={() => decide(c.id, 'REJECTED')}
                  className={dangerBtnCls}
                >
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
