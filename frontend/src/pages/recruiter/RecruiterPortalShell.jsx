import { Outlet, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Building2,
  Briefcase,
  PlusCircle,
  Users,
  UserCheck,
  Workflow,
  Calendar,
  Award,
} from 'lucide-react';
import { DashboardLayout } from '../../components/ui/DashboardLayout';

const RECRUITER_NAV = [
  { to: '/recruiter', end: true, label: 'Dashboard', icon: LayoutDashboard },
  { to: '/recruiter/company', label: 'Company Profile', icon: Building2 },
  { to: '/recruiter/jobs', end: true, label: 'Manage Jobs', icon: Briefcase },
  { to: '/recruiter/jobs/new', label: 'Post New Job', icon: PlusCircle },
  { to: '/recruiter/applications', label: 'Applications', icon: Users },
  { to: '/recruiter/shortlisted', label: 'Shortlisted Candidates', icon: UserCheck },
  { to: '/recruiter/workflow', label: 'Hiring Workflow', icon: Workflow },
  { to: '/recruiter/interviews', label: 'Interview Schedule', icon: Calendar },
  { to: '/recruiter/results', label: 'Placement Results', icon: Award },
];

const TITLES = {
  '/recruiter': ['Recruiter Dashboard', 'Hiring activity & candidate pipeline'],
  '/recruiter/company': ['Company Profile', 'Organization details & university verification status'],
  '/recruiter/jobs': ['Manage Jobs', 'Edit, open or close your campus job openings'],
  '/recruiter/jobs/new': ['Post New Job', 'Define job details, eligibility & custom hiring workflow'],
  '/recruiter/applications': ['Applications', 'Review applicants, resumes & advance stages'],
  '/recruiter/shortlisted': ['Shortlisted Candidates', 'Manage shortlisted candidates & offers'],
  '/recruiter/workflow': ['Hiring Workflow', 'Add, edit, reorder & schedule custom hiring stages'],
  '/recruiter/interviews': ['Interview Schedule', 'Manage scheduled candidate interviews'],
  '/recruiter/results': ['Placement Results', 'Published selection decisions & offer packages'],
};

export function RecruiterPortalShell() {
  const { pathname } = useLocation();
  const [title, subtitle] = TITLES[pathname] || ['Recruiter Portal', 'Placify Talent Acquisition'];

  return (
    <DashboardLayout navItems={RECRUITER_NAV} title={title} subtitle={subtitle}>
      <Outlet />
    </DashboardLayout>
  );
}
