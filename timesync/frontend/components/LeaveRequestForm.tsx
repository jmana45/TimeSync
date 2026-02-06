import React, { useState } from 'react';
import { LeaveType, AppState } from '../types';
import { Calendar, Clock, FileText } from 'lucide-react';

interface LeaveRequestFormProps {
  state: AppState;
  onSubmit: (type: LeaveType, start: string, end: string, reason: string) => void;
}

const LeaveRequestForm: React.FC<LeaveRequestFormProps> = ({ state, onSubmit }) => {
  const [leaveType, setLeaveType] = useState<string>(state.leaveTypes[0] || LeaveType.Vacation);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reason, setReason] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!startDate || !endDate) return;
    onSubmit(leaveType as LeaveType, startDate, endDate, reason);
    // Reset
    setStartDate('');
    setEndDate('');
    setReason('');
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white rounded-xl shadow-sm border border-blue-100 overflow-hidden">
        <div className="p-6 border-b border-blue-100 bg-blue-50">
          <h2 className="text-xl font-bold text-blue-900">New Leave Request</h2>
          <p className="text-sm text-blue-600 mt-1">Submit a request for approval. Your manager will be notified via Outlook.</p>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Leave Type</label>
              <div className="relative">
                <select
                  value={leaveType}
                  onChange={(e) => setLeaveType(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none appearance-none bg-white"
                >
                  {state.leaveTypes.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
                <FileText className="absolute left-3 top-2.5 h-5 w-5 text-slate-400" />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Current Balance</label>
              <div className="w-full px-4 py-2 bg-blue-50 border border-blue-100 rounded-lg text-blue-800 font-medium">
                {state.currentUser?.balance.toFixed(2)} days available
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Start Date</label>
              <div className="relative">
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  required
                />
                <Calendar className="absolute left-3 top-2.5 h-5 w-5 text-slate-400" />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">End Date</label>
              <div className="relative">
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  required
                />
                <Calendar className="absolute left-3 top-2.5 h-5 w-5 text-slate-400" />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Reason (Optional)</label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={3}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none"
              placeholder="e.g., Family vacation, Doctor appointment..."
            />
          </div>

          <div className="pt-4 flex justify-end">
            <button
              type="submit"
              className="px-6 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 focus:ring-4 focus:ring-blue-200 transition-colors flex items-center shadow-sm"
            >
              <Clock className="w-4 h-4 mr-2" />
              Submit Request
            </button>
          </div>
        </form>
      </div>

      {/* Recent Requests List */}
      <div className="mt-8">
        <h3 className="text-lg font-bold text-blue-900 mb-4">Your Recent Requests</h3>
        <div className="bg-white rounded-xl shadow-sm border border-blue-100 overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-blue-50 border-b border-blue-100">
              <tr>
                <th className="px-6 py-3 text-xs font-semibold text-blue-600 uppercase">Type</th>
                <th className="px-6 py-3 text-xs font-semibold text-blue-600 uppercase">Dates</th>
                <th className="px-6 py-3 text-xs font-semibold text-blue-600 uppercase">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-blue-50">
              {state.requests.filter(r => r.employeeId === state.currentUser?.id).map(req => (
                <tr key={req.id}>
                  <td className="px-6 py-4 text-sm text-slate-900">{req.leaveType}</td>
                  <td className="px-6 py-4 text-sm text-slate-600">{req.startDate} to {req.endDate}</td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      req.status === 'Approved' ? 'bg-green-100 text-green-800' :
                      req.status === 'Rejected' ? 'bg-red-100 text-red-800' :
                      'bg-yellow-100 text-yellow-800'
                    }`}>
                      {req.status}
                    </span>
                  </td>
                </tr>
              ))}
              {state.requests.filter(r => r.employeeId === state.currentUser?.id).length === 0 && (
                <tr>
                  <td colSpan={3} className="px-6 py-8 text-center text-slate-500 text-sm">No requests found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default LeaveRequestForm;
