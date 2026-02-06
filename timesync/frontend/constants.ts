export const ACCRUAL_RATE_PER_MONTH = 1.25;
export const ANNUAL_ENTITLEMENT = 15;
export const RTO_TARGET_DAYS = 16;
export const DEFAULT_TIMEZONE = "SE Asia Standard Time";

export const MOCK_EMPLOYEES = [
  {
    id: 'emp-001',
    displayName: 'Demo User',
    workEmail: 'demo.user@timesync.com',
    managerEmail: 'bob@timesync.com',
    role: 'Employee',
    department: 'Product',
    annualEntitlement: 15,
    accruedLeaves: 5,
    usedLeaves: 2,
    balance: 3
  },
  {
    id: 'emp-002',
    displayName: 'Bob Manager',
    workEmail: 'bob@timesync.com',
    managerEmail: 'charlie@timesync.com',
    role: 'Manager',
    department: 'Engineering',
    annualEntitlement: 15,
    accruedLeaves: 6.25,
    usedLeaves: 0,
    balance: 6.25
  },
  {
    id: 'emp-003',
    displayName: 'Charlie Admin',
    workEmail: 'charlie@timesync.com',
    managerEmail: 'diana@timesync.com',
    role: 'Admin',
    department: 'HR & Ops',
    annualEntitlement: 15,
    accruedLeaves: 10,
    usedLeaves: 5,
    balance: 5
  }
];
