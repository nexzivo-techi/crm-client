import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  Briefcase, 
  Globe, 
  Headset, 
  Repeat, 
  Settings,
  Target,
  FileText,
  FolderKanban,
  ShieldCheck,
  Wrench,
  TrendingUp,
  Receipt,
  Users2,
  CalendarDays,
  Bot,
  PieChart,
  UserCircle,
  Eye,
  CheckSquare,
  DollarSign,
  Layers,
  GraduationCap,
  X
} from 'lucide-react';
import { cn } from '../../utils/cn';
import logo from '../../assets/logo.png';

const navSections = [
  {
    title: 'MANAGEMENT',
    items: [
      { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
      { name: 'CEO Morning View', path: '/dashboard/ceo-view', icon: Eye },
      { name: 'Action Center', path: '/action-center', icon: Target },
      { name: 'Reports', path: '/reports', icon: PieChart },
      { name: 'Calendar', path: '/calendar', icon: CalendarDays },
    ],
  },
  {
    title: 'CRM',
    items: [
      { name: 'Leads', path: '/crm/leads', icon: Users },
      { name: 'Students', path: '/crm/students', icon: GraduationCap },
      { name: 'Follow-ups', path: '/crm/follow-ups', icon: Repeat },
      { name: 'Clients', path: '/clients', icon: Briefcase },
      { name: 'Service Catalog', path: '/services/catalog', icon: Layers },
      { name: 'Quotations', path: '/sales/quotations', icon: FileText },
      { name: 'Agreements', path: '/sales/contracts', icon: ShieldCheck },
    ],
  },
  {
    title: 'OPERATIONS',
    items: [
      { name: 'Projects', path: '/projects', icon: FolderKanban },
      { name: 'Tasks', path: '/tasks', icon: CheckSquare },
    ],
  },
  {
    title: 'DIGITAL ASSETS',
    items: [
      { name: 'Websites & Apps', path: '/digital-assets/websites', icon: Globe },
      { name: 'Domains & SSL', path: '/domains', icon: Globe },
    ],
  },
  {
    title: 'SUPPORT',
    items: [
      { name: 'Support Tickets', path: '/support/tickets', icon: Headset },
    ],
  },
  {
    title: 'RECURRING BUSINESS',
    items: [
      { name: 'AMC & Renewals', path: '/recurring/amc', icon: Wrench },
    ],
  },
  {
    title: 'FINANCE',
    items: [
      { name: 'Finance Hub', path: '/finance', icon: TrendingUp },
      { name: 'Invoices', path: '/finance/invoices', icon: Receipt },
      { name: 'Payments', path: '/finance/payments', icon: DollarSign },
      { name: 'Expenses', path: '/finance/expenses', icon: Receipt },
    ],
  },
  {
    title: 'PEOPLE & COMPANY',
    items: [
      { name: 'Employees', path: '/hr/employees', icon: Users2 },
      { name: 'Attendance', path: '/hr/attendance', icon: CalendarDays },
      { name: 'Leave', path: '/hr/leave', icon: FileText },
    ],
  },
  {
    title: 'AUTOMATION',
    items: [
      { name: 'Workflows', path: '/automation/workflows', icon: Bot },
      { name: 'Approvals', path: '/automation/approvals', icon: CheckSquare },
    ],
  },
  {
    title: 'PLATFORM',
    items: [
      { name: 'Settings', path: '/settings', icon: Settings },
    ],
  }
];

export default function Sidebar({ isOpen, onClose }) {
  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div 
          onClick={onClose}
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-40 lg:hidden transition-opacity"
        />
      )}

      {/* Sidebar container */}
      <aside className={cn(
        "w-72 bg-[#111C2E] text-white border-r border-white/10 flex flex-col h-full flex-shrink-0 z-50 transition-transform duration-300 ease-in-out",
        "fixed inset-y-0 left-0 lg:static lg:translate-x-0",
        isOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full lg:translate-x-0"
      )}>
        {/* Logo & Mobile Close Button */}
        <div className="h-16 flex items-center justify-between px-3 border-b border-white/10 shrink-0 overflow-hidden">
          <div className="flex items-center flex-1 min-w-0">
            <img
              src={logo}
              alt="NEXZIVO"
              className="h-16 w-full object-contain object-left scale-125 origin-left"
            />
          </div>
          {/* Close button on mobile */}
          <button 
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 lg:hidden transition-colors"
            title="Close menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation */}
        <div className="flex-1 overflow-y-auto no-scrollbar py-4">
          {navSections.map((section, idx) => (
            <div key={idx} className={cn("pb-3.5", idx > 0 && "pt-3.5 border-t border-white/10")}>
              <h2 className="px-6 text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">
                {section.title}
              </h2>
              <nav className="space-y-1 px-3.5">
                {section.items.map((item) => (
                  <NavLink
                    key={item.name}
                    to={item.path}
                    onClick={() => {
                      if (onClose) onClose();
                    }}
                    className={({ isActive }) => cn(
                      "flex items-center px-3.5 py-2 text-sm font-medium rounded-lg transition-colors",
                      isActive 
                        ? "bg-[#2864EB] text-white font-semibold shadow-xs" 
                        : "text-slate-300 hover:bg-white/10 hover:text-white"
                    )}
                  >
                    <item.icon className="mr-3 h-4 w-4 flex-shrink-0" />
                    <span className="truncate">{item.name}</span>
                  </NavLink>
                ))}
              </nav>
            </div>
          ))}
        </div>
        
        {/* User Info / Bottom */}
        <div className="p-4 border-t border-white/10 bg-[#0D1624] shrink-0">
          <div className="flex items-center text-sm font-medium text-white">
            <div className="h-9 w-9 rounded-full bg-[#2864EB]/20 border border-[#2864EB]/40 flex items-center justify-center mr-3 shrink-0">
              <UserCircle className="h-5 w-5 text-[#00A6F0]" />
            </div>
            <div className="flex flex-col overflow-hidden">
              <span className="truncate text-xs font-semibold text-white">Super Admin</span>
              <span className="text-[11px] text-slate-400 truncate">adminnexzivo@gmail.com</span>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
