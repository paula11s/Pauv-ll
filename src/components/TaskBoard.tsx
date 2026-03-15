import React, { useState } from 'react';
import { Task, SubStep, Priority } from '../types';
import { CheckCircle2, Circle, Clock, ChevronDown, ChevronUp, Trash2, Plus, Calendar as CalendarIcon } from 'lucide-react';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { TaskModal } from './TaskModal';

interface TaskBoardProps {
  tasks: Task[];
  onToggleTask: (taskId: string) => void;
  onToggleSubStep: (taskId: string, subStepId: string) => void;
  onDeleteTask: (taskId: string) => void;
  onAddTask: (task: Task) => void;
  onEditTask: (task: Task) => void;
}

export function TaskBoard({ tasks, onToggleTask, onToggleSubStep, onDeleteTask, onAddTask, onEditTask }: TaskBoardProps) {
  const [expandedTasks, setExpandedTasks] = React.useState<Set<string>>(new Set());
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const handleOpenModal = (task?: Task) => {
    if (task) {
      setEditingTask(task);
    } else {
      setEditingTask(null);
    }
    setIsModalOpen(true);
  };

  const handleSaveTask = (task: Task) => {
    if (editingTask) {
      onEditTask(task);
    } else {
      onAddTask(task);
    }
  };

  const toggleExpand = (taskId: string) => {
    const newExpanded = new Set(expandedTasks);
    if (newExpanded.has(taskId)) {
      newExpanded.delete(taskId);
    } else {
      newExpanded.add(taskId);
    }
    setExpandedTasks(newExpanded);
  };

  const renderTaskGroup = (title: string, priority: Priority) => {
    const groupTasks = tasks.filter(t => t.priority === priority);
    if (groupTasks.length === 0) return null;

    return (
      <div className="mb-8">
        <h3 className="text-lg font-serif text-app-text mb-4 border-b border-app-border pb-2 flex items-center gap-2">
          {title}
          <span className="text-xs font-sans bg-app-surface px-2 py-0.5 rounded-full border border-app-border text-app-muted">
            {groupTasks.length}
          </span>
        </h3>
        <div className="space-y-4">
          <AnimatePresence>
            {groupTasks.map(task => {
              const isExpanded = expandedTasks.has(task.id);
              const progress = task.subSteps.length > 0 
                ? (task.subSteps.filter(s => s.completed).length / task.subSteps.length) * 100 
                : task.completed ? 100 : 0;

              return (
                <motion.div
                  key={task.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className={cn(
                    "bg-app-surface rounded-xl border border-app-border overflow-hidden transition-colors",
                    task.completed ? "opacity-60" : ""
                  )}
                >
                  <div className="p-4 flex items-start gap-4">
                    <button 
                      onClick={() => onToggleTask(task.id)}
                      className="mt-1 flex-shrink-0 text-app-primary hover:text-app-primary-hover transition-colors"
                    >
                      {task.completed ? <CheckCircle2 className="w-6 h-6" /> : <Circle className="w-6 h-6" />}
                    </button>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <h3 
                          className={cn("font-medium text-lg truncate text-app-text cursor-pointer hover:text-app-primary transition-colors flex items-center gap-2", task.completed && "line-through text-app-muted")}
                          onClick={() => handleOpenModal(task)}
                        >
                          {task.emoji && <span>{task.emoji}</span>}
                          {task.title}
                        </h3>
                        <div className="flex items-center gap-2">
                          <button onClick={() => onDeleteTask(task.id)} className="text-app-muted hover:text-red-400 transition-colors p-1">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-4 mt-2 text-sm text-app-muted flex-wrap">
                        {task.date && (
                          <span className="flex items-center gap-1">
                            <CalendarIcon className="w-3.5 h-3.5" />
                            {task.date}
                          </span>
                        )}
                        {task.time && (
                          <span className="flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5" />
                            {task.time}
                          </span>
                        )}
                        {task.category && (
                          <span className="px-2 py-1 rounded bg-app-bg border border-app-border">
                            {task.category}
                          </span>
                        )}
                        {task.estimatedTime && (
                          <span className="flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5" />
                            {task.estimatedTime}
                          </span>
                        )}
                        {task.subSteps.length > 0 && (
                          <button 
                            onClick={() => toggleExpand(task.id)}
                            className="flex items-center gap-1 hover:text-app-text transition-colors ml-auto"
                          >
                            {task.subSteps.filter(s => s.completed).length}/{task.subSteps.length} pasos
                            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Progress bar */}
                  {task.subSteps.length > 0 && (
                    <div className="h-1 w-full bg-app-bg">
                      <div 
                        className="h-full bg-app-primary transition-all duration-500 ease-out"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  )}

                  {/* Sub-steps */}
                  <AnimatePresence>
                    {isExpanded && task.subSteps.length > 0 && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="border-t border-app-border bg-app-bg/50"
                      >
                        <div className="p-4 space-y-2">
                          {task.subSteps.map(step => (
                            <div key={step.id} className="flex items-center gap-3">
                              <button 
                                onClick={() => onToggleSubStep(task.id, step.id)}
                                className="text-app-muted hover:text-app-primary transition-colors"
                              >
                                {step.completed ? <CheckCircle2 className="w-5 h-5" /> : <Circle className="w-5 h-5" />}
                              </button>
                              <span className={cn("text-sm", step.completed ? "text-app-muted line-through" : "text-app-text/80")}>
                                {step.title}
                              </span>
                            </div>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6 relative pb-24">
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-app-border pb-4 gap-4">
        <div>
          <h2 className="text-2xl font-serif text-app-text">Tareas</h2>
          <span className="text-sm text-app-muted">{tasks.filter(t => !t.completed).length} pendientes</span>
        </div>
        
        <button 
          onClick={() => handleOpenModal()}
          className="flex items-center gap-2 px-4 py-2 bg-app-primary text-app-primary-text rounded-lg hover:bg-app-primary-hover transition-colors shadow-sm"
        >
          <Plus className="w-5 h-5" />
          <span className="font-medium">Nueva Tarea</span>
        </button>
      </div>

      <div>
         {renderTaskGroup('🔥 Alta', 'Alta')}
         {renderTaskGroup('⚡ Media', 'Media')}
         {renderTaskGroup('🌱 Baja', 'Baja')}
         
         {tasks.length === 0 && (
            <div className="text-center py-12 text-app-muted">
              <p className="font-serif italic">No hay tareas pendientes.</p>
              <p className="text-sm mt-2">Agrega una nueva tarea o habla con Pauvéll.</p>
            </div>
         )}
      </div>

      {isModalOpen && (
        <TaskModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSave={handleSaveTask}
          initialTask={editingTask}
        />
      )}
    </div>
  );
}
