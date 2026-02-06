import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import Layout from './components/Layout';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import AttendanceGrid from './components/AttendanceGrid';
import LeaveRequestForm from './components/LeaveRequestForm';
import SharedCalendar from './components/SharedCalendar';
import ResourcesList from './components/ResourcesList';
import { AppState, LeaveType, RequestStatus, AttendanceStatus, Employee } from './types';
import { getInitialState, seedDemoData, approveRequest, generateId, resetYearlyBalances } from './services/dataService';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [state, setState] = useState<AppState>(getInitialState());

  // Admin Form State
  const [newEmployee, setNewEmployee] = useState({
    displayName: '',
    workEmail: '',
    role: 'Employee',
    department: 'Engineering'
  });
  const [newLeaveType, setNewLeaveType] = useState('');

  // Simulate "On App Start" logic
  useEffect(() => {
    let currentState = seedDemoData(state);
    
    // Check for yearly reset (Jan 1st)
    const updatedEmployees = resetYearlyBalances(currentState.employees);
    currentState = { ...currentState, employees: updatedEmployees };

    setState(currentState);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleLogin = (user: Employee) => {
    setState({ ...state, currentUser: user });
  };

  const handleRegister = (newUser: Partial<Employee>) => {
    const emp: Employee = {
      id: generateId(),
      displayName: newUser.displayName || 'New User',
      username: newUser.username,
      workEmail: newUser.workEmail || '',
      password: newUser.password,
      managerEmail: 'manager@timesync.com', // Default
      role: newUser.role || 'Employee',
      department: newUser.department || 'General',
      annualEntitlement: 15,
      accruedLeaves: 0,
      usedLeaves: 0,
      balance: 0
    };

    setState(prev => ({
      ...prev,
      employees: [...prev.employees, emp]
    }));
  };

  const handleSignOut = () => {
    setState({ ...state, currentUser: null });
    setActiveTab('dashboard');
  };

  const handleLeaveSubmit = (type: LeaveType, start: string, end: string, reason: string) => {
    if (!state.currentUser) return;

    const newRequest = {
      id: generateId(),
      employeeId: state.currentUser.id,
      leaveType: type,
      startDate: start,
      endDate: end,
      reason,
      status: RequestStatus.Pending,
      requestedOn: new Date().toISOString().split('T')[0]
    };

    const newState = {
      ...state,
      requests: [...state.requests, newRequest]
    };
    
    setState(newState);

    setTimeout(() => {
      const approvedState = approveRequest(newState, newRequest.id);
      setState(approvedState);
      alert(`Request Approved! Outlook invites sent to you and ${state.currentUser?.managerEmail}.`);
    }, 1500);
  };

  const handleAttendanceUpdate = (employeeId: string, date: string, status: AttendanceStatus) => {
    const newAttendance = [...state.attendance];
    const existingIndex = newAttendance.findIndex(a => a.employeeId === employeeId && a.date === date);

    if (existingIndex > -1) {
      newAttendance[existingIndex] = { ...newAttendance[existingIndex], status };
    } else {
      newAttendance.push({
        id: generateId(),
        employeeId,
        date,
        status,
        isLocked: false
      });
    }

    setState({ ...state, attendance: newAttendance });
  };

  const handleRtoTargetChange = (newTarget: number) => {
    setState({
      ...state,
      config: { ...state.config, rtoTarget: newTarget }
    });
  };

  const handleSwitchUser = (employeeId: string) => {
    const user = state.employees.find(e => e.id === employeeId);
    if (user) {
      setState({ ...state, currentUser: user });
      // If switching away from Admin, redirect to dashboard if on admin tab
      if (user.role !== 'Admin' && activeTab === 'admin') {
        setActiveTab('dashboard');
      }
    }
  };

  const handleAddEmployee = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEmployee.displayName || !newEmployee.workEmail) return;

    const emp: Employee = {
      id: generateId(),
      displayName: newEmployee.displayName,
      workEmail: newEmployee.workEmail,
      username: newEmployee.workEmail.split('@')[0], // Default username
      password: 'password123', // Default password
      managerEmail: 'manager@example.com', // Default
      role: newEmployee.role,
      department: newEmployee.department,
      annualEntitlement: 15,
      accruedLeaves: 0,
      usedLeaves: 0,
      balance: 0
    };

    setState({
      ...state,
      employees: [...state.employees, emp]
    });

    setNewEmployee({ displayName: '', workEmail: '', role: 'Employee', department: 'Engineering' });
    alert('Employee added successfully!');
  };

  const handleDeleteEmployee = (employeeId: string) => {
    const updatedEmployees = state.employees.filter(e => e.id !== employeeId);
    // Also clean up requests and attendance? For demo simplicity, we'll just remove the user.
    setState({ ...state, employees: updatedEmployees });
  };

  const handleAddCarryOver = (employeeId: string, amount: number) => {
    const updatedEmployees = state.employees.map(emp => {
      if (emp.id === employeeId) {
        const newAccrued = emp.accruedLeaves + amount;
        return {
          ...emp,
          accruedLeaves: newAccrued,
          balance: newAccrued - emp.usedLeaves
        };
      }
      return emp;
    });
    setState({ ...state, employees: updatedEmployees });
  };

  const handleAddLeaveType = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLeaveType) return;
    if (state.leaveTypes.includes(newLeaveType)) {
      alert('Leave type already exists.');
      return;
    }
    setState({
      ...state,
      leaveTypes: [...state.leaveTypes, newLeaveType]
    });
    setNewLeaveType('');
    alert(`Leave type "${newLeaveType}" added!`);
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return <Dashboard state={state} />;
      case 'resources': return <ResourcesList state={state} onAddCarryOver={handleAddCarryOver} onDeleteEmployee={handleDeleteEmployee} />;
      case 'requests': return <LeaveRequestForm state={state} onSubmit={handleLeaveSubmit} />;
      case 'attendance': return <AttendanceGrid state={state} onUpdateAttendance={handleAttendanceUpdate} />;
      case 'calendar': return <SharedCalendar state={state} />;
      case 'admin': return (
        <div className="max-w-4xl mx-auto space-y-8">
          {/* Configuration Section */}
          <div className="bg-white rounded-xl shadow-sm border border-blue-100 p-8">
            <h2 className="text-2xl font-bold text-blue-900 mb-6">Admin Configuration</h2>
            
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Monthly RTO Target (Days)</label>
                <div className="flex items-center space-x-4">
                  <input 
                    type="number" 
                    value={state.config.rtoTarget}
                    onChange={(e) => handleRtoTargetChange(parseInt(e.target.value) || 0)}
                    className="w-32 px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                  <span className="text-sm text-slate-500">days per month</span>
                </div>
                <p className="text-xs text-slate-400 mt-2">Updates the target line on the Dashboard RTO chart.</p>
              </div>

              <div className="pt-6 border-t border-blue-50">
                <h3 className="text-lg font-semibold text-blue-900 mb-4">System Roles</h3>
                <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
                  <p className="text-sm text-blue-800">Current User Role: <span className="font-bold text-blue-900">{state.currentUser?.role}</span></p>
                </div>
              </div>
            </div>
          </div>

          {/* Add Leave Type Section */}
          <div className="bg-white rounded-xl shadow-sm border border-blue-100 p-8">
            <h2 className="text-2xl font-bold text-blue-900 mb-6">Manage Leave Types</h2>
            <div className="mb-6">
              <p className="text-sm text-slate-600 mb-2">Current Types:</p>
              <div className="flex flex-wrap gap-2">
                {state.leaveTypes.map(type => (
                  <span key={type} className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-xs font-medium border border-blue-100">
                    {type}
                  </span>
                ))}
              </div>
            </div>
            <form onSubmit={handleAddLeaveType} className="flex gap-4 items-end">
              <div className="flex-1">
                <label className="block text-sm font-medium text-slate-700 mb-2">New Leave Type Name</label>
                <input 
                  type="text" 
                  value={newLeaveType}
                  onChange={(e) => setNewLeaveType(e.target.value)}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="e.g., Sabbatical"
                />
              </div>
              <button type="submit" className="px-6 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors">
                Add Type
              </button>
            </form>
          </div>

          {/* Add Employee Section */}
          <div className="bg-white rounded-xl shadow-sm border border-blue-100 p-8">
            <h2 className="text-2xl font-bold text-blue-900 mb-6">Add New Employee</h2>
            <form onSubmit={handleAddEmployee} className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Display Name</label>
                <input 
                  type="text" 
                  value={newEmployee.displayName}
                  onChange={(e) => setNewEmployee({...newEmployee, displayName: e.target.value})}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Work Email</label>
                <input 
                  type="email" 
                  value={newEmployee.workEmail}
                  onChange={(e) => setNewEmployee({...newEmployee, workEmail: e.target.value})}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Role</label>
                <select 
                  value={newEmployee.role}
                  onChange={(e) => setNewEmployee({...newEmployee, role: e.target.value})}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                >
                  <option value="Employee">Employee</option>
                  <option value="Manager">Manager</option>
                  <option value="Admin">Admin</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Department</label>
                <input 
                  type="text" 
                  value={newEmployee.department}
                  onChange={(e) => setNewEmployee({...newEmployee, department: e.target.value})}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
              <div className="md:col-span-2 flex justify-end">
                <button type="submit" className="px-6 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors">
                  Add Employee
                </button>
              </div>
            </form>
          </div>
        </div>
      );
      default: return <Dashboard state={state} />;
    }
  };

  if (!state.currentUser) {
    return <Login employees={state.employees} onLogin={handleLogin} onRegister={handleRegister} />;
  }

  return (
    <Layout 
      activeTab={activeTab} 
      onTabChange={setActiveTab} 
      currentUser={state.currentUser}
      employees={state.employees}
      onSwitchUser={handleSwitchUser}
      onSignOut={handleSignOut}
    >
      {renderContent()}
    </Layout>
  );
};

const rootElement = document.getElementById('root');
if (!rootElement) throw new Error("Failed to find the root element");

const root = createRoot(rootElement);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

export default App;
