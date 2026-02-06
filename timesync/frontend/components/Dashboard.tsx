import React, { useMemo } from 'react';
import { AppState, AttendanceStatus, RequestStatus, LeaveType } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { startOfMonth, endOfMonth, isWithinInterval, parseISO } from 'date-fns';

interface DashboardProps {
  state: AppState;
}

const Dashboard: React.FC<DashboardProps> = ({ state }) => {
  const { employees, requests, attendance, currentUser, config, leaveTypes } = state;

  // Date Ranges
  const currentMonthStart = startOfMonth(new Date());
  const currentMonthEnd = endOfMonth(new Date());

  // --- KPI Calculations (Team Level) ---
  const totalAccrued = employees.reduce((sum, emp) => sum + emp.accruedLeaves, 0);
  const totalUsed = employees.reduce((sum, emp) => sum + emp.usedLeaves, 0);
  const totalBalance = employees.reduce((sum, emp) => sum + emp.balance, 0);
  const netChange = totalAccrued - totalUsed;

  const openRequests = requests.filter(r => r.status === RequestStatus.Pending).length;
  const upcomingLeaves = requests.filter(r => 
    r.status === RequestStatus.Approved && 
    isWithinInterval(parseISO(r.startDate), { start: new Date(), end: currentMonthEnd })
  ).length;

  const monthAttendance = attendance.filter(a => 
    isWithinInterval(parseISO(a.date), { start: currentMonthStart, end: currentMonthEnd })
  );
  const countR = monthAttendance.filter(a => a.status === AttendanceStatus.R).length;
  const countW = monthAttendance.filter(a => a.status === AttendanceStatus.W).length;
  const countL = monthAttendance.filter(a => a.status === AttendanceStatus.L).length;

  const currentUserRto = useMemo(() => {
    if (!currentUser) return 0;
    return attendance.filter(a => 
      a.employeeId === currentUser.id && 
      a.status === AttendanceStatus.R &&
      isWithinInterval(parseISO(a.date), { start: currentMonthStart, end: currentMonthEnd })
    ).length;
  }, [attendance, currentUser, currentMonthStart, currentMonthEnd]);

  const rtoData = employees.map(emp => {
    const rCount = attendance.filter(a => 
      a.employeeId === emp.id && 
      a.status === AttendanceStatus.R &&
      isWithinInterval(parseISO(a.date), { start: currentMonthStart, end: currentMonthEnd })
    ).length;
    return {
      name: emp.displayName.split(' ')[0],
      RTO: rCount,
      Target: config.rtoTarget
    };
  });

  // Dynamic Leave Distribution
  const leaveDistribution = leaveTypes.map(type => ({
    name: type,
    value: requests.filter(r => r.leaveType === type && r.status === RequestStatus.Approved).length
  })).filter(item => item.value > 0);

  // Color Mapping
  const getColorForLeaveType = (type: string) => {
    switch (type) {
      case LeaveType.Vacation: return '#3B82F6'; // Blue
      case LeaveType.Sick: return '#FACC15'; // Yellow
      case LeaveType.Emergency: return '#EF4444'; // Red
      case LeaveType.Birthday: return '#22C55E'; // Green
      case LeaveType.Maternity: return '#EC4899'; // Pink
      case LeaveType.Bereavement: return '#64748B'; // Slate/Gray
      default: 
        // Generate a consistent random-ish color for custom types
        let hash = 0;
        for (let i = 0; i < type.length; i++) {
          hash = type.charCodeAt(i) + ((hash << 5) - hash);
        }
        const c = (hash & 0x00FFFFFF).toString(16).toUpperCase();
        return '#' + '00000'.substring(0, 6 - c.length) + c;
    }
  };

  const KPICard = ({ label, value, subtext, colorClass }: { label: string, value: string | number, subtext?: string, colorClass?: string }) => (
    <div className="bg-white p-4 rounded-xl shadow-sm border border-blue-100 flex flex-col justify-between hover:shadow-md transition-shadow">
      <p className="text-xs font-semibold text-blue-500 uppercase tracking-wider">{label}</p>
      <div className="mt-2">
        <p className={`text-2xl font-bold ${colorClass || 'text-slate-800'}`}>{value}</p>
        {subtext && <p className="text-xs text-slate-400 mt-1">{subtext}</p>}
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-blue-900">Team Dashboard</h2>
        <div className="text-sm text-blue-600">
          Welcome, <span className="font-semibold text-blue-900">{currentUser?.displayName}</span>
        </div>
      </div>

      {/* Header KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
        <KPICard label="Accrued" value={totalAccrued.toFixed(1)} subtext="Total Team" />
        <KPICard label="Used" value={totalUsed.toFixed(1)} subtext="Total Team" />
        <KPICard label="Net" value={netChange.toFixed(1)} colorClass={netChange >= 0 ? 'text-green-600' : 'text-red-600'} />
        <KPICard label="Balance" value={totalBalance.toFixed(1)} subtext="Current Total" />
        <KPICard label="Open Req" value={openRequests} colorClass="text-orange-500" />
        <KPICard label="Upcoming" value={upcomingLeaves} colorClass="text-blue-500" />
        <KPICard label="R / W / L" value={`${countR} / ${countW} / ${countL}`} subtext="This Month" />
        <div className="bg-white p-4 rounded-xl shadow-sm border border-blue-100 flex flex-col justify-between hover:shadow-md transition-shadow">
          <p className="text-xs font-semibold text-blue-500 uppercase tracking-wider">My RTO</p>
          <div className="mt-2">
            <div className="flex items-baseline space-x-1">
              <p className={`text-2xl font-bold ${currentUserRto >= config.rtoTarget ? 'text-green-600' : 'text-slate-800'}`}>{currentUserRto}</p>
              <span className="text-xs text-slate-400">/ {config.rtoTarget}</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-1.5 mt-2">
              <div 
                className={`h-1.5 rounded-full ${currentUserRto >= config.rtoTarget ? 'bg-green-500' : 'bg-blue-500'}`} 
                style={{ width: `${Math.min((currentUserRto / config.rtoTarget) * 100, 100)}%` }}
              ></div>
            </div>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* RTO Chart */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-blue-100">
          <h3 className="text-lg font-semibold text-blue-900 mb-4">Team RTO Attainment (Target: {config.rtoTarget})</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={rtoData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748B'}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748B'}} />
                <Tooltip cursor={{ fill: '#F1F5F9' }} contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
                <Legend />
                <Bar dataKey="RTO" fill="#3B82F6" radius={[4, 4, 0, 0]} name="In-Office Days" />
                <Bar dataKey="Target" fill="#E2E8F0" radius={[4, 4, 0, 0]} name="Target" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Leave Distribution */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-blue-100">
          <h3 className="text-lg font-semibold text-blue-900 mb-4">Approved Leave Types</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={leaveDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={70}
                  outerRadius={100}
                  fill="#8884d8"
                  paddingAngle={5}
                  dataKey="value"
                >
                  {leaveDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={getColorForLeaveType(entry.name)} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
