import { useEffect, useState } from 'react';
import { Save, Sliders, Trash2 } from 'lucide-react';
import { getErrorMessage, jobApi } from '../../api/clients';
import { useToast } from '../../context/ToastContext';
import { EmptyState, PageTransition, SkeletonCard } from '../../components/ui/MotionPrimitives';
import { dangerBtnCls, inputCls, labelCls, primaryBtnCls } from '../../components/ui/FormControls';

export function EligibilityManagementPage() {
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [rules, setRules] = useState([]);
  const [form, setForm] = useState({
    department: 'ALL',
    minCgpa: '6.00',
    maxActiveBacklogs: 0,
    allowPlacedStudents: false,
  });

  const load = async () => {
    try {
      const res = await jobApi.get('/api/eligibility-rules');
      setRules(res.data || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      await jobApi.put('/api/eligibility-rules', {
        department: form.department,
        minCgpa: Number(form.minCgpa),
        maxActiveBacklogs: Number(form.maxActiveBacklogs),
        allowPlacedStudents: form.allowPlacedStudents,
      });
      toast.success('Eligibility rule saved');
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleDelete = async (id) => {
    try {
      await jobApi.delete(`/api/eligibility-rules/${id}`);
      toast.success('Rule deleted');
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (loading) return <SkeletonCard rows={4} />;

  return (
    <PageTransition className="space-y-6 max-w-4xl">
      <form
        onSubmit={handleSave}
        className="rounded-xl border border-[#252A32] bg-[#1C2026] p-6 space-y-4"
      >
        <div>
          <h2 className="text-base font-semibold text-white">University & Department Placement Policy</h2>
          <p className="text-xs text-[#8B949E] mt-0.5">
            Define baseline CGPA, backlog limits, and whether already-placed students can apply to additional drives.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className={labelCls}>Department (ALL or e.g. CSE)</label>
            <input
              required
              value={form.department}
              onChange={(e) => setForm({ ...form, department: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Minimum CGPA</label>
            <input
              type="number"
              step="0.1"
              min="0"
              max="10"
              required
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
              required
              value={form.maxActiveBacklogs}
              onChange={(e) => setForm({ ...form, maxActiveBacklogs: e.target.value })}
              className={inputCls}
            />
          </div>
        </div>

        <label className="inline-flex items-center gap-2 text-xs text-[#8B949E] cursor-pointer">
          <input
            type="checkbox"
            checked={form.allowPlacedStudents}
            onChange={(e) => setForm({ ...form, allowPlacedStudents: e.target.checked })}
            className="accent-[#84F40C]"
          />
          Allow already-placed students to apply for additional drives
        </label>

        <div className="flex justify-end">
          <button type="submit" className={primaryBtnCls}>
            <Save className="h-4 w-4" />
            Save Rule
          </button>
        </div>
      </form>

      {rules.length === 0 ? (
        <EmptyState
          icon={Sliders}
          title="No custom university rules configured"
          description="Add a rule above to enforce university-wide or department-specific placement criteria."
        />
      ) : (
        <div className="rounded-xl border border-[#252A32] bg-[#1C2026] overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#252A32] bg-[#121417] text-[11px] uppercase tracking-wider text-[#6E7681]">
              <tr>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3">Min CGPA</th>
                <th className="px-4 py-3">Max Backlogs</th>
                <th className="px-4 py-3">Allow Placed</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#252A32]">
              {rules.map((r) => (
                <tr key={r.id}>
                  <td className="px-4 py-3 font-medium text-white">{r.department}</td>
                  <td className="px-4 py-3 text-[#9EFF00] font-semibold">{r.minCgpa}</td>
                  <td className="px-4 py-3 text-[#8B949E]">{r.maxActiveBacklogs}</td>
                  <td className="px-4 py-3 text-xs text-white">
                    {r.allowPlacedStudents ? 'Yes' : 'Restricted'}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button onClick={() => handleDelete(r.id)} className={dangerBtnCls}>
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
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
