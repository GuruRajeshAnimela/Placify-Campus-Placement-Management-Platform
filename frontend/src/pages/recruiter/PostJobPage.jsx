import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowDown, ArrowUp, Plus, Save, Trash2 } from 'lucide-react';
import { getErrorMessage, jobApi } from '../../api/clients';
import { useToast } from '../../context/ToastContext';
import { PageTransition } from '../../components/ui/MotionPrimitives';
import { inputCls, labelCls, primaryBtnCls, secondaryBtnCls } from '../../components/ui/FormControls';

const DEFAULT_STAGES = [
  { stageName: 'Application', stageType: 'APPLICATION', description: 'Application & resume screening', scheduledDate: '' },
  { stageName: 'Online Assessment', stageType: 'ASSESSMENT', description: 'Aptitude & coding test', scheduledDate: '' },
  { stageName: 'Technical Interview', stageType: 'INTERVIEW', description: 'Core CS & system problem solving', scheduledDate: '' },
  { stageName: 'HR Interview', stageType: 'INTERVIEW', description: 'Culture & compensation fit', scheduledDate: '' },
  { stageName: 'Offer', stageType: 'OFFER', description: 'Final selection & offer letter', scheduledDate: '' },
];

export function PostJobPage() {
  const toast = useToast();
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    title: '',
    description: '',
    roleType: 'FULL_TIME',
    packageLpa: '7.50',
    stipend: '',
    location: 'Chennai',
    workMode: 'HYBRID',
    requiredSkills: 'Java, Spring Boot, SQL, Problem Solving',
    applicationDeadline: '',
    openingsCount: 10,
    minCgpa: '7.00',
    maxBacklogs: 0,
    allowedDepartments: 'CSE,IT,ECE',
    graduationYears: '2026',
    additionalNotes: '',
  });
  const [stages, setStages] = useState(DEFAULT_STAGES);

  const addStage = () => {
    setStages((prev) => [
      ...prev,
      { stageName: 'Custom Stage', stageType: 'OTHER', description: '', scheduledDate: '' },
    ]);
  };

  const removeStage = (idx) => {
    if (stages.length <= 1) return;
    setStages((prev) => prev.filter((_, i) => i !== idx));
  };

  const moveStage = (idx, dir) => {
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= stages.length) return;
    const copy = [...stages];
    [copy[idx], copy[nextIdx]] = [copy[nextIdx], copy[idx]];
    setStages(copy);
  };

  const updateStage = (idx, field, val) => {
    setStages((prev) => prev.map((s, i) => (i === idx ? { ...s, [field]: val } : s)));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await jobApi.post('/api/jobs', {
        title: form.title,
        description: form.description,
        roleType: form.roleType,
        packageLpa: form.packageLpa ? Number(form.packageLpa) : null,
        stipend: form.stipend || null,
        location: form.location,
        workMode: form.workMode,
        requiredSkills: form.requiredSkills,
        applicationDeadline: form.applicationDeadline || null,
        openingsCount: Number(form.openingsCount || 1),
        eligibilityCriteria: {
          minCgpa: Number(form.minCgpa || 0),
          maxBacklogs: Number(form.maxBacklogs || 0),
          allowedDepartments: form.allowedDepartments || 'ALL',
          graduationYears: form.graduationYears || 'ALL',
          additionalNotes: form.additionalNotes || null,
        },
        stages: stages.map((s, i) => ({
          stageOrder: i + 1,
          stageName: s.stageName,
          stageType: s.stageType,
          description: s.description || null,
          scheduledDate: s.scheduledDate || null,
        })),
      });
      toast.success('Job posted and submitted for university admin approval');
      navigate('/recruiter/jobs');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to create job posting'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <PageTransition className="max-w-4xl">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="rounded-xl border border-[#252A32] bg-[#1C2026] p-6 space-y-4">
          <h2 className="text-base font-semibold text-white">Role & Compensation Details</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Job Title *</label>
              <input
                required
                placeholder="Software Engineer (Ninja / Digital)"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Role Type *</label>
              <select
                value={form.roleType}
                onChange={(e) => setForm({ ...form, roleType: e.target.value })}
                className={inputCls}
              >
                <option value="FULL_TIME">Full Time</option>
                <option value="INTERNSHIP">Internship</option>
                <option value="PPO">PPO</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Package (LPA)</label>
              <input
                type="number"
                step="0.1"
                min="0"
                value={form.packageLpa}
                onChange={(e) => setForm({ ...form, packageLpa: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Stipend (if Internship)</label>
              <input
                placeholder="e.g. ₹35,000 / month"
                value={form.stipend}
                onChange={(e) => setForm({ ...form, stipend: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Location *</label>
              <input
                required
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Work Mode *</label>
              <select
                value={form.workMode}
                onChange={(e) => setForm({ ...form, workMode: e.target.value })}
                className={inputCls}
              >
                <option value="ONSITE">Onsite</option>
                <option value="HYBRID">Hybrid</option>
                <option value="REMOTE">Remote</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Application Deadline</label>
              <input
                type="date"
                value={form.applicationDeadline}
                onChange={(e) => setForm({ ...form, applicationDeadline: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Number of Openings</label>
              <input
                type="number"
                min="1"
                value={form.openingsCount}
                onChange={(e) => setForm({ ...form, openingsCount: e.target.value })}
                className={inputCls}
              />
            </div>
          </div>

          <div>
            <label className={labelCls}>Required Skills (comma-separated)</label>
            <input
              value={form.requiredSkills}
              onChange={(e) => setForm({ ...form, requiredSkills: e.target.value })}
              className={inputCls}
            />
          </div>

          <div>
            <label className={labelCls}>Job Description *</label>
            <textarea
              required
              rows={4}
              placeholder="Responsibilities, tech stack, and growth path..."
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className={inputCls}
            />
          </div>
        </div>

        <div className="rounded-xl border border-[#252A32] bg-[#1C2026] p-6 space-y-4">
          <h2 className="text-base font-semibold text-white">Eligibility Criteria</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Minimum CGPA</label>
              <input
                type="number"
                step="0.1"
                min="0"
                max="10"
                value={form.minCgpa}
                onChange={(e) => setForm({ ...form, minCgpa: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Max Active Backlogs</label>
              <input
                type="number"
                min="0"
                value={form.maxBacklogs}
                onChange={(e) => setForm({ ...form, maxBacklogs: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Allowed Departments (comma-separated or ALL)</label>
              <input
                value={form.allowedDepartments}
                onChange={(e) => setForm({ ...form, allowedDepartments: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Graduation Years (comma-separated or ALL)</label>
              <input
                value={form.graduationYears}
                onChange={(e) => setForm({ ...form, graduationYears: e.target.value })}
                className={inputCls}
              />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-[#252A32] bg-[#1C2026] p-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-white">Custom Hiring Workflow</h2>
              <p className="text-xs text-[#8B949E]">
                Configure the exact recruitment stages candidates will see on their progress tracker.
              </p>
            </div>
            <button type="button" onClick={addStage} className={secondaryBtnCls}>
              <Plus className="h-4 w-4" />
              Add Stage
            </button>
          </div>

          <div className="space-y-3">
            {stages.map((st, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-[#252A32] bg-[#121417] p-3.5 grid grid-cols-1 md:grid-cols-12 gap-3 items-center"
              >
                <div className="md:col-span-1 flex items-center gap-1">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#84F40C]/15 text-xs font-semibold text-[#9EFF00]">
                    {idx + 1}
                  </span>
                </div>
                <div className="md:col-span-3">
                  <input
                    required
                    value={st.stageName}
                    onChange={(e) => updateStage(idx, 'stageName', e.target.value)}
                    placeholder="Stage name"
                    className={inputCls}
                  />
                </div>
                <div className="md:col-span-2">
                  <select
                    value={st.stageType}
                    onChange={(e) => updateStage(idx, 'stageType', e.target.value)}
                    className={inputCls}
                  >
                    <option value="APPLICATION">Application</option>
                    <option value="ASSESSMENT">Assessment</option>
                    <option value="INTERVIEW">Interview</option>
                    <option value="OFFER">Offer</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>
                <div className="md:col-span-3">
                  <input
                    value={st.description}
                    onChange={(e) => updateStage(idx, 'description', e.target.value)}
                    placeholder="Description"
                    className={inputCls}
                  />
                </div>
                <div className="md:col-span-2">
                  <input
                    type="date"
                    value={st.scheduledDate}
                    onChange={(e) => updateStage(idx, 'scheduledDate', e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div className="md:col-span-1 flex items-center justify-end gap-1">
                  <button
                    type="button"
                    onClick={() => moveStage(idx, -1)}
                    className="p-1.5 text-[#6E7681] hover:text-white"
                    title="Move up"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveStage(idx, 1)}
                    className="p-1.5 text-[#6E7681] hover:text-white"
                    title="Move down"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeStage(idx)}
                    className="p-1.5 text-[#6E7681] hover:text-rose-400"
                    title="Remove"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-end">
          <button type="submit" disabled={saving} className={primaryBtnCls}>
            <Save className="h-4 w-4" />
            <span>{saving ? 'Publishing...' : 'Submit Job Posting'}</span>
          </button>
        </div>
      </form>
    </PageTransition>
  );
}
