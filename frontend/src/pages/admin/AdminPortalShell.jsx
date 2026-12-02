import { Outlet, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  GraduationCap,
  Briefcase,
  ShieldCheck,
  CheckSquare,
  Compass,
  Sliders,
  FileSpreadsheet,
  Activity,
  Award,
  BarChart3,
} from 'lucide-react';
import { DashboardLayout } from '../../components/ui/DashboardLayout';

const ADMIN_NAV = [
  { to: '/admin', end: true, label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin/students', label: 'Manage Students', icon: GraduationCap },
  { to: '/admin/recruiters', label: 'Manage Recruiters', icon: Briefcase },
  { to: '/admin/verification', label: 'Company Verification', icon: ShieldCheck },
  { to: '/admin/approvals', label: 'Job Approvals', icon: CheckSquare },
  { to: '/admin/drives', label: 'Placement Drives', icon: Compass },
  { to: '/admin/eligibility', label: 'Eligibility Management', icon: Sliders },
  { to: '/admin/applications', label: 'Applications', icon: FileSpreadsheet },
  { to: '/admin/monitoring', label: 'Placement Monitoring', icon: Activity },
  { to: '/admin/results', label: 'Placement Results', icon: Award },
  { to: '/admin/reports', label: 'Reports', icon: BarChart3 },
];

const TITLES = {
  '/admin': ['Admin Dashboard', 'University placement cell overview'],
  '/admin/students': ['Manage Students', 'Search & inspect university student records'],
  '/admin/recruiters': ['Manage Recruiters', 'Manage recruiter access for your university'],
  '/admin/verification': ['Company Verification', 'Verify partner companies before drive creation'],
  '/admin/approvals': ['Job Approvals', 'Review & approve submitted campus job postings'],
  '/admin/drives': ['Placement Drives', 'Active recruitment drives & participating companies'],
  '/admin/eligibility': ['Eligibility Management', 'University & department-wise placement criteria'],
  '/admin/applications': ['Applications', 'All student applications across university drives'],
  '/admin/monitoring': ['Placement Monitoring', 'Stage progression, selections & drive metrics'],
  '/admin/results': ['Placement Results', 'Verified campus offers & final outcomes'],
  '/admin/reports': ['Reports & Onboarding', 'Placement analytics & partner university setup'],
};

export function AdminPortalShell() {
  const { pathname } = useLocation();
  const [title, subtitle] = TITLES[pathname] || ['Admin Portal', 'University Placement Management'];

  return (
    <DashboardLayout navItems={ADMIN_NAV} title={title} subtitle={subtitle}>
      <Outlet />
    </DashboardLayout>
  );
}
