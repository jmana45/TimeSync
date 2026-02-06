import React, { useState } from 'react';
import { AppState } from '../types';
import { Mail, Briefcase, PlusCircle, X, Trash2 } from 'lucide-react';

interface ResourcesListProps {
  state: AppState;
  onAddCarryOver: (employeeId: string, amount: number) => void;
  onDeleteEmployee: (employeeId: string) => void;
}

const ResourcesList: React.FC<ResourcesListProps> = ({ state, onAddCarryOver, onDeleteEmployee }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<{id: string, name: string} | null>(null);
  const [amount, setAmount] = useState('');

  const handleOpenModal = (employeeId: string, name: string) => {
    setSelectedEmployee({ id: employeeId, name });
    setAmount('');
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedEmployee(null);
    setAmount('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedEmployee && amount) {
      const numAmount = parseFloat(amount);
      if (!isNaN(numAmount) && numAmount !== 0) {
        onAddCarryOver(selectedEmployee.id, numAmount);
        handleCloseModal();
      } else {
        alert("Please enter a valid number.");
      }
    }
  };

  const handleDelete = (employeeId: string, name: string) => {
    if (window.confirm(`Are you sure you want to delete ${name}? This action cannot be undone.`)) {
      onDeleteEmployee(employeeId);
    }
  };

  return (
    <div className="space-y-6 relative">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-blue-900">Resources</h2>
        <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium">
          {state.employees.length} Active Employees
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {state.employees.map(emp => (
          <div key={emp.id} className="bg-white rounded-xl shadow-sm border border-blue-100 p-6 hover:shadow-md transition-shadow flex flex-col justify-between relative group">
            {/* Delete Button for Admin */}
            {state.currentUser?.role === 'Admin' && (
              <button 
                onClick={() => handleDelete(emp.id, emp.displayName)}
                className="absolute top-4 right-4 p-1.5 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors opacity-0 group-hover:opacity-100"
                title="Delete Employee"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}

            <div>
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">{emp.displayName}</h3>
                  <div className="flex items-center text-slate-500 text-sm mt-1">
                    <Briefcase className="w-3 h-3 mr-1 text-blue-400" />
                    {emp.role}
                  </div>
                </div>
                {/* Avatar removed as requested */}
              </div>

              <div className="mt-4 pt-4 border-t border-slate-50 grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-slate-400 uppercase font-semibold">Balance</p>
                  <p className="text-xl font-bold text-slate-800">{emp.balance.toFixed(2)}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-400 uppercase font-semibold">Used</p>
                  <p className="text-xl font-bold text-slate-600">{emp.usedLeaves}</p>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-slate-50 flex items-center justify-between">
              <div className="flex items-center text-sm text-slate-500">
                <Mail className="w-4 h-4 mr-2 text-blue-400" />
                <a href={`mailto:${emp.workEmail}`} className="hover:text-blue-600 truncate transition-colors max-w-[120px]">
                  {emp.workEmail}
                </a>
              </div>
              
              <button 
                onClick={() => handleOpenModal(emp.id, emp.displayName)}
                className="flex items-center text-xs font-medium text-blue-600 hover:text-blue-800 bg-blue-50 hover:bg-blue-100 px-2 py-1 rounded transition-colors"
                title="Add Carry-over Balance"
              >
                <PlusCircle className="w-3 h-3 mr-1" />
                Add Balance
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Modal Overlay */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-blue-50">
              <h3 className="text-lg font-bold text-blue-900">Carry Over From Previous Year</h3>
              <button onClick={handleCloseModal} className="text-slate-400 hover:text-slate-600 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <p className="text-sm text-slate-600 mb-4">
                  Adding carry-over balance for <span className="font-bold text-slate-900">{selectedEmployee?.name}</span>.
                  This will increase their current leave balance.
                </p>
                <label className="block text-sm font-medium text-slate-700 mb-2">Number of Days</label>
                <input 
                  type="number" 
                  step="0.5"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="e.g. 5.0"
                  autoFocus
                  required
                />
              </div>
              
              <div className="flex justify-end space-x-3 pt-2">
                <button 
                  type="button" 
                  onClick={handleCloseModal}
                  className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors shadow-sm"
                >
                  Add Balance
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ResourcesList;
