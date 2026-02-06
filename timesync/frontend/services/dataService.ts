import { addDays, format, isWeekend, parseISO, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay } from 'date-fns';
import { AppState, Employee, LeaveRequest, AttendanceRecord, AppCalendarEvent, RequestStatus, LeaveType, AttendanceStatus } from '../types';
import { ACCRUAL_RATE_PER_MONTH, MOCK_EMPLOYEES, RTO_TARGET_DAYS } from '../constants';

// Helper to generate ID
export const generateId = () => Math.random().toString(36).substr(2, 9);

export const getInitialState = (): AppState => {
  // Add default passwords to mock employees for demo
  const employeesWithAuth = MOCK_EMPLOYEES.map(emp => ({
    ...emp,
    username: emp.workEmail.split('@')[0],
    password: 'password123' // Default password for demo
  }));

  return {
    employees: employeesWithAuth,
    requests: [],
    attendance: [],
    calendarEvents: [],
    currentUser: null, // Start with null for login
    leaveTypes: Object.values(LeaveType), // Initialize with default Enum values
    config: {
      rtoTarget: RTO_TARGET_DAYS
    }
  };
};

// Tool: create_demo_employee_and_event
export const seedDemoData = (state: AppState): AppState => {
  // Use the existing Demo User from MOCK_EMPLOYEES (emp-001)
  const demoId = 'emp-001';
  const demoUser = state.employees.find(e => e.id === demoId);

  if (!demoUser) return state;

  // Create a leave request for next week
  const today = new Date();
  const nextWeekStart = addDays(today, 7 - today.getDay() + 1); // Next Monday
  const startDateStr = format(nextWeekStart, 'yyyy-MM-dd');
  const endDateStr = format(addDays(nextWeekStart, 1), 'yyyy-MM-dd'); // 2 days

  // Check if request already exists to avoid duplicates on re-renders if called multiple times
  if (state.requests.some(r => r.employeeId === demoId && r.startDate === startDateStr)) {
    return state;
  }

  const demoRequest: LeaveRequest = {
    id: generateId(),
    employeeId: demoId,
    leaveType: LeaveType.Vacation,
    startDate: startDateStr,
    endDate: endDateStr,
    reason: 'Demo Vacation',
    status: RequestStatus.Approved,
    requestedOn: format(today, 'yyyy-MM-dd')
  };

  const demoEvent: AppCalendarEvent = {
    id: generateId(),
    requestId: demoRequest.id,
    employeeId: demoId,
    title: `${demoUser.displayName}-PTO`,
    leaveType: LeaveType.Vacation,
    startDate: startDateStr,
    endDate: endDateStr,
    status: RequestStatus.Approved
  };

  // Generate attendance locks
  const newAttendance: AttendanceRecord[] = [];
  const interval = eachDayOfInterval({ start: parseISO(startDateStr), end: parseISO(endDateStr) });
  
  interval.forEach(date => {
    if (!isWeekend(date)) {
      newAttendance.push({
        id: generateId(),
        employeeId: demoId,
        date: format(date, 'yyyy-MM-dd'),
        status: AttendanceStatus.L,
        leaveType: LeaveType.Vacation,
        isLocked: true
      });
    }
  });

  return {
    ...state,
    requests: [...state.requests, demoRequest],
    calendarEvents: [...state.calendarEvents, demoEvent],
    attendance: [...state.attendance, ...newAttendance]
  };
};

// Tool: run_month_end_accrual
export const runMonthEndAccrual = (employees: Employee[]): Employee[] => {
  return employees.map(emp => ({
    ...emp,
    accruedLeaves: emp.accruedLeaves + ACCRUAL_RATE_PER_MONTH,
    balance: (emp.accruedLeaves + ACCRUAL_RATE_PER_MONTH) - emp.usedLeaves
  }));
};

// Logic: Reset used balance on Jan 1st
export const resetYearlyBalances = (employees: Employee[]): Employee[] => {
  const today = new Date();
  // Check if today is January 1st
  if (today.getMonth() === 0 && today.getDate() === 1) {
    return employees.map(emp => ({
      ...emp,
      usedLeaves: 0,
      // Balance recalculation depends on policy. Usually carry-over logic applies here.
      // For simplicity, we just reset usedLeaves, so balance = accrued.
      balance: emp.accruedLeaves 
    }));
  }
  return employees;
};

// Logic to approve a request
export const approveRequest = (state: AppState, requestId: string): AppState => {
  const request = state.requests.find(r => r.id === requestId);
  if (!request) return state;

  const employee = state.employees.find(e => e.id === request.employeeId);
  if (!employee) return state;

  // Calculate days
  const start = parseISO(request.startDate);
  const end = parseISO(request.endDate);
  const days = eachDayOfInterval({ start, end }).filter(d => !isWeekend(d)).length;

  // Update Employee Balance
  const updatedEmployees = state.employees.map(e => {
    if (e.id === employee.id) {
      return {
        ...e,
        usedLeaves: e.usedLeaves + days,
        balance: e.accruedLeaves - (e.usedLeaves + days)
      };
    }
    return e;
  });

  // Update Request Status
  const updatedRequests = state.requests.map(r => 
    r.id === requestId ? { ...r, status: RequestStatus.Approved } : r
  );

  // Create Calendar Event
  const newEvent: AppCalendarEvent = {
    id: generateId(),
    requestId: request.id,
    employeeId: request.employeeId,
    title: `${employee.displayName}-PTO`,
    leaveType: request.leaveType,
    startDate: request.startDate,
    endDate: request.endDate,
    status: RequestStatus.Approved
  };

  // Lock Attendance
  const newAttendance = [...state.attendance];
  eachDayOfInterval({ start, end }).forEach(date => {
    if (!isWeekend(date)) {
      const dateStr = format(date, 'yyyy-MM-dd');
      // Remove existing if any
      const existingIdx = newAttendance.findIndex(a => a.employeeId === employee.id && a.date === dateStr);
      if (existingIdx > -1) newAttendance.splice(existingIdx, 1);
      
      newAttendance.push({
        id: generateId(),
        employeeId: employee.id,
        date: dateStr,
        status: AttendanceStatus.L,
        leaveType: request.leaveType,
        isLocked: true
      });
    }
  });

  return {
    ...state,
    employees: updatedEmployees,
    requests: updatedRequests,
    calendarEvents: [...state.calendarEvents, newEvent],
    attendance: newAttendance
  };
};
