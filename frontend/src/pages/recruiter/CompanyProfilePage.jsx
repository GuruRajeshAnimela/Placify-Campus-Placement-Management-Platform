import { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { getErrorMessage, jobApi } from '../../api/clients';
import { useToast } from '../../context/ToastContext';
import { PageTransition, SkeletonCard, StatusBadge } from '../../components/ui/MotionPrimitives';
import { inputCls, labelCls, primaryBtnCls } from '../../components/ui/FormControls';

export function CompanyProfilePage() {
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [company, setCompany] = useState(null);
  const [form, setForm] = useState({
    name: '',
    logoUrl: '',
    industry: '',
    website: '',
    description: '',
    contactName: '',
    contactEmail: '',
    contactPhone: '',
    location: '',
  });

  useEffect(() => {
    jobApi
      .get('/api/companies/me')
      .then((res) => {
        if (res.data) {
          setCompany(res.data);
          setForm({
            name: res.data.name || '',
            logoUrl: res.data.logoUrl || '',
            industry: res.data.industry || '',
            website: res.data.website || '',
            description: res.data.description || '',
            contactName: res.data.contactName || '',
            contactEmail: res.data.contactEmail || '',
            contactPhone: res.data.contactPhone || '',
            location: res.data.location || '',
          });
        }
      })
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await jobApi.put('/api/companies/me', form);
      setCompany(res.data);
      toast.success('Company profile saved');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Unable to save company profile'));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <SkeletonCard rows={6} />;

  return (
    <PageTransition className="max-w-4xl space-y-5">
      {company && (
        <div className="rounded-xl border border-[#252A32] bg-[#1C2026] p-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs text-[#6E7681]">Verification Status</p>
            <p className="text-sm font-medium text-white mt-0.5">
              {company.verificationNotes || 'Reviewed by University Placement Cell'}
            </p>
          </div>
          <StatusBadge status={company.verificationStatus} />
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-[#252A32] bg-[#1C2026] p-6 space-y-5"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelCls}>Company Name *</label>
            <input
              required
              placeholder="Tata Consultancy Services"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Industry *</label>
            <input
              required
              placeholder="Information Technology & Consulting"
              value={form.industry}
              onChange={(e) => setForm({ ...form, industry: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Website</label>
            <input
              placeholder="https://www.company.com"
              value={form.website}
              onChange={(e) => setForm({ ...form, website: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Headquarters / Location</label>
            <input
              placeholder="Chennai / Bengaluru"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Primary Contact Name *</label>
            <input
              required
              placeholder="Vikram Mehta"
              value={form.contactName}
              onChange={(e) => setForm({ ...form, contactName: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Contact Email *</label>
            <input
              type="email"
              required
              placeholder="campus-hr@company.com"
              value={form.contactEmail}
              onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Contact Phone</label>
            <input
              placeholder="+91 98400 12345"
              value={form.contactPhone}
              onChange={(e) => setForm({ ...form, contactPhone: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Company Logo URL (optional)</label>
            <input
              placeholder="https://..."
              value={form.logoUrl}
              onChange={(e) => setForm({ ...form, logoUrl: e.target.value })}
              className={inputCls}
            />
          </div>
        </div>

        <div>
          <label className={labelCls}>Company Description *</label>
          <textarea
            required
            rows={4}
            placeholder="Describe your company, engineering culture, and campus programs..."
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className={inputCls}
          />
        </div>

        <div className="flex justify-end">
          <button type="submit" disabled={saving} className={primaryBtnCls}>
            <Save className="h-4 w-4" />
            <span>{saving ? 'Saving...' : 'Save Company Profile'}</span>
          </button>
        </div>
      </form>
    </PageTransition>
  );
}
