export enum LeaveType {
  Vacation = 'Vacation',
  Sick = 'Sick',
  Emergency = 'Emergency',
  Bereavement = 'Bereavement',
  Birthday = 'Birthday',
  Maternity = 'Maternity'
}

export enum AttendanceStatus {
  R = 'R', // In-Office
  W = 'W', // Work From Home
  L = 'L', // On Leave
  Unlogged = 'Unlogged'
}

export enum RequestStatus {
  Pending = 'Pending',
  Approved = 'Approved',
  Rejected = 'Rejected',
  Canceled = 'Canceled'
}

export interface Employee {
  id: string;
  displayName: string;
  workEmail: string;
  username?: string; // Added for registration
  password?: string; // Added for mock auth
  managerEmail: string;
  role: string;
  department: string;
  annualEntitlement: number;
  accruedLeaves: number;
  usedLeaves: number;
  balance: number; // Calculated as Accrued - Used
}

export interface LeaveRequest {
  id: string;
  employeeId: string;
  leaveType: string; // Changed from LeaveType enum to string to support dynamic types
  startDate: string; // ISO Date string
  endDate: string; // ISO Date string
  reason: string;
  status: RequestStatus;
  requestedOn: string;
}

export interface AttendanceRecord {
  id: string;
  employeeId: string;
  date: string; // ISO Date string YYYY-MM-DD
  status: AttendanceStatus;
  leaveType?: string; // Changed to string
  isLocked: boolean; // True if approved leave
}

export interface AppCalendarEvent {
  id: string;
  requestId: string;
  employeeId: string;
  title: string;
  leaveType: string; // Changed to string
  startDate: string;
  endDate: string;
  status: RequestStatus;
}

export interface AppState {
  employees: Employee[];
  requests: LeaveRequest[];
  attendance: AttendanceRecord[];
  calendarEvents: AppCalendarEvent[];
  currentUser: Employee | null;
  leaveTypes: string[]; // List of available leave types
  config: {
    rtoTarget: number;
  };
}
