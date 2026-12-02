import { Outlet, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  UserCheck,
  FileText,
  Briefcase,
  GitBranch,
  Calendar,
  Award,
} from 'lucide-react';
import { DashboardLayout } from '../../components/ui/DashboardLayout';

const STUDENT_NAV = [
  { to: '/student', end: true, label: 'Dashboard', icon: LayoutDashboard },
  { to: '/student/profile', label: 'My Profile', icon: UserCheck },
  { to: '/student/resume', label: 'My Resume', icon: FileText },
  { to: '/student/jobs', label: 'Browse Jobs', icon: Briefcase },
  { to: '/student/applications', label: 'My Applications', icon: GitBranch },
  { to: '/student/interviews', label: 'Interview Schedules', icon: Calendar },
  { to: '/student/results', label: 'Placement Results', icon: Award },
];

const TITLES = {
  '/student': ['Student Dashboard', 'Track drives, applications & upcoming interviews'],
  '/student/profile': ['My Profile', 'Maintain verified academic & technical records'],
  '/student/resume': ['My Resume', 'Upload, preview & manage your PDF resume'],
  '/student/jobs': ['Browse Jobs', 'Explore approved campus placement opportunities'],
  '/student/applications': ['My Applications', 'Live dynamic recruitment stage tracker'],
  '/student/interviews': ['Interview Schedules', 'Upcoming rounds, venues & instructions'],
  '/student/results': ['Placement Results', 'Final selection status & offer details'],
};

export function StudentPortalShell() {
  const { pathname } = useLocation();
  const [title, subtitle] = TITLES[pathname] || ['Student Portal', 'Placify Campus Placements'];

  return (
    <DashboardLayout navItems={STUDENT_NAV} title={title} subtitle={subtitle}>
      <Outlet />
    </DashboardLayout>
  );
}
