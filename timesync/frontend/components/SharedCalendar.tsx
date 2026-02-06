import React, { useState } from 'react';
import { AppState, AppCalendarEvent } from '../types';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, parseISO, isWithinInterval } from 'date-fns';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface SharedCalendarProps {
  state: AppState;
}

const SharedCalendar: React.FC<SharedCalendarProps> = ({ state }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });

  // Get events for this month
  const events = state.calendarEvents.filter(event => {
    const start = parseISO(event.startDate);
    const end = parseISO(event.endDate);
    return isWithinInterval(start, { start: monthStart, end: monthEnd }) || 
           isWithinInterval(end, { start: monthStart, end: monthEnd });
  });

  const getEventsForDay = (date: Date) => {
    return events.filter(event => {
      const start = parseISO(event.startDate);
      const end = parseISO(event.endDate);
      return isWithinInterval(date, { start, end });
    });
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-blue-100 h-full flex flex-col">
      <div className="p-6 border-b border-blue-100 flex justify-between items-center">
        <h2 className="text-xl font-bold text-blue-900">Shared Calendar</h2>
        <div className="flex items-center space-x-4">
          <button onClick={() => setCurrentDate(d => new Date(d.getFullYear(), d.getMonth() - 1))} className="p-2 hover:bg-blue-50 rounded-full text-blue-600">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <span className="font-semibold text-blue-800 w-32 text-center">{format(currentDate, 'MMMM yyyy')}</span>
          <button onClick={() => setCurrentDate(d => new Date(d.getFullYear(), d.getMonth() + 1))} className="p-2 hover:bg-blue-50 rounded-full text-blue-600">
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="flex-1 grid grid-cols-7 auto-rows-fr border-l border-t border-blue-100">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
          <div key={day} className="p-2 text-center text-xs font-semibold text-blue-500 border-b border-r border-blue-100 bg-blue-50">
            {day}
          </div>
        ))}
        
        {/* Empty cells for start of month offset */}
        {Array.from({ length: monthStart.getDay() }).map((_, i) => (
          <div key={`empty-${i}`} className="border-b border-r border-blue-100 bg-slate-50/30"></div>
        ))}

        {daysInMonth.map(day => {
          const dayEvents = getEventsForDay(day);
          return (
            <div key={day.toString()} className="min-h-[100px] p-2 border-b border-r border-blue-100 relative hover:bg-blue-50 transition-colors">
              <span className={`text-sm font-medium ${isSameDay(day, new Date()) ? 'bg-blue-600 text-white w-6 h-6 rounded-full flex items-center justify-center' : 'text-slate-700'}`}>
                {format(day, 'd')}
              </span>
              
              <div className="mt-2 space-y-1">
                {dayEvents.map(event => (
                  <div 
                    key={event.id} 
                    className="text-[10px] px-1.5 py-0.5 rounded bg-blue-100 text-blue-700 border border-blue-200 truncate"
                    title={event.title}
                  >
                    {event.title}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default SharedCalendar;
