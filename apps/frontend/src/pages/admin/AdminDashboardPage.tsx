import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  Award,
  BookOpen,
  Bot,
  Briefcase,
  Cpu,
  Eye,
  FileText,
  FolderKanban,
  Globe,
  GraduationCap,
  Image,
  LayoutDashboard,
  Mail,
  Menu,
  Palette,
  Settings,
  Shield,
  Sparkles,
  UserCircle,
} from 'lucide-react';
import { HolographicPanel } from '@/animations/HolographicPanel';
import { apiRequest } from '@/services/api';
import { DashboardModule } from './modules/DashboardModule';
import { AboutModule, ProfileModule } from './modules/ProfileAboutModules';
import { CrudCollectionModule } from './modules/CrudCollectionModule';
import { MediaLibraryModule, ResumeModule } from './modules/MediaResumeModules';
import { MessagesModule } from './modules/MessagesModule';
import { NavigationModule, SettingsCategoryModule } from './modules/SettingsModules';
import { ActivityLogsModule, AdminUsersModule } from './modules/SecurityAuditModules';

const CMS_MODULES = [
  { id: 'dashboard', group: 'Overview', label: 'Dashboard', operations: 'Analytics and activity', icon: LayoutDashboard },
  { id: 'profile', group: 'Content', label: 'Profile', operations: 'Update personal details', icon: UserCircle },
  { id: 'about', group: 'Content', label: 'About', operations: 'Edit biography', icon: BookOpen },
  { id: 'skills', group: 'Content', label: 'Skills', operations: 'Full CRUD', icon: Cpu },
  { id: 'education', group: 'Content', label: 'Education', operations: 'Full CRUD', icon: GraduationCap },
  { id: 'experience', group: 'Content', label: 'Experience', operations: 'Full CRUD', icon: Briefcase },
  { id: 'projects', group: 'Content', label: 'Projects', operations: 'Full CRUD', icon: FolderKanban },
  { id: 'certifications', group: 'Content', label: 'Certifications', operations: 'Full CRUD', icon: Award },
  { id: 'resume', group: 'Media & Inbox', label: 'Resume', operations: 'Upload and replace', icon: FileText },
  { id: 'media', group: 'Media & Inbox', label: 'Media Library', operations: 'Upload and organize assets', icon: Image },
  { id: 'messages', group: 'Media & Inbox', label: 'Messages', operations: 'Read, reply-status and archive', icon: Mail },
  { id: 'navigation', group: 'Experience & SEO', label: 'Navigation', operations: 'Manage menu visibility', icon: Menu },
  { id: 'theme', group: 'Experience & SEO', label: 'Theme', operations: 'Colors, fonts and layouts', icon: Palette },
  { id: 'animations', group: 'Experience & SEO', label: 'Animations', operations: 'Configure supported effects', icon: Sparkles },
  { id: 'seo', group: 'Experience & SEO', label: 'SEO', operations: 'Page-level SEO', icon: Globe },
  { id: 'ai-settings', group: 'System & Security', label: 'AI Settings', operations: 'Configure AI assistant', icon: Bot },
  { id: 'admin-users', group: 'System & Security', label: 'Admin Users', operations: 'Roles and permissions', icon: Shield },
  { id: 'activity-logs', group: 'System & Security', label: 'Activity Logs', operations: 'Track admin actions', icon: Activity },
  { id: 'website-settings', group: 'System & Security', label: 'Website Settings', operations: 'General configuration', icon: Settings },
] as const;

type ModuleId = (typeof CMS_MODULES)[number]['id'];

export function AdminDashboardPage() {
  const [activeModule, setActiveModule] = useState<ModuleId>('dashboard');
  const [skillCategories, setSkillCategories] = useState<{ value: string; label: string }[]>([]);
  const current = CMS_MODULES.find((m) => m.id === activeModule) ?? CMS_MODULES[0];

  useEffect(() => {
    apiRequest<{ id: string; name: string }[]>('/admin/skill-categories')
      .then((cats) => setSkillCategories(cats.map((c) => ({ value: c.id, label: c.name }))))
      .catch(() => setSkillCategories([]));
  }, []);

  const renderModule = () => {
    switch (activeModule) {
      case 'dashboard':
        return <DashboardModule />;
      case 'profile':
        return <ProfileModule />;
      case 'about':
        return <AboutModule />;
      case 'skills':
        return (
          <CrudCollectionModule
            endpoint="/admin/skills"
            titleField="name"
            subtitleField="categoryName"
            extraDefaults={{ categoryId: skillCategories[0]?.value ?? '', energySignature: 'cyan' }}
            fields={[
              { key: 'name', label: 'Skill Name' },
              { key: 'slug', label: 'Slug (unique)' },
              { key: 'categoryId', label: 'Category', type: 'select', options: skillCategories },
              {
                key: 'energySignature',
                label: 'Energy Signature',
                type: 'select',
                options: [
                  { value: 'cyan', label: 'Electric Cyan' },
                  { value: 'violet', label: 'Cosmic Violet' },
                  { value: 'magenta', label: 'Magenta' },
                ],
              },
              { key: 'summary', label: 'Summary', type: 'textarea' },
            ]}
          />
        );
      case 'education':
        return (
          <CrudCollectionModule
            endpoint="/admin/education"
            titleField="degree"
            subtitleField="institution"
            fields={[
              { key: 'institution', label: 'Institution' },
              { key: 'degree', label: 'Degree' },
              { key: 'fieldOfStudy', label: 'Field of Study' },
              { key: 'description', label: 'Description', type: 'textarea' },
            ]}
          />
        );
      case 'experience':
        return (
          <CrudCollectionModule
            endpoint="/admin/experience"
            titleField="roleTitle"
            subtitleField="organization"
            fields={[
              { key: 'organization', label: 'Organization' },
              { key: 'roleTitle', label: 'Role / Internship Title' },
              { key: 'employmentType', label: 'Employment Type' },
              { key: 'responsibilities', label: 'Responsibilities', type: 'textarea' },
              { key: 'achievements', label: 'Achievements', type: 'textarea' },
            ]}
          />
        );
      case 'projects':
        return (
          <CrudCollectionModule
            endpoint="/admin/projects"
            titleField="title"
            subtitleField="category"
            extraDefaults={{ featured: true }}
            fields={[
              { key: 'title', label: 'Project Title' },
              { key: 'slug', label: 'Slug (unique)' },
              { key: 'codename', label: 'Codename (e.g. AWAKENING // 01)' },
              { key: 'category', label: 'Category' },
              { key: 'githubUrl', label: 'GitHub URL' },
              { key: 'liveUrl', label: 'Live URL' },
              { key: 'shortDescription', label: 'Short Description', type: 'textarea' },
              { key: 'problemStatement', label: 'Problem Statement', type: 'textarea' },
              { key: 'proposedSolution', label: 'Proposed Solution', type: 'textarea' },
              { key: 'architectureOverview', label: 'Architecture Overview', type: 'textarea' },
            ]}
          />
        );
      case 'certifications':
        return (
          <CrudCollectionModule
            endpoint="/admin/certifications"
            titleField="title"
            subtitleField="issuingOrganization"
            fields={[
              { key: 'title', label: 'Certificate Title' },
              { key: 'issuingOrganization', label: 'Issuing Organization' },
              { key: 'credentialId', label: 'Credential ID' },
              { key: 'verificationUrl', label: 'Verification URL' },
              { key: 'category', label: 'Category' },
              { key: 'issueDate', label: 'Issue Date (YYYY-MM-DD)' },
            ]}
          />
        );
      case 'resume':
        return <ResumeModule />;
      case 'media':
        return <MediaLibraryModule />;
      case 'messages':
        return <MessagesModule />;
      case 'navigation':
        return <NavigationModule />;
      case 'theme':
        return (
          <SettingsCategoryModule
            category="THEME"
            fields={[
              { key: 'theme.primaryAccent', label: 'Primary Accent Hex', defaultValue: '#E07048' },
              { key: 'theme.secondaryAccent', label: 'Secondary Accent Hex', defaultValue: '#93C5FD' },
              { key: 'theme.fontDisplay', label: 'Display Font', defaultValue: 'Times New Roman + Dancing Script' },
              { key: 'theme.glassOpacity', label: 'Card Glass Opacity', defaultValue: '0.42' },
            ]}
          />
        );
      case 'animations':
        return (
          <SettingsCategoryModule
            category="EXPERIENCE"
            fields={[
              { key: 'experience.motionIntensity', label: 'Motion Intensity (full / reduced)', defaultValue: 'full' },
              { key: 'experience.particleDensity', label: 'Particle Density (low / medium / high)', defaultValue: 'medium' },
              { key: 'experience.awakeningEffect', label: 'Project Awakening Preset', defaultValue: 'awakeningBurst' },
              { key: 'experience.soundEnabled', label: 'Sound Enabled (true / false)', defaultValue: 'false' },
            ]}
          />
        );
      case 'seo':
        return (
          <SettingsCategoryModule
            category="SEO"
            fields={[
              { key: 'seo.siteTitle', label: 'Site Title', defaultValue: 'NEXUS — Beyond Digital' },
              { key: 'seo.metaDescription', label: 'Meta Description', defaultValue: 'Cosmic Technology Portfolio & Intelligent CMS' },
              { key: 'seo.ogTitle', label: 'Open Graph Title', defaultValue: 'NEXUS — Beyond Digital' },
              { key: 'seo.ogDescription', label: 'Open Graph Description', defaultValue: 'Explore projects, skills, and AI portfolio assistant.' },
            ]}
          />
        );
      case 'ai-settings':
        return (
          <SettingsCategoryModule
            category="AI"
            fields={[
              { key: 'ai.enabled', label: 'Assistant Enabled (true / false)', defaultValue: 'true' },
              { key: 'ai.provider', label: 'Provider (openai_compatible / grounded_local)', defaultValue: 'openai_compatible' },
              { key: 'ai.model', label: 'Model Name', defaultValue: 'gpt-4o-mini' },
              { key: 'ai.welcomeMessage', label: 'Welcome Prompt', defaultValue: 'Ask me about skills, projects, or certifications.' },
            ]}
          />
        );
      case 'admin-users':
        return <AdminUsersModule />;
      case 'activity-logs':
        return <ActivityLogsModule />;
      case 'website-settings':
        return (
          <SettingsCategoryModule
            category="GENERAL"
            fields={[
              { key: 'site.name', label: 'Platform Name', defaultValue: 'NEXUS — Beyond Digital' },
              { key: 'site.maintenanceMode', label: 'Maintenance Mode (true / false)', defaultValue: 'false' },
              { key: 'site.contactEmail', label: 'Notification Email', defaultValue: 'admin@nexus.local' },
              { key: 'site.footerText', label: 'Footer Text', defaultValue: 'NEXUS — Beyond Digital // Public Portfolio' },
            ]}
          />
        );
    }
  };

  return (
    <div className="relative z-10 min-h-screen px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/15 bg-[#0A1022]/55 px-5 py-3.5 backdrop-blur-2xl">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-cyan-400">
              NEXUS CMS // 19 ADMIN MODULES
            </p>
            <h1 className="font-display text-xl font-bold text-slate-50">
              Portfolio &amp; Experience Control
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-2 rounded-xl border border-cyan-400/40 bg-cyan-500/15 px-4 py-2 font-mono text-xs text-cyan-100 transition hover:bg-cyan-500/25"
            >
              <Eye className="h-4 w-4" />
              View Public Portfolio
            </Link>
            <Link
              to="/admin/login"
              className="rounded-xl border border-white/15 bg-slate-900/60 px-3.5 py-2 font-mono text-xs text-slate-300 transition hover:border-fuchsia-400/40 hover:text-fuchsia-200"
            >
              Lock Session
            </Link>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
          <HolographicPanel className="max-h-[78vh] overflow-y-auto p-3">
            <nav aria-label="Admin Modules" className="space-y-1">
              {CMS_MODULES.map((mod) => {
                const Icon = mod.icon;
                const active = activeModule === mod.id;
                return (
                  <button
                    key={mod.id}
                    type="button"
                    onClick={() => setActiveModule(mod.id)}
                    className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-sm transition ${
                      active
                        ? 'border border-cyan-400/40 bg-cyan-500/15 text-cyan-100'
                        : 'text-slate-300 hover:bg-white/5 hover:text-slate-100'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4 shrink-0 text-cyan-400" />
                      <span>{mod.label}</span>
                    </span>
                    <span className="font-mono text-[10px] text-slate-500">{mod.group}</span>
                  </button>
                );
              })}
            </nav>
          </HolographicPanel>

          <HolographicPanel active className="p-6 sm:p-8">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.2em] text-cyan-400">
                  {current.group} // {current.id}
                </p>
                <h2 className="mt-1 font-display text-2xl font-bold text-slate-50">
                  {current.label}
                </h2>
              </div>
              <span className="rounded-lg border border-violet-400/35 bg-violet-500/15 px-3 py-1 font-mono text-xs text-violet-200">
                {current.operations}
              </span>
            </div>

            {renderModule()}
          </HolographicPanel>
        </div>
      </div>
    </div>
  );
}
