import React, { useState, useEffect } from 'react';
import { Task, Priority } from '../types';
import { X, Calendar, Clock, Smile } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { v4 as uuidv4 } from 'uuid';

interface TaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (task: Task) => void;
  initialTask?: Task | null;
}

const EMOJIS = ['📝', '💻', '📚', '🏃‍♂️', '🛒', '📞', '🧹', '🎨', '💡', '🔥'];

export function TaskModal({ isOpen, onClose, onSave, initialTask }: TaskModalProps) {
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState<Priority>('Media');
  const [emoji, setEmoji] = useState('📝');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);

  useEffect(() => {
    if (initialTask) {
      setTitle(initialTask.title);
      setPriority(initialTask.priority);
      setEmoji(initialTask.emoji || '📝');
      setDate(initialTask.date || '');
      setTime(initialTask.time || '');
    } else {
      setTitle('');
      setPriority('Media');
      setEmoji('📝');
      setDate('');
      setTime('');
    }
  }, [initialTask, isOpen]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const task: Task = {
      id: initialTask?.id || uuidv4(),
      title: title.trim(),
      priority,
      subSteps: initialTask?.subSteps || [],
      completed: initialTask?.completed || false,
      emoji,
      date: date || undefined,
      time: time || undefined,
    };

    onSave(task);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="bg-app-surface border border-app-border rounded-2xl w-full max-w-md overflow-hidden shadow-2xl"
        >
          <div className="flex items-center justify-between p-4 border-b border-app-border">
            <h2 className="text-lg font-serif text-app-text">
              {initialTask ? 'Editar Tarea' : 'Nueva Tarea'}
            </h2>
            <button onClick={onClose} className="text-app-muted hover:text-app-text transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSave} className="p-4 space-y-4">
            {/* Emoji & Title */}
            <div className="flex gap-3 relative">
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                  className="w-12 h-12 flex items-center justify-center bg-app-bg border border-app-border rounded-xl text-2xl hover:border-app-primary transition-colors"
                >
                  {emoji}
                </button>
                {showEmojiPicker && (
                  <div className="absolute top-full left-0 mt-2 p-2 bg-app-surface border border-app-border rounded-xl shadow-xl flex flex-wrap gap-2 w-48 z-10">
                    {EMOJIS.map(e => (
                      <button
                        key={e}
                        type="button"
                        onClick={() => { setEmoji(e); setShowEmojiPicker(false); }}
                        className="w-8 h-8 flex items-center justify-center hover:bg-app-bg rounded-lg text-xl"
                      >
                        {e}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="¿Qué necesitas hacer?"
                className="flex-1 bg-app-bg border border-app-border rounded-xl px-4 py-2 text-app-text focus:outline-none focus:border-app-primary"
                autoFocus
              />
            </div>

            {/* Priority */}
            <div>
              <label className="block text-sm font-medium text-app-muted mb-1">Prioridad</label>
              <div className="flex gap-2">
                {(['Alta', 'Media', 'Baja'] as Priority[]).map(p => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPriority(p)}
                    className={`flex-1 py-2 px-3 rounded-lg border text-sm transition-colors ${
                      priority === p 
                        ? 'bg-app-primary text-app-primary-text border-app-primary' 
                        : 'bg-app-bg text-app-text border-app-border hover:border-app-primary'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            {/* Date & Time */}
            <div className="flex gap-4">
              <div className="flex-1">
                <label className="block text-sm font-medium text-app-muted mb-1 flex items-center gap-1">
                  <Calendar className="w-4 h-4" /> Fecha
                </label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full bg-app-bg border border-app-border rounded-lg px-3 py-2 text-sm text-app-text focus:outline-none focus:border-app-primary"
                />
              </div>
              <div className="flex-1">
                <label className="block text-sm font-medium text-app-muted mb-1 flex items-center gap-1">
                  <Clock className="w-4 h-4" /> Hora
                </label>
                <input
                  type="time"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="w-full bg-app-bg border border-app-border rounded-lg px-3 py-2 text-sm text-app-text focus:outline-none focus:border-app-primary"
                />
              </div>
            </div>

            <div className="pt-4 flex justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-lg text-app-muted hover:text-app-text transition-colors"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={!title.trim()}
                className="px-6 py-2 bg-app-primary text-app-primary-text rounded-lg hover:bg-app-primary-hover disabled:opacity-50 transition-colors"
              >
                Guardar Tarea
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
