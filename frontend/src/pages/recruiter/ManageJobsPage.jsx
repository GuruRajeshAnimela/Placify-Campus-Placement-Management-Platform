import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, Lock, PlusCircle, Trash2, Unlock, Edit3 } from 'lucide-react';
import { getErrorMessage, jobApi } from '../../api/clients';
import { useToast } from '../../context/ToastContext';
import {
  EmptyState,
  Modal,
  PageTransition,
  SkeletonCard,
  StatusBadge,
} from '../../components/ui/MotionPrimitives';
import { dangerBtnCls, inputCls, labelCls, primaryBtnCls, secondaryBtnCls } from '../../components/ui/FormControls';

export function ManageJobsPage() {
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [jobs, setJobs] = useState([]);
  const [editingJob, setEditingJob] = useState(null);
  const [saving, setSaving] = useState(false);

  const loadJobs = async () => {
    try {
      const res = await jobApi.get('/api/jobs/my');
      setJobs(res.data || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadJobs();
  }, []);

  const toggleStatus = async (job) => {
    const nextStatus = job.status === 'OPEN' ? 'CLOSED' : 'OPEN';
    try {
      await jobApi.patch(`/api/jobs/${job.id}/status`, { status: nextStatus });
      toast.success(`Job marked ${nextStatus}`);
      loadJobs();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleDelete = async (jobId) => {
    try {
      await jobApi.delete(`/api/jobs/${jobId}`);
      toast.success('Job deleted');
      loadJobs();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editingJob) return;
    setSaving(true);
    try {
      await jobApi.put(`/api/jobs/${editingJob.id}`, {
        title: editingJob.title,
        description: editingJob.description,
        roleType: editingJob.roleType,
        packageLpa: editingJob.packageLpa ? Number(editingJob.packageLpa) : null,
        stipend: editingJob.stipend || null,
        location: editingJob.location,
        workMode: editingJob.workMode,
        requiredSkills: editingJob.requiredSkills,
        applicationDeadline: editingJob.applicationDeadline || null,
        openingsCount: Number(editingJob.openingsCount || 1),
        eligibilityCriteria: {
          minCgpa: Number(editingJob.eligibilityCriteria?.minCgpa || 0),
          maxBacklogs: Number(editingJob.eligibilityCriteria?.maxBacklogs || 0),
          allowedDepartments: editingJob.eligibilityCriteria?.allowedDepartments || 'ALL',
          graduationYears: editingJob.eligibilityCriteria?.graduationYears || 'ALL',
        },
        stages: editingJob.stages,
      });
      toast.success('Job updated');
      setEditingJob(null);
      loadJobs();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <SkeletonCard rows={5} />;

  return (
    <PageTransition className="space-y-4">
      <div className="flex justify-end">
        <Link to="/recruiter/jobs/new" className={primaryBtnCls}>
          <PlusCircle className="h-4 w-4" />
          Post New Job
        </Link>
      </div>

      {jobs.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No jobs posted yet"
          description="Create your first campus job opening once your company is verified."
        />
      ) : (
        <div className="space-y-3">
          {jobs.map((job) => (
            <div
              key={job.id}
              className="rounded-xl border border-[#252A32] bg-[#1C2026] p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h3 className="text-base font-semibold text-white">{job.title}</h3>
                  <StatusBadge status={job.approvalStatus} />
                  <StatusBadge status={job.status} />
                </div>
                <p className="text-xs text-[#8B949E]">
                  {job.location} • {job.workMode} • {job.packageLpa ? `${job.packageLpa} LPA` : job.roleType} •{' '}
                  {job.stages?.length || 0} stages
                </p>
                {job.approvalNotes && (
                  <p className="text-xs text-[#6E7681]">Admin Note: {job.approvalNotes}</p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button onClick={() => setEditingJob(job)} className={secondaryBtnCls}>
                  <Edit3 className="h-3.5 w-3.5" />
                  Edit
                </button>
                <button onClick={() => toggleStatus(job)} className={secondaryBtnCls}>
                  {job.status === 'OPEN' ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5" />}
                  {job.status === 'OPEN' ? 'Close' : 'Reopen'}
                </button>
                <button onClick={() => handleDelete(job.id)} className={dangerBtnCls}>
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={Boolean(editingJob)}
        onClose={() => setEditingJob(null)}
        title="Edit Job Opening"
      >
        {editingJob && (
          <form onSubmit={handleSaveEdit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelCls}>Title</label>
                <input
                  required
                  value={editingJob.title}
                  onChange={(e) => setEditingJob({ ...editingJob, title: e.target.value })}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Package (LPA)</label>
                <input
                  type="number"
                  step="0.1"
                  value={editingJob.packageLpa || ''}
                  onChange={(e) => setEditingJob({ ...editingJob, packageLpa: e.target.value })}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Location</label>
                <input
                  required
                  value={editingJob.location}
                  onChange={(e) => setEditingJob({ ...editingJob, location: e.target.value })}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Min CGPA</label>
                <input
                  type="number"
                  step="0.1"
                  value={editingJob.eligibilityCriteria?.minCgpa ?? 0}
                  onChange={(e) =>
                    setEditingJob({
                      ...editingJob,
                      eligibilityCriteria: { ...editingJob.eligibilityCriteria, minCgpa: e.target.value },
                    })
                  }
                  className={inputCls}
                />
              </div>
            </div>
            <div>
              <label className={labelCls}>Description</label>
              <textarea
                rows={4}
                required
                value={editingJob.description}
                onChange={(e) => setEditingJob({ ...editingJob, description: e.target.value })}
                className={inputCls}
              />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setEditingJob(null)} className={secondaryBtnCls}>
                Cancel
              </button>
              <button type="submit" disabled={saving} className={primaryBtnCls}>
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </PageTransition>
  );
}
