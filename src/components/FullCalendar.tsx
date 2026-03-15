import React, { useState } from 'react';
import { Task } from '../types';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { format, addMonths, subMonths, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, startOfWeek, endOfWeek } from 'date-fns';
import { es } from 'date-fns/locale';

interface FullCalendarProps {
  isOpen: boolean;
  onClose: () => void;
  tasks: Task[];
  onTaskClick: (task: Task) => void;
}

export function FullCalendar({ isOpen, onClose, tasks, onTaskClick }: FullCalendarProps) {
  const [currentDate, setCurrentDate] = useState(new Date());

  if (!isOpen) return null;

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart, { weekStartsOn: 1 }); // Start on Monday
  const endDate = endOfWeek(monthEnd, { weekStartsOn: 1 });

  const dateFormat = "MMMM yyyy";
  const days = eachDayOfInterval({ start: startDate, end: endDate });

  const nextMonth = () => setCurrentDate(addMonths(currentDate, 1));
  const prevMonth = () => setCurrentDate(subMonths(currentDate, 1));

  const getTasksForDay = (day: Date) => {
    const formattedDay = format(day, 'yyyy-MM-dd');
    return tasks.filter(t => t.date === formattedDay);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="bg-app-surface border border-app-border rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden shadow-2xl flex flex-col"
        >
          <div className="flex items-center justify-between p-6 border-b border-app-border">
            <div className="flex items-center gap-4">
              <h2 className="text-2xl font-serif text-app-text capitalize">
                {format(currentDate, dateFormat, { locale: es })}
              </h2>
              <div className="flex gap-2">
                <button onClick={prevMonth} className="p-2 hover:bg-app-bg rounded-lg transition-colors text-app-text">
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button onClick={nextMonth} className="p-2 hover:bg-app-bg rounded-lg transition-colors text-app-text">
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>
            <button onClick={onClose} className="text-app-muted hover:text-app-text transition-colors p-2 bg-app-bg rounded-full">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-6 overflow-y-auto flex-1">
            <div className="grid grid-cols-7 gap-px bg-app-border rounded-xl overflow-hidden">
              {['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'].map(day => (
                <div key={day} className="bg-app-surface p-2 text-center text-sm font-medium text-app-muted">
                  {day}
                </div>
              ))}
              
              {days.map((day, i) => {
                const dayTasks = getTasksForDay(day);
                const isCurrentMonth = isSameMonth(day, monthStart);
                const isToday = isSameDay(day, new Date());

                return (
                  <div 
                    key={day.toString()} 
                    className={`bg-app-surface min-h-[100px] p-2 transition-colors ${
                      !isCurrentMonth ? 'opacity-50 bg-app-bg/50' : ''
                    } ${isToday ? 'ring-2 ring-inset ring-app-primary' : ''}`}
                  >
                    <div className="flex justify-between items-start">
                      <span className={`text-sm font-medium w-7 h-7 flex items-center justify-center rounded-full ${
                        isToday ? 'bg-app-primary text-app-primary-text' : 'text-app-text'
                      }`}>
                        {format(day, 'd')}
                      </span>
                    </div>
                    
                    <div className="mt-2 flex flex-col gap-1">
                      {dayTasks.map(task => (
                        <div 
                          key={task.id}
                          onClick={() => {
                            onTaskClick(task);
                            onClose();
                          }}
                          className="text-xs p-1 rounded bg-app-bg border border-app-border truncate cursor-pointer hover:border-app-primary transition-colors flex items-center gap-1"
                          title={task.title}
                        >
                          <span>{task.emoji || '📝'}</span>
                          <span className={task.completed ? 'line-through opacity-50' : ''}>{task.title}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
