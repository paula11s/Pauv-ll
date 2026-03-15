import React, { useState } from 'react';
import { Routine, NotificationType } from '../types';
import { CheckCircle2, Circle, Calendar as CalendarIcon, Edit2, Check, Bell, BellOff, AlarmClock } from 'lucide-react';
import { cn } from '../lib/utils';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

interface RoutineCalendarProps {
  routines: Routine[];
  onToggleRoutine: (routineId: string) => void;
  onUpdateRoutineTime: (routineId: string, newTime: string) => void;
  onUpdateNotification: (routineId: string, type: NotificationType) => void;
  onOpenCalendar: () => void;
}

export function RoutineCalendar({ routines, onToggleRoutine, onUpdateRoutineTime, onUpdateNotification, onOpenCalendar }: RoutineCalendarProps) {
  const today = new Date();
  const formattedDate = format(today, "EEEE, d 'de' MMMM", { locale: es });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTime, setEditTime] = useState('');

  const startEditing = (routine: Routine) => {
    setEditingId(routine.id);
    setEditTime(routine.time);
  };

  const saveEditing = (id: string) => {
    if (editTime.trim()) {
      onUpdateRoutineTime(id, editTime);
    }
    setEditingId(null);
  };

  const toggleNotification = (routine: Routine) => {
    const types: NotificationType[] = ['none', 'notification', 'alarm'];
    const currentIndex = types.indexOf(routine.notificationType || 'none');
    const nextIndex = (currentIndex + 1) % types.length;
    onUpdateNotification(routine.id, types[nextIndex]);
  };

  const renderNotificationIcon = (type: NotificationType) => {
    switch (type) {
      case 'alarm': return <AlarmClock className="w-4 h-4 text-orange-500" />;
      case 'notification': return <Bell className="w-4 h-4 text-blue-500" />;
      default: return <BellOff className="w-4 h-4 text-app-muted opacity-50" />;
    }
  };

  return (
    <div className="bg-app-surface rounded-2xl border border-app-border p-6 shadow-lg transition-colors duration-300">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 border-b border-app-border pb-4">
        <div>
          <h2 className="text-xl font-serif text-app-text tracking-tight">Rutina Diaria</h2>
          <p className="text-sm text-app-muted mt-1 capitalize">{formattedDate}</p>
        </div>
        <button 
          onClick={onOpenCalendar}
          className="p-3 bg-app-primary-light rounded-full text-app-primary hover:bg-app-primary hover:text-app-primary-text transition-colors cursor-pointer"
          title="Abrir Calendario"
        >
          <CalendarIcon className="w-6 h-6" />
        </button>
      </div>

      <div className="space-y-4">
        {routines.length === 0 ? (
          <p className="text-app-muted italic text-sm text-center py-4">No hay rutinas programadas hoy.</p>
        ) : (
          routines.map(routine => (
            <div 
              key={routine.id}
              className={cn(
                "flex items-center gap-4 p-3 rounded-xl transition-all duration-300 group",
                routine.completed ? "bg-app-bg opacity-60" : "bg-app-bg hover:bg-app-border/50"
              )}
            >
              <button 
                onClick={() => onToggleRoutine(routine.id)}
                className="text-app-primary hover:text-app-primary-hover transition-colors"
              >
                {routine.completed ? <CheckCircle2 className="w-5 h-5" /> : <Circle className="w-5 h-5" />}
              </button>
              
              <div className="flex-1">
                <p className={cn("font-medium text-app-text", routine.completed && "line-through text-app-muted")}>
                  {routine.title}
                </p>
              </div>
              
              {editingId === routine.id ? (
                <div className="flex items-center gap-2">
                  <input 
                    type="time" 
                    value={editTime}
                    onChange={(e) => setEditTime(e.target.value)}
                    className="bg-app-surface border border-app-border rounded px-2 py-1 text-sm text-app-text focus:outline-none focus:border-app-primary"
                    autoFocus
                  />
                  <button onClick={() => saveEditing(routine.id)} className="text-green-500 hover:text-green-600">
                    <Check className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => toggleNotification(routine)}
                    className="p-1.5 hover:bg-app-bg rounded-full transition-colors"
                    title="Cambiar tipo de alerta"
                  >
                    {renderNotificationIcon(routine.notificationType || 'none')}
                  </button>
                  <div className="text-sm text-app-muted font-mono bg-app-surface px-2 py-1 rounded border border-app-border">
                    {routine.time}
                  </div>
                  <button 
                    onClick={() => startEditing(routine)}
                    className="opacity-0 group-hover:opacity-100 text-app-muted hover:text-app-primary transition-opacity p-1"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
