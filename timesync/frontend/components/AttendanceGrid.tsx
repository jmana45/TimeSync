import React, { useState } from 'react';
import { AppState, AttendanceStatus, AttendanceRecord } from '../types';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isWeekend, isSameDay, parseISO } from 'date-fns';
import { ChevronLeft, ChevronRight, Lock } from 'lucide-react';

interface AttendanceGridProps {
  state: AppState;
  onUpdateAttendance: (employeeId: string, date: string, status: AttendanceStatus) => void;
}

const AttendanceGrid: React.FC<AttendanceGridProps> = ({ state, onUpdateAttendance }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });

  const getStatusColor = (status: AttendanceStatus) => {
    switch (status) {
      case AttendanceStatus.R: return 'bg-green-100 text-green-700 border-green-200';
      case AttendanceStatus.W: return 'bg-blue-100 text-blue-700 border-blue-200';
      case AttendanceStatus.L: return 'bg-orange-100 text-orange-700 border-orange-200';
      default: return 'bg-gray-50 text-gray-400 border-gray-100';
    }
  };

  const getStatusLabel = (status: AttendanceStatus) => {
    switch (status) {
      case AttendanceStatus.R: return 'R';
      case AttendanceStatus.W: return 'W';
      case AttendanceStatus.L: return 'L';
      default: return '-';
    }
  };

  const handleCellClick = (employeeId: string, date: Date, currentRecord?: AttendanceRecord) => {
    if (currentRecord?.isLocked) return; // Cannot edit locked records
    if (isWeekend(date)) return; // Skip weekends

    const dateStr = format(date, 'yyyy-MM-dd');
    let nextStatus = AttendanceStatus.R;
    
    if (currentRecord) {
      if (currentRecord.status === AttendanceStatus.R) nextStatus = AttendanceStatus.W;
      else if (currentRecord.status === AttendanceStatus.W) nextStatus = AttendanceStatus.Unlogged;
      else nextStatus = AttendanceStatus.R;
    }

    onUpdateAttendance(employeeId, dateStr, nextStatus);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col h-full overflow-hidden">
      {/* Blue Header Bar */}
      <div className="p-6 bg-blue-600 text-white flex justify-between items-center">
        <h2 className="text-xl font-bold">Attendance Matrix</h2>
        <div className="flex items-center space-x-4">
          <button onClick={() => setCurrentDate(d => new Date(d.getFullYear(), d.getMonth() - 1))} className="p-2 hover:bg-blue-500 rounded-full transition-colors">
            <ChevronLeft className="w-5 h-5 text-white" />
          </button>
          <span className="font-semibold text-white w-32 text-center">{format(currentDate, 'MMMM yyyy')}</span>
          <button onClick={() => setCurrentDate(d => new Date(d.getFullYear(), d.getMonth() + 1))} className="p-2 hover:bg-blue-500 rounded-full transition-colors">
            <ChevronRight className="w-5 h-5 text-white" />
          </button>
        </div>
      </div>

      <div className="overflow-x-auto flex-1">
        <table className="w-full border-collapse">
          <thead>
            <tr>
              <th className="sticky left-0 z-10 bg-slate-50 p-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider border-b border-r border-slate-200 min-w-[200px]">
                Employee
              </th>
              {daysInMonth.map(day => (
                <th key={day.toString()} className={`p-2 text-center text-xs font-medium border-b border-slate-200 min-w-[40px] ${isWeekend(day) ? 'bg-slate-50 text-slate-400' : 'text-slate-700'}`}>
                  <div>{format(day, 'd')}</div>
                  <div className="text-[10px]">{format(day, 'EEEEE')}</div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {state.employees.map(emp => (
              <tr key={emp.id} className="hover:bg-slate-50">
                <td className="sticky left-0 z-10 bg-white p-4 text-sm font-medium text-slate-900 border-r border-slate-200">
                  {emp.displayName}
                </td>
                {daysInMonth.map(day => {
                  const dateStr = format(day, 'yyyy-MM-dd');
                  const record = state.attendance.find(a => a.employeeId === emp.id && a.date === dateStr);
                  const isWknd = isWeekend(day);
                  
                  return (
                    <td 
                      key={day.toString()} 
                      className={`p-1 text-center border-r border-slate-100 ${isWknd ? 'bg-slate-50' : ''}`}
                    >
                      {!isWknd && (
                        <button
                          onClick={() => handleCellClick(emp.id, day, record)}
                          disabled={record?.isLocked}
                          className={`w-8 h-8 rounded-md flex items-center justify-center text-xs font-bold border transition-all ${getStatusColor(record?.status || AttendanceStatus.Unlogged)} ${record?.isLocked ? 'cursor-not-allowed opacity-80' : 'hover:scale-105 cursor-pointer'}`}
                        >
                          {record?.isLocked ? <Lock className="w-3 h-3" /> : getStatusLabel(record?.status || AttendanceStatus.Unlogged)}
                        </button>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="p-4 border-t border-slate-200 bg-slate-50 text-xs text-slate-500 flex gap-6">
        <div className="flex items-center"><span className="w-4 h-4 bg-green-100 border border-green-200 rounded mr-2 flex items-center justify-center text-[10px] font-bold text-green-700">R</span> In-Office</div>
        <div className="flex items-center"><span className="w-4 h-4 bg-blue-100 border border-blue-200 rounded mr-2 flex items-center justify-center text-[10px] font-bold text-blue-700">W</span> Work From Home</div>
        <div className="flex items-center"><span className="w-4 h-4 bg-orange-100 border border-orange-200 rounded mr-2 flex items-center justify-center text-[10px] font-bold text-orange-700">L</span> Leave (Locked)</div>
      </div>
    </div>
  );
};

export default AttendanceGrid;
