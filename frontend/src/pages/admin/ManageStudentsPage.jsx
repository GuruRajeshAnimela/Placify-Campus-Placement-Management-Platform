import { useEffect, useState } from 'react';
import { Download, Eye, GraduationCap, Search } from 'lucide-react';
import { getErrorMessage, studentApi } from '../../api/clients';
import { useToast } from '../../context/ToastContext';
import {
  EmptyState,
  Modal,
  PageTransition,
  SkeletonCard,
  StatusBadge,
} from '../../components/ui/MotionPrimitives';
import { inputCls, secondaryBtnCls } from '../../components/ui/FormControls';

export function ManageStudentsPage() {
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('ALL');
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    studentApi
      .get('/api/students')
      .then((res) => setStudents(res.data || []))
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const downloadResume = async (userId, name) => {
    try {
      const res = await studentApi.get(`/api/students/${userId}/resume?download=true`, {
        responseType: 'blob',
      });
      const blob = new Blob([res.data], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${(name || 'student').replace(/\s+/g, '_')}_resume.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Resume not uploaded'));
    }
  };

  const depts = ['ALL', ...Array.from(new Set(students.map((s) => s.department).filter(Boolean)))];
  const filtered = students.filter((s) => {
    if (department !== 'ALL' && s.department !== department) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      (s.fullName || '').toLowerCase().includes(q) ||
      (s.registrationNumber || '').toLowerCase().includes(q) ||
      (s.email || '').toLowerCase().includes(q) ||
      (s.skills || '').toLowerCase().includes(q)
    );
  });

  if (loading) return <SkeletonCard rows={5} />;

  return (
    <PageTransition className="space-y-4">
      <div className="rounded-xl border border-[#252A32] bg-[#1C2026] p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-3 h-4 w-4 text-[#6E7681]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, registration number, email, or skill..."
            className={`${inputCls} pl-10`}
          />
        </div>
        <select
          value={department}
          onChange={(e) => setDepartment(e.target.value)}
          className="rounded-lg border border-[#252A32] bg-[#121417] px-3.5 py-2.5 text-sm text-white focus:border-[#84F40C] focus:outline-none"
        >
          {depts.map((d) => (
            <option key={d} value={d}>{d === 'ALL' ? 'All Departments' : d}</option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={GraduationCap}
          title="No student profiles found"
          description="Registered students appear here once they open their profile."
        />
      ) : (
        <div className="rounded-xl border border-[#252A32] bg-[#1C2026] overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#252A32] bg-[#121417] text-[11px] uppercase tracking-wider text-[#6E7681]">
              <tr>
                <th className="px-4 py-3">Student</th>
                <th className="px-4 py-3">Reg No</th>
                <th className="px-4 py-3">Dept / Batch</th>
                <th className="px-4 py-3">CGPA</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Profile</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#252A32]">
              {filtered.map((s) => (
                <tr key={s.id} className="hover:bg-[#252A32]/30">
                  <td className="px-4 py-3.5">
                    <p className="font-medium text-white">{s.fullName}</p>
                    <p className="text-xs text-[#6E7681]">{s.email}</p>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-white">{s.registrationNumber || '—'}</td>
                  <td className="px-4 py-3.5 text-xs text-[#8B949E]">
                    {s.department || '—'} • {s.graduationYear || '—'}
                  </td>
                  <td className="px-4 py-3.5 text-xs font-semibold text-[#9EFF00]">
                    {s.cgpa ?? '—'}
                  </td>
                  <td className="px-4 py-3.5">
                    <StatusBadge status={s.placementStatus} />
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <button onClick={() => setSelected(s)} className={secondaryBtnCls}>
                      <Eye className="h-3.5 w-3.5" /> View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.fullName || ''}
        subtitle={selected ? `${selected.registrationNumber || 'No Reg No'} • ${selected.email}` : ''}
      >
        {selected && (
          <div className="space-y-4 text-sm">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-lg border border-[#252A32] bg-[#1C2026] p-3">
                <p className="text-[11px] text-[#6E7681]">Department</p>
                <p className="font-medium text-white">{selected.department || '—'}</p>
              </div>
              <div className="rounded-lg border border-[#252A32] bg-[#1C2026] p-3">
                <p className="text-[11px] text-[#6E7681]">CGPA</p>
                <p className="font-semibold text-[#9EFF00]">{selected.cgpa ?? '—'}</p>
              </div>
              <div className="rounded-lg border border-[#252A32] bg-[#1C2026] p-3">
                <p className="text-[11px] text-[#6E7681]">Backlogs</p>
                <p className="font-medium text-white">{selected.activeBacklogs}</p>
              </div>
              <div className="rounded-lg border border-[#252A32] bg-[#1C2026] p-3">
                <p className="text-[11px] text-[#6E7681]">Status</p>
                <StatusBadge status={selected.placementStatus} />
              </div>
            </div>
            {selected.skills && (
              <div>
                <p className="text-xs text-[#6E7681]">Skills</p>
                <p className="text-[#8B949E] mt-1">{selected.skills}</p>
              </div>
            )}
            {selected.hasResume && (
              <button
                onClick={() => downloadResume(selected.userId, selected.fullName)}
                className={secondaryBtnCls}
              >
                <Download className="h-4 w-4 text-[#84F40C]" />
                Download Resume ({selected.resumeFileName})
              </button>
            )}
          </div>
        )}
      </Modal>
    </PageTransition>
  );
}
