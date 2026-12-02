import { useEffect, useState } from 'react';
import { Award, Calendar, ChevronRight, Download, Eye, FileText, Users } from 'lucide-react';
import { applicationApi, getErrorMessage, studentApi } from '../../api/clients';
import { useToast } from '../../context/ToastContext';
import {
  EmptyState,
  Modal,
  PageTransition,
  SkeletonCard,
  StatusBadge,
} from '../../components/ui/MotionPrimitives';
import { ProgressTracker } from '../../components/ui/ProgressTracker';
import { dangerBtnCls, inputCls, labelCls, primaryBtnCls, secondaryBtnCls } from '../../components/ui/FormControls';

export function RecruiterApplicationsPage({ shortlistedOnly = false }) {
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [apps, setApps] = useState([]);
  const [filterJob, setFilterJob] = useState('ALL');
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [advanceTarget, setAdvanceTarget] = useState(null);
  const [targetStageOrder, setTargetStageOrder] = useState('');
  const [advanceRemarks, setAdvanceRemarks] = useState('');
  const [interviewTarget, setInterviewTarget] = useState(null);
  const [interviewForm, setInterviewForm] = useState({
    stageName: '',
    interviewDate: '',
    interviewTime: '10:00',
    mode: 'ONLINE',
    venueOrLink: '',
    instructions: '',
  });
  const [decisionTarget, setDecisionTarget] = useState(null);
  const [decisionForm, setDecisionForm] = useState({
    resultStatus: 'SELECTED',
    packageLpa: '',
    offerRole: '',
    joiningLocation: '',
    joiningDate: '',
    offerNotes: '',
  });

  const loadApplications = async () => {
    try {
      const url = shortlistedOnly
        ? '/api/applications/recruiter?status=SHORTLISTED'
        : '/api/applications/recruiter';
      const res = await applicationApi.get(url);
      setApps(res.data || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    loadApplications();
  }, [shortlistedOnly]);

  const viewStudentProfile = async (studentUserId) => {
    try {
      const res = await studentApi.get(`/api/students/${studentUserId}`);
      setSelectedStudent(res.data);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Unable to load student profile'));
    }
  };

  const downloadResume = async (studentUserId, studentName) => {
    try {
      const res = await studentApi.get(`/api/students/${studentUserId}/resume?download=true`, {
        responseType: 'blob',
      });
      const blob = new Blob([res.data], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${(studentName || 'candidate').replace(/\s+/g, '_')}_resume.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Resume not available'));
    }
  };

  const openAdvanceModal = (app) => {
    setAdvanceTarget(app);
    const nextOrder = Math.min(
      (app.currentStageOrder || 1) + 1,
      app.stages?.[app.stages.length - 1]?.stageOrder || 1
    );
    setTargetStageOrder(String(nextOrder));
    setAdvanceRemarks('');
  };

  const submitAdvance = async (e) => {
    e.preventDefault();
    try {
      await applicationApi.patch(`/api/applications/${advanceTarget.id}/advance`, {
        targetStageOrder: Number(targetStageOrder),
        remarks: advanceRemarks,
      });
      toast.success('Candidate stage updated');
      setAdvanceTarget(null);
      loadApplications();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const openInterviewModal = (app) => {
    setInterviewTarget(app);
    setInterviewForm({
      stageName: app.currentStageName || 'Technical Interview',
      interviewDate: '',
      interviewTime: '10:00',
      mode: 'ONLINE',
      venueOrLink: '',
      instructions: '',
    });
  };

  const submitInterview = async (e) => {
    e.preventDefault();
    try {
      await applicationApi.post('/api/interviews', {
        applicationId: interviewTarget.id,
        stageId: interviewTarget.currentStageId,
        ...interviewForm,
      });
      toast.success('Interview scheduled and reflected on student tracker');
      setInterviewTarget(null);
      loadApplications();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const openDecisionModal = (app, defaultResult = 'SELECTED') => {
    setDecisionTarget(app);
    setDecisionForm({
      resultStatus: defaultResult,
      packageLpa: '',
      offerRole: app.jobTitle,
      joiningLocation: '',
      joiningDate: '',
      offerNotes: '',
    });
  };

  const submitDecision = async (e) => {
    e.preventDefault();
    try {
      await applicationApi.patch(`/api/applications/${decisionTarget.id}/decision`, {
        resultStatus: decisionForm.resultStatus,
        packageLpa: decisionForm.packageLpa ? Number(decisionForm.packageLpa) : null,
        offerRole: decisionForm.offerRole || null,
        joiningLocation: decisionForm.joiningLocation || null,
        joiningDate: decisionForm.joiningDate || null,
        offerNotes: decisionForm.offerNotes || null,
      });
      toast.success(`Candidate marked ${decisionForm.resultStatus}`);
      setDecisionTarget(null);
      loadApplications();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const jobTitles = Array.from(new Set(apps.map((a) => a.jobTitle)));
  const visibleApps = filterJob === 'ALL' ? apps : apps.filter((a) => a.jobTitle === filterJob);

  if (loading) return <SkeletonCard rows={5} />;

  return (
    <PageTransition className="space-y-4">
      {jobTitles.length > 1 && (
        <div className="flex justify-end">
          <select
            value={filterJob}
            onChange={(e) => setFilterJob(e.target.value)}
            className="rounded-lg border border-[#252A32] bg-[#1C2026] px-3.5 py-2 text-sm text-white focus:border-[#84F40C] focus:outline-none"
          >
            <option value="ALL">All Job Openings</option>
            {jobTitles.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>
      )}

      {visibleApps.length === 0 ? (
        <EmptyState
          icon={Users}
          title={shortlistedOnly ? 'No shortlisted candidates yet' : 'No applications received yet'}
          description="Applicants for your approved job openings will appear in this table."
        />
      ) : (
        <div className="rounded-xl border border-[#252A32] bg-[#1C2026] overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#252A32] bg-[#121417] text-[11px] uppercase tracking-wider text-[#6E7681]">
              <tr>
                <th className="px-4 py-3">Student</th>
                <th className="px-4 py-3">Dept / CGPA</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Current Stage</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#252A32]">
              {visibleApps.map((app) => {
                const finalized = app.status === 'SELECTED' || app.status === 'REJECTED';
                return (
                  <tr key={app.id} className="hover:bg-[#252A32]/30 transition-colors">
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-white">{app.studentName}</p>
                      <p className="text-xs text-[#6E7681]">
                        {app.registrationNumber || '—'} • Applied {new Date(app.appliedAt).toLocaleDateString()}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#8B949E]">
                      <span className="text-white font-medium">{app.department || '—'}</span> • CGPA{' '}
                      <span className="text-[#9EFF00] font-semibold">{app.cgpa ?? '—'}</span>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-white">{app.jobTitle}</td>
                    <td className="px-4 py-3.5 text-xs text-[#9EFF00] font-medium">
                      {app.currentStageName || 'Application'}
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={app.status} />
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center justify-end gap-1.5 flex-wrap">
                        <button
                          onClick={() => viewStudentProfile(app.studentUserId)}
                          className="rounded-lg border border-[#252A32] bg-[#121417] p-2 text-[#8B949E] hover:text-white cursor-pointer"
                          title="View Student Profile"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </button>
                        {app.hasResume && (
                          <button
                            onClick={() => downloadResume(app.studentUserId, app.studentName)}
                            className="rounded-lg border border-[#252A32] bg-[#121417] p-2 text-[#8B949E] hover:text-[#9EFF00] cursor-pointer"
                            title="Download Resume PDF"
                          >
                            <Download className="h-3.5 w-3.5" />
                          </button>
                        )}
                        {!finalized && (
                          <>
                            <button
                              onClick={() => openAdvanceModal(app)}
                              className="inline-flex items-center gap-1 rounded-lg border border-[#252A32] bg-[#121417] px-2.5 py-1.5 text-xs text-white hover:border-[#84F40C]/40 cursor-pointer"
                            >
                              Stage <ChevronRight className="h-3.5 w-3.5 text-[#84F40C]" />
                            </button>
                            <button
                              onClick={() => openInterviewModal(app)}
                              className="inline-flex items-center gap-1 rounded-lg border border-[#252A32] bg-[#121417] px-2.5 py-1.5 text-xs text-white hover:border-[#84F40C]/40 cursor-pointer"
                            >
                              <Calendar className="h-3.5 w-3.5 text-[#84F40C]" />
                            </button>
                            <button
                              onClick={() => openDecisionModal(app, 'SELECTED')}
                              className="inline-flex items-center gap-1 rounded-lg bg-[#84F40C] px-2.5 py-1.5 text-xs font-semibold text-[#0D0F12] hover:bg-[#9EFF00] cursor-pointer"
                            >
                              <Award className="h-3.5 w-3.5" /> Decide
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Student Profile Modal */}
      <Modal
        open={Boolean(selectedStudent)}
        onClose={() => setSelectedStudent(null)}
        title={selectedStudent?.fullName || 'Candidate Profile'}
        subtitle={selectedStudent ? `${selectedStudent.registrationNumber} • ${selectedStudent.department}` : ''}
      >
        {selectedStudent && (
          <div className="space-y-4 text-sm">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div className="rounded-lg border border-[#252A32] bg-[#1C2026] p-3">
                <p className="text-[11px] text-[#6E7681]">CGPA</p>
                <p className="font-semibold text-[#9EFF00]">{selectedStudent.cgpa}</p>
              </div>
              <div className="rounded-lg border border-[#252A32] bg-[#1C2026] p-3">
                <p className="text-[11px] text-[#6E7681]">Backlogs</p>
                <p className="font-semibold text-white">{selectedStudent.activeBacklogs}</p>
              </div>
              <div className="rounded-lg border border-[#252A32] bg-[#1C2026] p-3">
                <p className="text-[11px] text-[#6E7681]">Batch</p>
                <p className="font-semibold text-white">{selectedStudent.graduationYear}</p>
              </div>
            </div>
            <div>
              <p className="text-xs text-[#6E7681]">Email & Phone</p>
              <p className="text-white">{selectedStudent.email} • {selectedStudent.phone || '—'}</p>
            </div>
            {selectedStudent.skills && (
              <div>
                <p className="text-xs text-[#6E7681]">Technical Skills</p>
                <p className="text-[#8B949E]">{selectedStudent.skills}</p>
              </div>
            )}
            {selectedStudent.hasResume && (
              <button
                onClick={() => downloadResume(selectedStudent.userId, selectedStudent.fullName)}
                className={secondaryBtnCls}
              >
                <FileText className="h-4 w-4 text-[#84F40C]" />
                Download Resume ({selectedStudent.resumeFileName})
              </button>
            )}
          </div>
        )}
      </Modal>

      {/* Advance Stage Modal */}
      <Modal
        open={Boolean(advanceTarget)}
        onClose={() => setAdvanceTarget(null)}
        title="Update Candidate Stage"
        subtitle={advanceTarget ? `${advanceTarget.studentName} — ${advanceTarget.jobTitle}` : ''}
      >
        {advanceTarget && (
          <form onSubmit={submitAdvance} className="space-y-4">
            <ProgressTracker stages={advanceTarget.stages} orientation="horizontal" />
            <div>
              <label className={labelCls}>Move to Stage</label>
              <select
                value={targetStageOrder}
                onChange={(e) => setTargetStageOrder(e.target.value)}
                className={inputCls}
              >
                {(advanceTarget.stages || []).map((st) => (
                  <option key={st.stageOrder} value={st.stageOrder}>
                    {st.stageOrder}. {st.stageName}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls}>Recruiter Remarks (visible to candidate)</label>
              <textarea
                rows={2}
                value={advanceRemarks}
                onChange={(e) => setAdvanceRemarks(e.target.value)}
                placeholder="Cleared aptitude test; shortlisted for technical round."
                className={inputCls}
              />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setAdvanceTarget(null)} className={secondaryBtnCls}>
                Cancel
              </button>
              <button type="submit" className={primaryBtnCls}>
                Update Stage
              </button>
            </div>
          </form>
        )}
      </Modal>

      {/* Schedule Interview Modal */}
      <Modal
        open={Boolean(interviewTarget)}
        onClose={() => setInterviewTarget(null)}
        title="Schedule Interview"
        subtitle={interviewTarget ? `${interviewTarget.studentName} — ${interviewTarget.jobTitle}` : ''}
      >
        {interviewTarget && (
          <form onSubmit={submitInterview} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelCls}>Stage Name *</label>
                <input
                  required
                  value={interviewForm.stageName}
                  onChange={(e) => setInterviewForm({ ...interviewForm, stageName: e.target.value })}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Mode *</label>
                <select
                  value={interviewForm.mode}
                  onChange={(e) => setInterviewForm({ ...interviewForm, mode: e.target.value })}
                  className={inputCls}
                >
                  <option value="ONLINE">Online</option>
                  <option value="IN_PERSON">In Person (Campus)</option>
                </select>
              </div>
              <div>
                <label className={labelCls}>Interview Date *</label>
                <input
                  type="date"
                  required
                  value={interviewForm.interviewDate}
                  onChange={(e) => setInterviewForm({ ...interviewForm, interviewDate: e.target.value })}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Interview Time *</label>
                <input
                  type="time"
                  required
                  value={interviewForm.interviewTime}
                  onChange={(e) => setInterviewForm({ ...interviewForm, interviewTime: e.target.value })}
                  className={inputCls}
                />
              </div>
            </div>
            <div>
              <label className={labelCls}>Venue or Meeting Link *</label>
              <input
                required
                placeholder="https://meet.google.com/... or Placement Block Room 204"
                value={interviewForm.venueOrLink}
                onChange={(e) => setInterviewForm({ ...interviewForm, venueOrLink: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Instructions</label>
              <textarea
                rows={2}
                placeholder="Join 10 minutes early with college ID and resume."
                value={interviewForm.instructions}
                onChange={(e) => setInterviewForm({ ...interviewForm, instructions: e.target.value })}
                className={inputCls}
              />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setInterviewTarget(null)} className={secondaryBtnCls}>
                Cancel
              </button>
              <button type="submit" className={primaryBtnCls}>
                Schedule Interview
              </button>
            </div>
          </form>
        )}
      </Modal>

      {/* Final Decision Modal */}
      <Modal
        open={Boolean(decisionTarget)}
        onClose={() => setDecisionTarget(null)}
        title="Publish Final Placement Decision"
        subtitle={decisionTarget ? `${decisionTarget.studentName} — ${decisionTarget.jobTitle}` : ''}
      >
        {decisionTarget && (
          <form onSubmit={submitDecision} className="space-y-4">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setDecisionForm({ ...decisionForm, resultStatus: 'SELECTED' })}
                className={`rounded-lg border py-2.5 text-xs font-semibold cursor-pointer ${
                  decisionForm.resultStatus === 'SELECTED'
                    ? 'border-[#84F40C] bg-[#84F40C]/15 text-[#9EFF00]'
                    : 'border-[#252A32] bg-[#121417] text-[#8B949E]'
                }`}
              >
                Mark Selected (Offer)
              </button>
              <button
                type="button"
                onClick={() => setDecisionForm({ ...decisionForm, resultStatus: 'NOT_SELECTED' })}
                className={`rounded-lg border py-2.5 text-xs font-semibold cursor-pointer ${
                  decisionForm.resultStatus === 'NOT_SELECTED'
                    ? 'border-rose-500 bg-rose-500/15 text-rose-300'
                    : 'border-[#252A32] bg-[#121417] text-[#8B949E]'
                }`}
              >
                Mark Not Selected
              </button>
            </div>

            {decisionForm.resultStatus === 'SELECTED' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Offered Role</label>
                  <input
                    value={decisionForm.offerRole}
                    onChange={(e) => setDecisionForm({ ...decisionForm, offerRole: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Final Package (LPA)</label>
                  <input
                    type="number"
                    step="0.1"
                    placeholder="7.5"
                    value={decisionForm.packageLpa}
                    onChange={(e) => setDecisionForm({ ...decisionForm, packageLpa: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Joining Location</label>
                  <input
                    placeholder="Chennai"
                    value={decisionForm.joiningLocation}
                    onChange={(e) => setDecisionForm({ ...decisionForm, joiningLocation: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Joining Date</label>
                  <input
                    type="date"
                    value={decisionForm.joiningDate}
                    onChange={(e) => setDecisionForm({ ...decisionForm, joiningDate: e.target.value })}
                    className={inputCls}
                  />
                </div>
              </div>
            )}

            <div>
              <label className={labelCls}>Notes / Feedback</label>
              <textarea
                rows={2}
                value={decisionForm.offerNotes}
                onChange={(e) => setDecisionForm({ ...decisionForm, offerNotes: e.target.value })}
                className={inputCls}
              />
            </div>

            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setDecisionTarget(null)} className={secondaryBtnCls}>
                Cancel
              </button>
              <button
                type="submit"
                className={decisionForm.resultStatus === 'SELECTED' ? primaryBtnCls : dangerBtnCls}
              >
                Confirm Decision
              </button>
            </div>
          </form>
        )}
      </Modal>
    </PageTransition>
  );
}
