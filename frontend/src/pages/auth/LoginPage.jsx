import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight, Building2, Lock, Mail } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../api/clients';
import { BrandMark } from '../../components/ui/BrandMark';
import { inputCls, labelCls, primaryBtnCls } from '../../components/ui/FormControls';

export function LoginPage() {
  const { universities, selectedUniversity, choosePortalUniversity, login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const redirectByRole = (role) => {
    if (role === 'STUDENT') navigate('/student');
    else if (role === 'RECRUITER') navigate('/recruiter');
    else navigate('/admin');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const user = await login(email, password, selectedUniversity?.id || null);
      toast.success(`Welcome back, ${user.fullName}`);
      redirectByRole(user.role);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Invalid credentials'));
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
          <BrandMark university={selectedUniversity} size="lg" showTagline />
          <h2 className="mt-6 text-2xl font-semibold tracking-tight text-white">
            Sign in to Campus Placement
          </h2>
          <p className="mt-1.5 text-sm text-[#8B949E]">
            Isolated university portal for students, recruiters & placement officers
          </p>
        </div>

        <div className="rounded-2xl border border-[#252A32] bg-[#1C2026] p-6 sm:p-7">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className={labelCls}>Partner University Portal</label>
              <div className="relative">
                <Building2 className="absolute left-3.5 top-3 h-4 w-4 text-[#6E7681]" />
                <select
                  value={selectedUniversity?.id || ''}
                  onChange={(e) => {
                    const found = universities.find((u) => String(u.id) === e.target.value);
                    choosePortalUniversity(found || null);
                  }}
                  className={`${inputCls} pl-10`}
                >
                  {universities.length === 0 ? (
                    <option value="">Loading universities...</option>
                  ) : (
                    universities.map((u) => (
                      <option key={u.id} value={u.id}>
                        PLACIFY × {u.shortName} — {u.location}
                      </option>
                    ))
                  )}
                </select>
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
                  placeholder="you@university.edu.in"
                  className={`${inputCls} pl-10`}
                />
              </div>
            </div>

            <div>
              <label className={labelCls}>Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3 h-4 w-4 text-[#6E7681]" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className={`${inputCls} pl-10`}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className={`${primaryBtnCls} w-full mt-2`}
            >
              <span>{submitting ? 'Signing in...' : 'Sign In'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        </div>

        <p className="mt-6 text-center text-sm text-[#8B949E]">
          New student or recruiter?{' '}
          <Link to="/register" className="font-medium text-[#9EFF00] hover:underline">
            Create an account
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
