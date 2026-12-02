import { useEffect, useState } from 'react';
import { Download, Eye, FileText, Trash2, UploadCloud } from 'lucide-react';
import { getErrorMessage, studentApi } from '../../api/clients';
import { useToast } from '../../context/ToastContext';
import { PageTransition, SkeletonCard } from '../../components/ui/MotionPrimitives';
import { dangerBtnCls, primaryBtnCls, secondaryBtnCls } from '../../components/ui/FormControls';

export function StudentResumePage() {
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [profile, setProfile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);

  const loadProfile = async () => {
    try {
      const res = await studentApi.get('/api/students/me');
      setProfile(res.data);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, []);

  const handleUpload = async (file) => {
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.pdf') || (file.type && !file.type.includes('pdf'))) {
      toast.error('Please upload a valid PDF file');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('PDF file size must be 5 MB or less');
      return;
    }

    const formData = new FormData();
    formData.append('file', file);
    setUploading(true);
    try {
      const res = await studentApi.post('/api/students/me/resume', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setProfile(res.data);
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
        setPreviewUrl(null);
      }
      toast.success('Resume uploaded successfully');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Resume upload failed'));
    } finally {
      setUploading(false);
    }
  };

  const handlePreviewOrDownload = async (download = false) => {
    try {
      const res = await studentApi.get(`/api/students/me/resume?download=${download}`, {
        responseType: 'blob',
      });
      const blob = new Blob([res.data], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      if (download) {
        const a = document.createElement('a');
        a.href = url;
        a.download = profile?.resumeFileName || 'resume.pdf';
        a.click();
        URL.revokeObjectURL(url);
      } else {
        if (previewUrl) URL.revokeObjectURL(previewUrl);
        setPreviewUrl(url);
      }
    } catch (err) {
      toast.error(getErrorMessage(err, 'Unable to load resume'));
    }
  };

  const handleDelete = async () => {
    try {
      await studentApi.delete('/api/students/me/resume');
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
        setPreviewUrl(null);
      }
      toast.success('Resume deleted');
      loadProfile();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (loading) return <SkeletonCard rows={4} />;

  return (
    <PageTransition className="space-y-6 max-w-4xl">
      <div className="rounded-xl border border-[#252A32] bg-[#1C2026] p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-white">PDF Resume</h2>
            <p className="mt-1 text-xs text-[#8B949E]">
              Upload a clean, single PDF resume (max 5 MB). Recruiters view this when reviewing your application.
            </p>
          </div>

          <label className={`${primaryBtnCls} cursor-pointer`}>
            <UploadCloud className="h-4 w-4" />
            <span>{uploading ? 'Uploading...' : profile?.hasResume ? 'Replace Resume' : 'Upload PDF'}</span>
            <input
              type="file"
              accept="application/pdf,.pdf"
              className="hidden"
              disabled={uploading}
              onChange={(e) => handleUpload(e.target.files?.[0])}
            />
          </label>
        </div>

        {profile?.hasResume ? (
          <div className="mt-6 rounded-xl border border-[#252A32] bg-[#121417] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#84F40C]/30 bg-[#84F40C]/10 text-[#9EFF00] shrink-0">
                <FileText className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium text-white truncate">{profile.resumeFileName}</p>
                <p className="text-xs text-[#6E7681]">
                  {(profile.resumeFileSize / 1024).toFixed(1)} KB • Uploaded{' '}
                  {profile.resumeUploadedAt ? new Date(profile.resumeUploadedAt).toLocaleString() : ''}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button onClick={() => handlePreviewOrDownload(false)} className={secondaryBtnCls}>
                <Eye className="h-4 w-4" />
                <span>Preview</span>
              </button>
              <button onClick={() => handlePreviewOrDownload(true)} className={secondaryBtnCls}>
                <Download className="h-4 w-4" />
                <span>Download</span>
              </button>
              <button onClick={handleDelete} className={dangerBtnCls}>
                <Trash2 className="h-4 w-4" />
                <span>Delete</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-6 rounded-xl border border-dashed border-[#252A32] bg-[#121417] p-8 text-center">
            <UploadCloud className="h-8 w-8 text-[#6E7681] mx-auto mb-2" />
            <p className="text-sm text-white font-medium">No resume uploaded yet</p>
            <p className="text-xs text-[#6E7681] mt-1">PDF format only, up to 5 MB</p>
          </div>
        )}
      </div>

      {previewUrl && (
        <div className="rounded-xl border border-[#252A32] bg-[#1C2026] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium text-white">Resume Preview</h3>
            <button
              onClick={() => {
                URL.revokeObjectURL(previewUrl);
                setPreviewUrl(null);
              }}
              className="text-xs text-[#8B949E] hover:text-white"
            >
              Close Preview
            </button>
          </div>
          <iframe
            src={previewUrl}
            title="Resume Preview"
            className="w-full h-[640px] rounded-lg border border-[#252A32] bg-[#0D0F12]"
          />
        </div>
      )}
    </PageTransition>
  );
}
