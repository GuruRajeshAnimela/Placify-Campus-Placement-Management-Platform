import { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { getErrorMessage, studentApi } from '../../api/clients';
import { useToast } from '../../context/ToastContext';
import { PageTransition, SkeletonCard } from '../../components/ui/MotionPrimitives';
import { inputCls, labelCls, primaryBtnCls } from '../../components/ui/FormControls';

const DEPARTMENTS = ['CSE', 'IT', 'ECE', 'EEE', 'MECH', 'CIVIL', 'AIDS', 'AIML'];

export function StudentProfilePage() {
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    fullName: '',
    registrationNumber: '',
    phone: '',
    department: 'CSE',
    degree: 'B.Tech',
    graduationYear: 2026,
    cgpa: '',
    activeBacklogs: 0,
    skills: '',
    bio: '',
    linkedinUrl: '',
    githubUrl: '',
  });

  useEffect(() => {
    studentApi
      .get('/api/students/me')
      .then((res) => {
        const d = res.data;
        setForm({
          fullName: d.fullName || '',
          registrationNumber: d.registrationNumber || '',
          phone: d.phone || '',
          department: d.department || 'CSE',
          degree: d.degree || 'B.Tech',
          graduationYear: d.graduationYear || 2026,
          cgpa: d.cgpa ?? '',
          activeBacklogs: d.activeBacklogs ?? 0,
          skills: d.skills || '',
          bio: d.bio || '',
          linkedinUrl: d.linkedinUrl || '',
          githubUrl: d.githubUrl || '',
        });
      })
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await studentApi.put('/api/students/me', {
        ...form,
        graduationYear: Number(form.graduationYear),
        cgpa: Number(form.cgpa),
        activeBacklogs: Number(form.activeBacklogs),
      });
      toast.success('Student profile updated');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to save profile'));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <SkeletonCard rows={6} />;

  return (
    <PageTransition>
      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-[#252A32] bg-[#1C2026] p-6 space-y-6 max-w-4xl"
      >
        <div className="border-b border-[#252A32] pb-4">
          <h2 className="text-base font-semibold text-white">Academic & Personal Information</h2>
          <p className="mt-1 text-xs text-[#8B949E]">
            Eligibility checking uses your CGPA, department, graduation year, and active backlogs.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelCls}>Full Name *</label>
            <input
              required
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>University Registration Number *</label>
            <input
              required
              placeholder="e.g. VTU21CSE042"
              value={form.registrationNumber}
              onChange={(e) => setForm({ ...form, registrationNumber: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Phone Number</label>
            <input
              placeholder="+91 9876543210"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Department *</label>
            <select
              required
              value={form.department}
              onChange={(e) => setForm({ ...form, department: e.target.value })}
              className={inputCls}
            >
              {DEPARTMENTS.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelCls}>Degree *</label>
            <input
              required
              placeholder="B.Tech / B.E / MCA"
              value={form.degree}
              onChange={(e) => setForm({ ...form, degree: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Graduation Year *</label>
            <input
              type="number"
              required
              min={2020}
              max={2035}
              value={form.graduationYear}
              onChange={(e) => setForm({ ...form, graduationYear: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Current CGPA (0.00 - 10.00) *</label>
            <input
              type="number"
              step="0.01"
              min="0"
              max="10"
              required
              placeholder="8.45"
              value={form.cgpa}
              onChange={(e) => setForm({ ...form, cgpa: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Active Backlogs *</label>
            <input
              type="number"
              min="0"
              max="50"
              required
              value={form.activeBacklogs}
              onChange={(e) => setForm({ ...form, activeBacklogs: e.target.value })}
              className={inputCls}
            />
          </div>
        </div>

        <div>
          <label className={labelCls}>Technical Skills (comma-separated)</label>
          <input
            placeholder="Java, Spring Boot, React, MySQL, Data Structures"
            value={form.skills}
            onChange={(e) => setForm({ ...form, skills: e.target.value })}
            className={inputCls}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelCls}>LinkedIn URL</label>
            <input
              placeholder="https://linkedin.com/in/username"
              value={form.linkedinUrl}
              onChange={(e) => setForm({ ...form, linkedinUrl: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>GitHub URL</label>
            <input
              placeholder="https://github.com/username"
              value={form.githubUrl}
              onChange={(e) => setForm({ ...form, githubUrl: e.target.value })}
              className={inputCls}
            />
          </div>
        </div>

        <div>
          <label className={labelCls}>About / Bio</label>
          <textarea
            rows={3}
            placeholder="Brief summary of projects, certifications, and career interests..."
            value={form.bio}
            onChange={(e) => setForm({ ...form, bio: e.target.value })}
            className={inputCls}
          />
        </div>

        <div className="flex justify-end pt-2">
          <button type="submit" disabled={saving} className={primaryBtnCls}>
            <Save className="h-4 w-4" />
            <span>{saving ? 'Saving...' : 'Save Profile'}</span>
          </button>
        </div>
      </form>
    </PageTransition>
  );
}
