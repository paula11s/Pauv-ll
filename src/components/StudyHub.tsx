import React, { useState, useEffect } from 'react';
import { BookOpen, Upload, Calendar, FileText, BrainCircuit, Plus, Trash2 } from 'lucide-react';
import { motion } from 'motion/react';
import { v4 as uuidv4 } from 'uuid';
import { UserProfile } from '../types';

interface Subject {
  id: string;
  name: string;
  day: string;
  time: string;
  notes: string[];
}

interface StudyHubProps {
  userProfile: UserProfile | null;
}

export function StudyHub({ userProfile }: StudyHubProps) {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  
  useEffect(() => {
    // Set initial subjects based on user profession/career
    const profession = userProfile?.profession?.toLowerCase() || '';
    
    if (profession.includes('contaduría') || profession.includes('contaduria') || profession.includes('contable') || profession.includes('accounting')) {
      setSubjects([
        { id: '1', name: 'Contabilidad Financiera II', day: 'Lunes', time: '07:00 - 09:00', notes: ['Normas Internacionales.pdf'] },
        { id: '2', name: 'Auditoría Integral', day: 'Miércoles', time: '18:00 - 20:00', notes: [] },
        { id: '3', name: 'Derecho Tributario', day: 'Viernes', time: '09:00 - 11:00', notes: ['Estatuto Tributario.pdf'] }
      ]);
    } else {
      // Default fallback if no specific profession is detected
      setSubjects([
        { id: '1', name: 'Metodología de la Investigación', day: 'Lunes', time: '09:00 - 11:00', notes: ['Guía de estudio.pdf'] },
        { id: '2', name: 'Ética Profesional', day: 'Miércoles', time: '14:00 - 16:00', notes: [] }
      ]);
    }
  }, [userProfile]);

  const [isAddingSubject, setIsAddingSubject] = useState(false);
  const [newSubject, setNewSubject] = useState({ name: '', day: 'Lunes', time: '' });

  const days = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];

  const handleAddSubject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubject.name) return;
    setSubjects([...subjects, { id: uuidv4(), ...newSubject, notes: [] }]);
    setNewSubject({ name: '', day: 'Lunes', time: '' });
    setIsAddingSubject(false);
  };

  const handleDeleteSubject = (id: string) => {
    setSubjects(subjects.filter(s => s.id !== id));
  };

  const handleFileUpload = (subjectId: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSubjects(subjects.map(s => 
        s.id === subjectId ? { ...s, notes: [...s.notes, file.name] } : s
      ));
    }
  };

  return (
    <div className="space-y-8 pb-24">
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-app-border pb-4 gap-4">
        <div>
          <h2 className="text-2xl font-serif text-app-text">Centro de Estudio</h2>
          <span className="text-sm text-app-muted">Organiza tu horario y material de clases</span>
        </div>
        <button 
          onClick={() => setIsAddingSubject(!isAddingSubject)}
          className="flex items-center gap-2 px-4 py-2 bg-app-primary text-app-primary-text rounded-lg hover:bg-app-primary-hover transition-colors shadow-sm"
        >
          <Plus className="w-5 h-5" />
          <span className="font-medium">Nueva Clase</span>
        </button>
      </div>

      {isAddingSubject && (
        <motion.form 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          onSubmit={handleAddSubject}
          className="bg-app-surface border border-app-border p-4 rounded-xl space-y-4"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <input 
              type="text" 
              placeholder="Nombre de la materia" 
              value={newSubject.name}
              onChange={e => setNewSubject({...newSubject, name: e.target.value})}
              className="w-full bg-app-bg border border-app-border rounded-lg px-4 py-2 text-app-text focus:outline-none focus:border-app-primary"
              required
            />
            <select 
              value={newSubject.day}
              onChange={e => setNewSubject({...newSubject, day: e.target.value})}
              className="w-full bg-app-bg border border-app-border rounded-lg px-4 py-2 text-app-text focus:outline-none focus:border-app-primary"
            >
              {days.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
            <input 
              type="text" 
              placeholder="Horario (Ej. 10:00 - 12:00)" 
              value={newSubject.time}
              onChange={e => setNewSubject({...newSubject, time: e.target.value})}
              className="w-full bg-app-bg border border-app-border rounded-lg px-4 py-2 text-app-text focus:outline-none focus:border-app-primary"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setIsAddingSubject(false)} className="px-4 py-2 text-app-muted hover:text-app-text">Cancelar</button>
            <button type="submit" className="px-4 py-2 bg-app-primary text-app-primary-text rounded-lg">Guardar</button>
          </div>
        </motion.form>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Schedule */}
        <div className="lg:col-span-2 space-y-6">
          <h3 className="text-lg font-medium text-app-text flex items-center gap-2">
            <Calendar className="w-5 h-5 text-app-primary" /> Horario de Clases
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {days.map(day => {
              const daySubjects = subjects.filter(s => s.day === day);
              if (daySubjects.length === 0) return null;
              return (
                <div key={day} className="bg-app-surface border border-app-border rounded-xl p-4">
                  <h4 className="font-medium text-app-primary mb-3">{day}</h4>
                  <div className="space-y-3">
                    {daySubjects.map(subject => (
                      <div key={subject.id} className="flex items-start justify-between group">
                        <div>
                          <p className="font-medium text-app-text">{subject.name}</p>
                          <p className="text-xs text-app-muted">{subject.time}</p>
                        </div>
                        <button onClick={() => handleDeleteSubject(subject.id)} className="text-app-muted hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Materials & AI */}
        <div className="space-y-6">
          <h3 className="text-lg font-medium text-app-text flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-app-primary" /> Materiales
          </h3>
          
          <div className="space-y-4">
            {subjects.map(subject => (
              <div key={subject.id} className="bg-app-surface border border-app-border rounded-xl p-4">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-medium text-app-text">{subject.name}</h4>
                  <label className="cursor-pointer text-app-primary hover:text-app-primary-hover p-1">
                    <Upload className="w-4 h-4" />
                    <input type="file" className="hidden" onChange={(e) => handleFileUpload(subject.id, e)} />
                  </label>
                </div>
                
                {subject.notes.length > 0 ? (
                  <ul className="space-y-2 mb-4">
                    {subject.notes.map((note, idx) => (
                      <li key={idx} className="flex items-center gap-2 text-sm text-app-muted">
                        <FileText className="w-4 h-4" /> <span className="truncate">{note}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-app-muted mb-4 italic">No hay archivos subidos.</p>
                )}

                <button className="w-full py-2 bg-app-primary-light text-app-primary border border-app-primary/20 rounded-lg text-sm font-medium flex items-center justify-center gap-2 hover:bg-app-primary hover:text-app-primary-text transition-colors">
                  <BrainCircuit className="w-4 h-4" /> Generar Quiz de Estudio
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
