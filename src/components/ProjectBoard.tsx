import React, { useState } from 'react';
import { Project, Task } from '../types';
import { Plus, Target, Calendar, Clock, ChevronRight, Trash2, CheckCircle2, Circle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { v4 as uuidv4 } from 'uuid';
import { cn } from '../lib/utils';

interface ProjectBoardProps {
  projects: Project[];
  onAddProject: (project: Project) => void;
  onDeleteProject: (projectId: string) => void;
  onUpdateProject: (project: Project) => void;
}

export function ProjectBoard({ projects, onAddProject, onDeleteProject, onUpdateProject }: ProjectBoardProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState('');
  const [newDeadline, setNewDeadline] = useState('');
  const [expandedProject, setExpandedProject] = useState<string | null>(null);

  const handleAddProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const newProject: Project = {
      id: uuidv4(),
      title: newTitle.trim(),
      description: '',
      category: newCategory.trim() || 'General',
      deadline: newDeadline || undefined,
      progress: 0,
      tasks: [],
      completed: false,
      emoji: '🚀'
    };

    onAddProject(newProject);
    setNewTitle('');
    setNewCategory('');
    setNewDeadline('');
    setIsAdding(false);
  };

  const handleAddTaskToProject = (projectId: string, taskTitle: string) => {
    if (!taskTitle.trim()) return;
    
    const project = projects.find(p => p.id === projectId);
    if (!project) return;

    const newTask: Task = {
      id: uuidv4(),
      title: taskTitle.trim(),
      priority: 'Urgente',
      subSteps: [],
      completed: false
    };

    const updatedTasks = [...project.tasks, newTask];
    const progress = Math.round((updatedTasks.filter(t => t.completed).length / updatedTasks.length) * 100);

    onUpdateProject({
      ...project,
      tasks: updatedTasks,
      progress
    });
  };

  const handleToggleProjectTask = (projectId: string, taskId: string) => {
    const project = projects.find(p => p.id === projectId);
    if (!project) return;

    const updatedTasks = project.tasks.map(t => 
      t.id === taskId ? { ...t, completed: !t.completed } : t
    );
    
    const progress = updatedTasks.length > 0 
      ? Math.round((updatedTasks.filter(t => t.completed).length / updatedTasks.length) * 100)
      : 0;

    onUpdateProject({
      ...project,
      tasks: updatedTasks,
      progress,
      completed: progress === 100
    });
  };

  return (
    <div className="space-y-6 pb-24">
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-app-border pb-4 gap-4">
        <div>
          <h2 className="text-2xl font-serif text-app-text">Proyectos</h2>
          <span className="text-sm text-app-muted">Supervisa tu progreso a largo plazo</span>
        </div>
        
        <button 
          onClick={() => setIsAdding(!isAdding)}
          className="flex items-center gap-2 px-4 py-2 bg-app-primary text-app-primary-text rounded-lg hover:bg-app-primary-hover transition-colors"
        >
          <Plus className="w-5 h-5" />
          Nuevo Proyecto
        </button>
      </div>

      <AnimatePresence>
        {isAdding && (
          <motion.form
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            onSubmit={handleAddProject}
            className="bg-app-surface border border-app-border rounded-xl p-4 space-y-4 overflow-hidden"
          >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <input
                type="text"
                placeholder="Nombre del proyecto (Ej. Tesis, Lanzamiento)"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                className="bg-app-bg border border-app-border rounded-lg px-3 py-2 text-app-text focus:outline-none focus:border-app-primary"
                autoFocus
              />
              <input
                type="text"
                placeholder="Categoría (Ej. Universidad, Trabajo)"
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                className="bg-app-bg border border-app-border rounded-lg px-3 py-2 text-app-text focus:outline-none focus:border-app-primary"
              />
              <input
                type="date"
                value={newDeadline}
                onChange={(e) => setNewDeadline(e.target.value)}
                className="bg-app-bg border border-app-border rounded-lg px-3 py-2 text-app-text focus:outline-none focus:border-app-primary"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setIsAdding(false)} className="px-4 py-2 text-app-muted hover:text-app-text">Cancelar</button>
              <button type="submit" disabled={!newTitle.trim()} className="px-4 py-2 bg-app-primary text-app-primary-text rounded-lg disabled:opacity-50">Crear</button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {projects.map(project => (
          <motion.div
            key={project.id}
            layout
            className={cn(
              "bg-app-surface border border-app-border rounded-2xl overflow-hidden transition-all",
              project.completed ? "opacity-70" : ""
            )}
          >
            <div className="p-5">
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-app-primary-light flex items-center justify-center text-xl">
                    {project.emoji || '🎯'}
                  </div>
                  <div>
                    <h3 className="font-serif text-lg text-app-text">{project.title}</h3>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-app-bg border border-app-border text-app-muted">
                      {project.category}
                    </span>
                  </div>
                </div>
                <button onClick={() => onDeleteProject(project.id)} className="text-app-muted hover:text-red-400 p-1">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              {project.deadline && (
                <div className="flex items-center gap-2 text-sm text-app-muted mb-4">
                  <Calendar className="w-4 h-4" />
                  <span>Entrega: {project.deadline}</span>
                </div>
              )}

              <div className="space-y-2 mb-4">
                <div className="flex justify-between text-sm">
                  <span className="text-app-muted">Progreso</span>
                  <span className="font-medium text-app-text">{project.progress}%</span>
                </div>
                <div className="h-2 w-full bg-app-bg rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-app-primary transition-all duration-500"
                    style={{ width: `${project.progress}%` }}
                  />
                </div>
              </div>

              <button 
                onClick={() => setExpandedProject(expandedProject === project.id ? null : project.id)}
                className="w-full py-2 flex items-center justify-center gap-2 text-sm text-app-muted hover:text-app-text transition-colors border-t border-app-border mt-4 pt-4"
              >
                {expandedProject === project.id ? 'Ocultar tareas' : 'Ver tareas'}
                <ChevronRight className={cn("w-4 h-4 transition-transform", expandedProject === project.id ? "rotate-90" : "")} />
              </button>
            </div>

            <AnimatePresence>
              {expandedProject === project.id && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="bg-app-bg/50 border-t border-app-border p-5"
                >
                  <div className="space-y-3 mb-4">
                    {project.tasks.map(task => (
                      <div key={task.id} className="flex items-center gap-3">
                        <button 
                          onClick={() => handleToggleProjectTask(project.id, task.id)}
                          className="text-app-primary hover:text-app-primary-hover transition-colors"
                        >
                          {task.completed ? <CheckCircle2 className="w-5 h-5" /> : <Circle className="w-5 h-5" />}
                        </button>
                        <span className={cn("text-sm", task.completed ? "text-app-muted line-through" : "text-app-text")}>
                          {task.title}
                        </span>
                      </div>
                    ))}
                    {project.tasks.length === 0 && (
                      <p className="text-sm text-app-muted italic">No hay tareas en este proyecto.</p>
                    )}
                  </div>

                  <form 
                    onSubmit={(e) => {
                      e.preventDefault();
                      const input = e.currentTarget.elements.namedItem('taskTitle') as HTMLInputElement;
                      handleAddTaskToProject(project.id, input.value);
                      input.value = '';
                    }}
                    className="flex gap-2"
                  >
                    <input
                      name="taskTitle"
                      type="text"
                      placeholder="Añadir paso o tarea..."
                      className="flex-1 bg-app-surface border border-app-border rounded-lg px-3 py-2 text-sm text-app-text focus:outline-none focus:border-app-primary"
                    />
                    <button type="submit" className="p-2 bg-app-primary text-app-primary-text rounded-lg hover:bg-app-primary-hover">
                      <Plus className="w-4 h-4" />
                    </button>
                  </form>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        ))}

        {projects.length === 0 && !isAdding && (
          <div className="col-span-full text-center py-12 text-app-muted border-2 border-dashed border-app-border rounded-2xl">
            <Target className="w-12 h-12 mx-auto mb-4 opacity-20" />
            <p className="font-serif text-lg">No tienes proyectos activos.</p>
            <p className="text-sm mt-2">Crea uno para empezar a supervisar tu progreso a largo plazo.</p>
          </div>
        )}
      </div>
    </div>
  );
}
