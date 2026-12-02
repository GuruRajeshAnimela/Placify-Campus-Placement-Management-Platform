import { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Plus, Save, Trash2, Workflow } from 'lucide-react';
import { getErrorMessage, jobApi } from '../../api/clients';
import { useToast } from '../../context/ToastContext';
import { EmptyState, PageTransition, SkeletonCard } from '../../components/ui/MotionPrimitives';
import { inputCls, labelCls, primaryBtnCls, secondaryBtnCls } from '../../components/ui/FormControls';

export function HiringWorkflowPage() {
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [jobs, setJobs] = useState([]);
  const [selectedJobId, setSelectedJobId] = useState('');
  const [stages, setStages] = useState([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    jobApi
      .get('/api/jobs/my')
      .then((res) => {
        const list = res.data || [];
        setJobs(list);
        if (list.length > 0) {
          setSelectedJobId(String(list[0].id));
          setStages(list[0].stages || []);
        }
      })
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const handleJobChange = (jobId) => {
    setSelectedJobId(jobId);
    const found = jobs.find((j) => String(j.id) === jobId);
    setStages(found?.stages || []);
  };

  const addStage = () => {
    setStages((prev) => [
      ...prev,
      { stageName: 'New Stage', stageType: 'OTHER', description: '', scheduledDate: '' },
    ]);
  };

  const removeStage = (idx) => {
    if (stages.length <= 1) {
      toast.error('Workflow must have at least one stage');
      return;
    }
    setStages((prev) => prev.filter((_, i) => i !== idx));
  };

  const moveStage = (idx, dir) => {
    const next = idx + dir;
    if (next < 0 || next >= stages.length) return;
    const copy = [...stages];
    [copy[idx], copy[next]] = [copy[next], copy[idx]];
    setStages(copy);
  };

  const updateStage = (idx, field, val) => {
    setStages((prev) => prev.map((s, i) => (i === idx ? { ...s, [field]: val } : s)));
  };

  const handleSave = async () => {
    if (!selectedJobId) return;
    setSaving(true);
    try {
      const payload = stages.map((s, i) => ({
        stageOrder: i + 1,
        stageName: s.stageName,
        stageType: s.stageType || 'OTHER',
        description: s.description || null,
        scheduledDate: s.scheduledDate || null,
      }));
      const res = await jobApi.put(`/api/jobs/${selectedJobId}/stages`, payload);
      setStages(res.data);
      setJobs((prev) =>
        prev.map((j) => (String(j.id) === selectedJobId ? { ...j, stages: res.data } : j))
      );
      toast.success('Hiring workflow updated');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <SkeletonCard rows={5} />;

  if (jobs.length === 0) {
    return (
      <EmptyState
        icon={Workflow}
        title="No jobs available"
        description="Post a job opening first to configure its custom recruitment stages."
      />
    );
  }

  return (
    <PageTransition className="space-y-6 max-w-4xl">
      <div className="rounded-xl border border-[#252A32] bg-[#1C2026] p-5 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="flex-1">
          <label className={labelCls}>Select Job Opening</label>
          <select
            value={selectedJobId}
            onChange={(e) => handleJobChange(e.target.value)}
            className={inputCls}
          >
            {jobs.map((j) => (
              <option key={j.id} value={j.id}>
                {j.title} ({j.stages?.length || 0} stages)
              </option>
            ))}
          </select>
        </div>
        <button type="button" onClick={addStage} className={secondaryBtnCls}>
          <Plus className="h-4 w-4" />
          Add Stage
        </button>
      </div>

      <div className="rounded-xl border border-[#252A32] bg-[#1C2026] p-6 space-y-3">
        {stages.map((st, idx) => (
          <div
            key={idx}
            className="rounded-xl border border-[#252A32] bg-[#121417] p-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-center"
          >
            <div className="md:col-span-1">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#84F40C]/15 text-xs font-semibold text-[#9EFF00]">
                {idx + 1}
              </span>
            </div>
            <div className="md:col-span-3">
              <input
                value={st.stageName}
                onChange={(e) => updateStage(idx, 'stageName', e.target.value)}
                placeholder="Stage name"
                className={inputCls}
              />
            </div>
            <div className="md:col-span-2">
              <select
                value={st.stageType || 'OTHER'}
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
                value={st.description || ''}
                onChange={(e) => updateStage(idx, 'description', e.target.value)}
                placeholder="Stage instructions"
                className={inputCls}
              />
            </div>
            <div className="md:col-span-2">
              <input
                type="date"
                value={st.scheduledDate || ''}
                onChange={(e) => updateStage(idx, 'scheduledDate', e.target.value)}
                className={inputCls}
              />
            </div>
            <div className="md:col-span-1 flex items-center justify-end gap-1">
              <button type="button" onClick={() => moveStage(idx, -1)} className="p-1.5 text-[#6E7681] hover:text-white">
                <ArrowUp className="h-3.5 w-3.5" />
              </button>
              <button type="button" onClick={() => moveStage(idx, 1)} className="p-1.5 text-[#6E7681] hover:text-white">
                <ArrowDown className="h-3.5 w-3.5" />
              </button>
              <button type="button" onClick={() => removeStage(idx)} className="p-1.5 text-[#6E7681] hover:text-rose-400">
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}

        <div className="flex justify-end pt-3">
          <button onClick={handleSave} disabled={saving} className={primaryBtnCls}>
            <Save className="h-4 w-4" />
            <span>{saving ? 'Saving Workflow...' : 'Save Workflow'}</span>
          </button>
        </div>
      </div>
    </PageTransition>
  );
}
