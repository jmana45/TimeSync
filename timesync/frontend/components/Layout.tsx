import React from 'react';
import { LayoutDashboard, Users, CalendarDays, CalendarCheck, Settings, LogOut, UserCircle } from 'lucide-react';
import { Employee } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  onTabChange: (tab: string) => void;
  currentUser: Employee | null;
  employees: Employee[];
  onSwitchUser: (employeeId: string) => void;
  onSignOut: () => void;
}

const Layout: React.FC<LayoutProps> = ({ children, activeTab, onTabChange, currentUser, employees, onSwitchUser, onSignOut }) => {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'resources', label: 'Resources', icon: Users },
    { id: 'requests', label: 'Requests', icon: CalendarDays },
    { id: 'attendance', label: 'Attendance', icon: CalendarCheck },
    { id: 'calendar', label: 'Shared Calendar', icon: CalendarDays },
  ];

  // Only add Admin tab if user is Admin
  if (currentUser?.role === 'Admin') {
    navItems.push({ id: 'admin', label: 'Admin', icon: Settings });
  }

  return (
    <div className="flex h-screen bg-blue-50 font-sans">
      {/* Sidebar */}
      <aside className="w-64 bg-blue-900 text-white flex flex-col shadow-xl">
        <div className="p-6 border-b border-blue-800">
          <h1 className="text-xl font-bold tracking-tight text-blue-200">TimeSync</h1>
          <p className="text-xs text-blue-300 mt-1">Leave & Resource Manager</p>
        </div>
        
        <nav className="flex-1 py-6 px-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onTabChange(item.id)}
                className={`w-full flex items-center px-3 py-3 text-sm font-medium rounded-lg transition-colors duration-150 ${
                  isActive 
                    ? 'bg-blue-700 text-white shadow-md' 
                    : 'text-blue-200 hover:bg-blue-800 hover:text-white'
                }`}
              >
                <Icon className={`mr-3 h-5 w-5 ${isActive ? 'text-white' : 'text-blue-300'}`} />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-blue-800">
          <div className="mb-4">
            <label className="block text-xs font-semibold text-blue-300 mb-2 uppercase tracking-wider">Demo Account</label>
            <div className="relative">
              <select 
                value={currentUser?.id || ''} 
                onChange={(e) => onSwitchUser(e.target.value)}
                className="w-full bg-blue-800 text-white text-sm rounded-lg p-2 border border-blue-700 focus:ring-2 focus:ring-blue-500 outline-none appearance-none"
              >
                {employees.map(emp => (
                  <option key={emp.id} value={emp.id}>
                    {emp.displayName} ({emp.role})
                  </option>
                ))}
              </select>
              <UserCircle className="absolute right-2 top-2 h-5 w-5 text-blue-300 pointer-events-none" />
            </div>
          </div>
          <button 
            onClick={onSignOut}
            className="flex items-center w-full px-3 py-2 text-sm font-medium text-blue-300 hover:text-white hover:bg-blue-800 rounded-lg transition-colors"
          >
            <LogOut className="mr-3 h-5 w-5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto bg-blue-50">
        <div className="max-w-7xl mx-auto p-8">
          {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;
