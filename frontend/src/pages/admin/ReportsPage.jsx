import { useEffect, useState } from 'react';
import { Building2, Download, PlusCircle } from 'lucide-react';
import { applicationApi, authApi, getErrorMessage, studentApi } from '../../api/clients';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { Modal, PageTransition, SkeletonCard } from '../../components/ui/MotionPrimitives';
import { inputCls, labelCls, primaryBtnCls, secondaryBtnCls } from '../../components/ui/FormControls';

export function ReportsPage() {
  const { fetchUniversities } = useAuth();
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [appStats, setAppStats] = useState(null);
  const [studentStats, setStudentStats] = useState(null);
  const [results, setResults] = useState([]);
  const [onboardOpen, setOnboardOpen] = useState(false);
  const [uniForm, setUniForm] = useState({
    code: '',
    name: '',
    shortName: '',
    domain: '',
    location: '',
    tagline: '',
    adminFullName: '',
    adminEmail: '',
    adminPassword: '',
  });

  useEffect(() => {
    Promise.all([
      applicationApi.get('/api/applications/stats'),
      studentApi.get('/api/students/stats'),
      applicationApi.get('/api/results/university'),
    ])
      .then(([aRes, sRes, rRes]) => {
        setAppStats(aRes.data);
        setStudentStats(sRes.data);
        setResults(rRes.data || []);
      })
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const exportCsv = () => {
    const header = 'Student,RegistrationNumber,Department,Company,Role,PackageLPA,Status,PublishedAt\n';
    const rows = results
      .map((r) =>
        [
          r.studentName,
          r.registrationNumber || '',
          r.department || '',
          r.companyName,
          r.offerRole || r.jobTitle,
          r.packageLpa || '',
          r.resultStatus,
          r.publishedAt || '',
        ]
          .map((v) => `"${String(v).replaceAll('"', '""')}"`)
          .join(',')
      )
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'placify_placement_report.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleOnboard = async (e) => {
    e.preventDefault();
    try {
      await authApi.post('/api/universities', uniForm);
      toast.success(`Partner university PLACIFY × ${uniForm.shortName.toUpperCase()} onboarded`);
      setOnboardOpen(false);
      setUniForm({
        code: '',
        name: '',
        shortName: '',
        domain: '',
        location: '',
        tagline: '',
        adminFullName: '',
        adminEmail: '',
        adminPassword: '',
      });
      fetchUniversities();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (loading) return <SkeletonCard rows={5} />;

  const companyEntries = Object.entries(appStats?.companyPlacements || {});
  const deptEntries = Object.entries(appStats?.departmentPlacements || {});
  const studentDeptEntries = Object.entries(studentStats?.departmentCounts || {});

  return (
    <PageTransition className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-[#8B949E]">
          Download placement records or onboard additional partner universities onto Placify.
        </p>
        <div className="flex flex-wrap gap-2.5">
          <button onClick={() => setOnboardOpen(true)} className={secondaryBtnCls}>
            <Building2 className="h-4 w-4 text-[#84F40C]" />
            Onboard Partner University
          </button>
          <button onClick={exportCsv} className={primaryBtnCls}>
            <Download className="h-4 w-4" />
            Export Placement CSV
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-xl border border-[#252A32] bg-[#1C2026] p-5 space-y-3">
          <h3 className="text-sm font-semibold text-white">Company-wise Selections</h3>
          {companyEntries.length === 0 ? (
            <p className="text-xs text-[#6E7681]">No selections recorded yet.</p>
          ) : (
            <div className="space-y-2.5">
              {companyEntries.map(([company, count]) => (
                <div key={company} className="flex items-center justify-between text-xs">
                  <span className="text-white">{company}</span>
                  <span className="font-semibold text-[#9EFF00]">{count} placed</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-[#252A32] bg-[#1C2026] p-5 space-y-3">
          <h3 className="text-sm font-semibold text-white">Department-wise Breakdown</h3>
          {studentDeptEntries.length === 0 && deptEntries.length === 0 ? (
            <p className="text-xs text-[#6E7681]">No department records yet.</p>
          ) : (
            <div className="space-y-2.5">
              {(deptEntries.length ? deptEntries : studentDeptEntries).map(([dept, count]) => (
                <div key={dept} className="flex items-center justify-between text-xs">
                  <span className="text-white">{dept}</span>
                  <span className="font-semibold text-[#9EFF00]">
                    {deptEntries.length ? `${count} placed` : `${count} students`}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <Modal
        open={onboardOpen}
        onClose={() => setOnboardOpen(false)}
        title="Onboard Partner University"
        subtitle="Creates an isolated university tenant and its initial Admin account"
      >
        <form onSubmit={handleOnboard} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>University Code *</label>
              <input
                required
                placeholder="SRM"
                value={uniForm.code}
                onChange={(e) => setUniForm({ ...uniForm, code: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Header Brand Name *</label>
              <input
                required
                placeholder="SRM TECH"
                value={uniForm.shortName}
                onChange={(e) => setUniForm({ ...uniForm, shortName: e.target.value })}
                className={inputCls}
              />
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>Official Full Name *</label>
              <input
                required
                placeholder="SRM Institute of Science and Technology"
                value={uniForm.name}
                onChange={(e) => setUniForm({ ...uniForm, name: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Location</label>
              <input
                placeholder="Chennai, India"
                value={uniForm.location}
                onChange={(e) => setUniForm({ ...uniForm, location: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Domain</label>
              <input
                placeholder="srmist.edu.in"
                value={uniForm.domain}
                onChange={(e) => setUniForm({ ...uniForm, domain: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Admin Name *</label>
              <input
                required
                placeholder="Placement Director"
                value={uniForm.adminFullName}
                onChange={(e) => setUniForm({ ...uniForm, adminFullName: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Admin Email *</label>
              <input
                type="email"
                required
                placeholder="admin@srmist.edu.in"
                value={uniForm.adminEmail}
                onChange={(e) => setUniForm({ ...uniForm, adminEmail: e.target.value })}
                className={inputCls}
              />
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>Initial Admin Password *</label>
              <input
                type="password"
                required
                minLength={6}
                value={uniForm.adminPassword}
                onChange={(e) => setUniForm({ ...uniForm, adminPassword: e.target.value })}
                className={inputCls}
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setOnboardOpen(false)} className={secondaryBtnCls}>
              Cancel
            </button>
            <button type="submit" className={primaryBtnCls}>
              <PlusCircle className="h-4 w-4" />
              Onboard University
            </button>
          </div>
        </form>
      </Modal>
    </PageTransition>
  );
}
