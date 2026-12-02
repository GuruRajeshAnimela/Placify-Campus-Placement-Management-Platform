import { useEffect, useState } from 'react';
import { Briefcase, Lock, Unlock } from 'lucide-react';
import { authApi, getErrorMessage, jobApi } from '../../api/clients';
import { useToast } from '../../context/ToastContext';
import { EmptyState, PageTransition, SkeletonCard, StatusBadge } from '../../components/ui/MotionPrimitives';
import { dangerBtnCls, secondaryBtnCls } from '../../components/ui/FormControls';

export function ManageRecruitersPage() {
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState([]);
  const [companiesByUser, setCompaniesByUser] = useState({});

  const load = async () => {
    try {
      const [uRes, cRes] = await Promise.all([
        authApi.get('/api/auth/users?role=RECRUITER'),
        jobApi.get('/api/companies'),
      ]);
      setUsers(uRes.data || []);
      const map = {};
      for (const c of cRes.data || []) {
        map[c.recruiterUserId] = c;
      }
      setCompaniesByUser(map);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const toggleAccess = async (user) => {
    try {
      await authApi.patch(`/api/auth/users/${user.id}/status`, { active: !user.active });
      toast.success(`Recruiter access ${!user.active ? 'enabled' : 'disabled'}`);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (loading) return <SkeletonCard rows={4} />;

  return (
    <PageTransition>
      {users.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No recruiters registered yet"
          description="Recruiters registering for your university appear here for account access management."
        />
      ) : (
        <div className="rounded-xl border border-[#252A32] bg-[#1C2026] overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#252A32] bg-[#121417] text-[11px] uppercase tracking-wider text-[#6E7681]">
              <tr>
                <th className="px-4 py-3">Recruiter</th>
                <th className="px-4 py-3">Company</th>
                <th className="px-4 py-3">Company Verification</th>
                <th className="px-4 py-3">Account</th>
                <th className="px-4 py-3 text-right">Access</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#252A32]">
              {users.map((u) => {
                const company = companiesByUser[u.id];
                return (
                  <tr key={u.id} className="hover:bg-[#252A32]/30">
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-white">{u.fullName}</p>
                      <p className="text-xs text-[#6E7681]">{u.email}</p>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-white">
                      {company ? company.name : 'Not submitted'}
                    </td>
                    <td className="px-4 py-3.5">
                      {company ? (
                        <StatusBadge status={company.verificationStatus} />
                      ) : (
                        <span className="text-xs text-[#6E7681]">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={u.active ? 'APPROVED' : 'CLOSED'} />
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <button
                        onClick={() => toggleAccess(u)}
                        className={u.active ? dangerBtnCls : secondaryBtnCls}
                      >
                        {u.active ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5" />}
                        {u.active ? 'Suspend' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </PageTransition>
  );
}
