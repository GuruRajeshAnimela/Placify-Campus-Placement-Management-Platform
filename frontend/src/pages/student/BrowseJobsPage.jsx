import { useEffect, useState } from 'react';
import { Briefcase, Check, MapPin, Search, ShieldCheck, X } from 'lucide-react';
import { applicationApi, getErrorMessage, jobApi } from '../../api/clients';
import { useToast } from '../../context/ToastContext';
import {
  EmptyState,
  Modal,
  PageTransition,
  SkeletonCard,
  StatusBadge,
} from '../../components/ui/MotionPrimitives';
import { inputCls, primaryBtnCls, secondaryBtnCls } from '../../components/ui/FormControls';

export function BrowseJobsPage() {
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [jobs, setJobs] = useState([]);
  const [appliedJobIds, setAppliedJobIds] = useState(new Set());
  const [search, setSearch] = useState('');
  const [workMode, setWorkMode] = useState('ALL');
  const [roleType, setRoleType] = useState('ALL');
  const [eligibleOnly, setEligibleOnly] = useState(false);
  const [selectedJob, setSelectedJob] = useState(null);
  const [applying, setApplying] = useState(false);

  const loadData = async () => {
    try {
      const [jobsRes, appsRes] = await Promise.all([
        jobApi.get('/api/jobs'),
        applicationApi.get('/api/applications/my'),
      ]);
      setJobs(jobsRes.data || []);
      setAppliedJobIds(new Set((appsRes.data || []).map((a) => a.jobId)));
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load job listings'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleApply = async (jobId) => {
    setApplying(true);
    try {
      await applicationApi.post('/api/applications', { jobId });
      toast.success('Application submitted! Tracking started.');
      setAppliedJobIds((prev) => new Set([...prev, jobId]));
      setSelectedJob(null);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Unable to apply to this job'));
    } finally {
      setApplying(false);
    }
  };

  const filtered = jobs.filter((job) => {
    if (workMode !== 'ALL' && job.workMode !== workMode) return false;
    if (roleType !== 'ALL' && job.roleType !== roleType) return false;
    if (eligibleOnly && !job.studentEligibility?.eligible) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      job.title.toLowerCase().includes(q) ||
      job.companyName.toLowerCase().includes(q) ||
      (job.location || '').toLowerCase().includes(q) ||
      (job.requiredSkills || '').toLowerCase().includes(q)
    );
  });

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <SkeletonCard rows={4} />
        <SkeletonCard rows={4} />
      </div>
    );
  }

  return (
    <PageTransition className="space-y-6">
      <div className="rounded-xl border border-[#252A32] bg-[#1C2026] p-4 flex flex-col lg:flex-row gap-3 items-stretch lg:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-3 h-4 w-4 text-[#6E7681]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by role, company, location, or skills..."
            className={`${inputCls} pl-10`}
          />
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={roleType}
            onChange={(e) => setRoleType(e.target.value)}
            className="rounded-lg border border-[#252A32] bg-[#121417] px-3 py-2.5 text-sm text-white focus:border-[#84F40C] focus:outline-none"
          >
            <option value="ALL">All Types</option>
            <option value="FULL_TIME">Full Time</option>
            <option value="INTERNSHIP">Internship</option>
            <option value="PPO">PPO</option>
          </select>
          <select
            value={workMode}
            onChange={(e) => setWorkMode(e.target.value)}
            className="rounded-lg border border-[#252A32] bg-[#121417] px-3 py-2.5 text-sm text-white focus:border-[#84F40C] focus:outline-none"
          >
            <option value="ALL">All Modes</option>
            <option value="ONSITE">Onsite</option>
            <option value="HYBRID">Hybrid</option>
            <option value="REMOTE">Remote</option>
          </select>
          <label className="inline-flex items-center gap-2 rounded-lg border border-[#252A32] bg-[#121417] px-3 py-2.5 text-xs font-medium text-[#8B949E] cursor-pointer">
            <input
              type="checkbox"
              checked={eligibleOnly}
              onChange={(e) => setEligibleOnly(e.target.checked)}
              className="accent-[#84F40C]"
            />
            Eligible only
          </label>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No matching placement drives"
          description="Try clearing your search filters or check back when new recruiters post approved campus opportunities."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((job) => {
            const eligible = job.studentEligibility?.eligible;
            const applied = appliedJobIds.has(job.id);
            return (
              <div
                key={job.id}
                className="rounded-xl border border-[#252A32] bg-[#1C2026] p-5 flex flex-col justify-between gap-4 hover:border-[#343B46] transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-medium text-[#8B949E]">{job.companyName}</p>
                      <h3 className="mt-0.5 text-base font-semibold text-white">{job.title}</h3>
                    </div>
                    <StatusBadge status={eligible ? 'ELIGIBLE' : 'NOT_ELIGIBLE'} />
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#8B949E]">
                    <span className="inline-flex items-center gap-1 rounded-md border border-[#252A32] bg-[#121417] px-2 py-1">
                      <MapPin className="h-3 w-3 text-[#6E7681]" />
                      {job.location} • {job.workMode}
                    </span>
                    <span className="rounded-md border border-[#252A32] bg-[#121417] px-2 py-1 text-white font-medium">
                      {job.packageLpa ? `${job.packageLpa} LPA` : job.stipend || job.roleType}
                    </span>
                    <span className="rounded-md border border-[#252A32] bg-[#121417] px-2 py-1">
                      {job.stages?.length || 0} stages
                    </span>
                  </div>

                  {job.requiredSkills && (
                    <div className="flex flex-wrap gap-1.5">
                      {job.requiredSkills
                        .split(',')
                        .slice(0, 4)
                        .map((skill) => (
                          <span
                            key={skill}
                            className="rounded bg-[#121417] px-2 py-0.5 text-[11px] text-[#8B949E]"
                          >
                            {skill.trim()}
                          </span>
                        ))}
                    </div>
                  )}

                  {!eligible && job.studentEligibility?.reasons?.[0] && (
                    <p className="text-xs text-rose-300/90 bg-rose-500/8 border border-rose-500/20 rounded-lg px-3 py-2">
                      {job.studentEligibility.reasons[0]}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-[#252A32]">
                  <span className="text-xs text-[#6E7681]">
                    {job.applicationDeadline ? `Deadline: ${job.applicationDeadline}` : `${job.openingsCount} openings`}
                  </span>
                  <div className="flex items-center gap-2">
                    <button onClick={() => setSelectedJob(job)} className={secondaryBtnCls}>
                      Details
                    </button>
                    {applied ? (
                      <span className="inline-flex items-center gap-1 rounded-lg border border-[#84F40C]/30 bg-[#84F40C]/10 px-3 py-2 text-xs font-semibold text-[#9EFF00]">
                        <Check className="h-3.5 w-3.5" /> Applied
                      </span>
                    ) : (
                      <button
                        disabled={!eligible}
                        onClick={() => setSelectedJob(job)}
                        className={primaryBtnCls}
                      >
                        Apply
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal
        open={Boolean(selectedJob)}
        onClose={() => setSelectedJob(null)}
        title={selectedJob ? `${selectedJob.title} — ${selectedJob.companyName}` : ''}
        subtitle={selectedJob ? `${selectedJob.location} • ${selectedJob.workMode} • ${selectedJob.roleType}` : ''}
      >
        {selectedJob && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div className="rounded-lg border border-[#252A32] bg-[#1C2026] p-3">
                <p className="text-[11px] text-[#6E7681]">Compensation</p>
                <p className="mt-1 text-sm font-semibold text-[#9EFF00]">
                  {selectedJob.packageLpa ? `${selectedJob.packageLpa} LPA` : selectedJob.stipend || 'As per norms'}
                </p>
              </div>
              <div className="rounded-lg border border-[#252A32] bg-[#1C2026] p-3">
                <p className="text-[11px] text-[#6E7681]">Min CGPA / Backlogs</p>
                <p className="mt-1 text-sm font-semibold text-white">
                  {selectedJob.eligibilityCriteria?.minCgpa ?? 0} / {selectedJob.eligibilityCriteria?.maxBacklogs ?? 0} max
                </p>
              </div>
              <div className="rounded-lg border border-[#252A32] bg-[#1C2026] p-3 col-span-2 sm:col-span-1">
                <p className="text-[11px] text-[#6E7681]">Allowed Depts</p>
                <p className="mt-1 text-sm font-semibold text-white truncate">
                  {selectedJob.eligibilityCriteria?.allowedDepartments || 'ALL'}
                </p>
              </div>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[#8B949E] mb-2">
                Job Description
              </h4>
              <p className="text-sm text-[#8B949E] whitespace-pre-line leading-relaxed">
                {selectedJob.description}
              </p>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[#8B949E] mb-2">
                Hiring Process ({selectedJob.stages?.length || 0} Stages)
              </h4>
              <div className="flex flex-wrap items-center gap-2">
                {(selectedJob.stages || []).map((st, idx) => (
                  <div
                    key={st.id || idx}
                    className="rounded-lg border border-[#252A32] bg-[#1C2026] px-3 py-1.5 text-xs text-white"
                  >
                    <span className="text-[#84F40C] font-semibold mr-1.5">{st.stageOrder}.</span>
                    {st.stageName}
                  </div>
                ))}
              </div>
            </div>

            {selectedJob.studentEligibility && (
              <div className="rounded-xl border border-[#252A32] bg-[#1C2026] p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-xs font-semibold text-white">
                    <ShieldCheck className="h-4 w-4 text-[#84F40C]" />
                    Eligibility Evaluation
                  </span>
                  <StatusBadge status={selectedJob.studentEligibility.eligible ? 'ELIGIBLE' : 'NOT_ELIGIBLE'} />
                </div>
                <div className="space-y-1.5">
                  {(selectedJob.studentEligibility.checks || []).map((c, idx) => (
                    <div key={idx} className="flex items-center justify-between text-xs">
                      <span className="flex items-center gap-2 text-[#8B949E]">
                        {c.passed ? (
                          <Check className="h-3.5 w-3.5 text-[#84F40C]" />
                        ) : (
                          <X className="h-3.5 w-3.5 text-rose-400" />
                        )}
                        {c.label}
                      </span>
                      <span className={c.passed ? 'text-white' : 'text-rose-300'}>{c.detail}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2 border-t border-[#252A32]">
              <button onClick={() => setSelectedJob(null)} className={secondaryBtnCls}>
                Close
              </button>
              {!appliedJobIds.has(selectedJob.id) && (
                <button
                  disabled={!selectedJob.studentEligibility?.eligible || applying}
                  onClick={() => handleApply(selectedJob.id)}
                  className={primaryBtnCls}
                >
                  {applying ? 'Submitting...' : 'Confirm & Apply'}
                </button>
              )}
            </div>
          </div>
        )}
      </Modal>
    </PageTransition>
  );
}
