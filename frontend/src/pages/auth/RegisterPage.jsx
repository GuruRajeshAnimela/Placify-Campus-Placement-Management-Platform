import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight, Building2, GraduationCap, Briefcase, Lock, Mail, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../api/clients';
import { BrandMark } from '../../components/ui/BrandMark';
import { inputCls, labelCls, primaryBtnCls } from '../../components/ui/FormControls';

export function RegisterPage() {
  const { universities, selectedUniversity, choosePortalUniversity, registerStudent, registerRecruiter } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [roleTab, setRoleTab] = useState('STUDENT');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [universityId, setUniversityId] = useState(() => selectedUniversity?.id || '');
  const [submitting, setSubmitting] = useState(false);

  const effectiveUni = universities.find((u) => String(u.id) === String(universityId)) || selectedUniversity;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const targetUniId = Number(universityId || selectedUniversity?.id);
    if (!targetUniId) {
      toast.error('Please select a partner university');
      return;
    }

    setSubmitting(true);
    try {
      const payload = { fullName, email, password, universityId: targetUniId };
      const user =
        roleTab === 'STUDENT'
          ? await registerStudent(payload)
          : await registerRecruiter(payload);
      toast.success('Account created successfully');
      navigate(user.role === 'STUDENT' ? '/student' : '/recruiter');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Registration failed'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0D0F12] flex flex-col justify-center px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="w-full max-w-md mx-auto"
      >
        <div className="mb-8 flex flex-col items-center text-center">
          <BrandMark university={effectiveUni} size="lg" showTagline />
          <h2 className="mt-6 text-2xl font-semibold tracking-tight text-white">
            Create Your Account
          </h2>
          <p className="mt-1.5 text-sm text-[#8B949E]">
            Register as a Student or Corporate Recruiter
          </p>
        </div>

        <div className="rounded-2xl border border-[#252A32] bg-[#1C2026] p-6 sm:p-7">
          <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#121417] border border-[#252A32] mb-5">
            <button
              type="button"
              onClick={() => setRoleTab('STUDENT')}
              className={`flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-semibold transition-colors cursor-pointer ${
                roleTab === 'STUDENT'
                  ? 'bg-[#84F40C] text-[#0D0F12]'
                  : 'text-[#8B949E] hover:text-white'
              }`}
            >
              <GraduationCap className="h-4 w-4" />
              Student
            </button>
            <button
              type="button"
              onClick={() => setRoleTab('RECRUITER')}
              className={`flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-semibold transition-colors cursor-pointer ${
                roleTab === 'RECRUITER'
                  ? 'bg-[#84F40C] text-[#0D0F12]'
                  : 'text-[#8B949E] hover:text-white'
              }`}
            >
              <Briefcase className="h-4 w-4" />
              Recruiter
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className={labelCls}>University</label>
              <div className="relative">
                <Building2 className="absolute left-3.5 top-3 h-4 w-4 text-[#6E7681]" />
                <select
                  required
                  value={universityId || selectedUniversity?.id || ''}
                  onChange={(e) => {
                    setUniversityId(e.target.value);
                    const found = universities.find((u) => String(u.id) === e.target.value);
                    if (found) choosePortalUniversity(found);
                  }}
                  className={`${inputCls} pl-10`}
                >
                  {universities.map((u) => (
                    <option key={u.id} value={u.id}>
                      PLACIFY × {u.shortName} ({u.location})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className={labelCls}>Full Name</label>
              <div className="relative">
                <User className="absolute left-3.5 top-3 h-4 w-4 text-[#6E7681]" />
                <input
                  type="text"
                  required
                  minLength={2}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder={roleTab === 'STUDENT' ? 'Student' : 'Recruiter'}
                  className={`${inputCls} pl-10`}
                />
              </div>
            </div>

            <div>
              <label className={labelCls}>Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3 h-4 w-4 text-[#6E7681]" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={roleTab === 'STUDENT' ? 'student@veltech.edu.in' : 'hr@company.com'}
                  className={`${inputCls} pl-10`}
                />
              </div>
            </div>

            <div>
              <label className={labelCls}>Password (min 6 characters)</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3 h-4 w-4 text-[#6E7681]" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className={`${inputCls} pl-10`}
                />
              </div>
            </div>

            {roleTab === 'RECRUITER' && (
              <p className="rounded-lg border border-[#252A32] bg-[#121417] px-3 py-2 text-xs text-[#8B949E]">
                Recruiter accounts submit company details for university admin verification before posting jobs.
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className={`${primaryBtnCls} w-full mt-1`}
            >
              <span>{submitting ? 'Creating account...' : `Register as ${roleTab === 'STUDENT' ? 'Student' : 'Recruiter'}`}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        </div>

        <p className="mt-6 text-center text-sm text-[#8B949E]">
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-[#9EFF00] hover:underline">
            Sign in
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
