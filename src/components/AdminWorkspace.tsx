import { AdminDynamicFormView, AdminKeywordsView, AdminTagsView } from './admin/AdminFormsTagsView';
import { AdminBranchesView, AdminRolesView, AdminUsersView } from './admin/AdminIdentityView';
import { AdminSlaView, AdminWorkingHoursView } from './admin/AdminScheduleSlaView';
import { AdminPersonalLibraryView, AdminTemplatesView } from './admin/AdminTemplatesView';

export type AdminSection =
  | 'templates'
  | 'personal-library'
  | 'dynamic-form'
  | 'keywords'
  | 'tags'
  | 'working-hours'
  | 'sla'
  | 'users'
  | 'branches'
  | 'roles';

interface AdminWorkspaceProps {
  section: AdminSection;
  onNotify: (message: string) => void;
}

export function AdminWorkspace({ section, onNotify }: AdminWorkspaceProps) {
  switch (section) {
    case 'templates':
      return <AdminTemplatesView onNotify={onNotify} />;
    case 'personal-library':
      return <AdminPersonalLibraryView onNotify={onNotify} />;
    case 'dynamic-form':
      return <AdminDynamicFormView onNotify={onNotify} />;
    case 'keywords':
      return <AdminKeywordsView onNotify={onNotify} />;
    case 'tags':
      return <AdminTagsView onNotify={onNotify} />;
    case 'working-hours':
      return <AdminWorkingHoursView onNotify={onNotify} />;
    case 'sla':
      return (
        <AdminSlaView
          onNotify={onNotify}
          onNavigateWorkingHours={() => {
            window.location.hash = '#admin-working-hours';
          }}
        />
      );
    case 'users':
      return <AdminUsersView onNotify={onNotify} />;
    case 'branches':
      return <AdminBranchesView onNotify={onNotify} />;
    case 'roles':
      return <AdminRolesView onNotify={onNotify} />;
  }
}
