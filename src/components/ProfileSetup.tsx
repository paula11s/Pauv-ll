import React, { useState } from 'react';
import { ArrowRight, UserCircle, Mail } from 'lucide-react';
import { motion } from 'motion/react';
import { UserProfile } from '../types';

interface ProfileSetupProps {
  onComplete: (profile: UserProfile) => void;
  hasEmail: boolean;
}

export function ProfileSetup({ onComplete, hasEmail }: ProfileSetupProps) {
  const [role, setRole] = useState('Estudiante');
  const [profession, setProfession] = useState('');
  const [semester, setSemester] = useState('');
  const [goals, setGoals] = useState<string[]>([]);
  const [wantsEmailTips, setWantsEmailTips] = useState(false);

  const roles = ['Estudiante', 'Profesional', 'En el hogar', 'Emprendedor', 'Otro'];
  const availableGoals = [
    'Organizar mis tareas diarias',
    'Recordatorios de salud y bienestar',
    'Mejorar mis rutinas',
    'Reducir el estrés',
    'Gestionar proyectos a largo plazo'
  ];

  const toggleGoal = (goal: string) => {
    setGoals(prev => 
      prev.includes(goal) ? prev.filter(g => g !== goal) : [...prev, goal]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onComplete({ role, profession: profession.trim(), semester: semester.trim(), goals, wantsEmailTips });
  };

  return (
    <div className="min-h-screen bg-app-bg flex flex-col items-center justify-center p-6 transition-colors duration-300">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-xl w-full bg-app-surface border border-app-border rounded-3xl p-8 shadow-2xl transition-colors duration-300 max-h-[90vh] overflow-y-auto"
      >
        <div className="text-center mb-8">
          <div className="inline-block p-3 bg-app-primary-light rounded-full text-app-primary mb-4">
            <UserCircle className="w-8 h-8" />
          </div>
          <h2 className="text-3xl font-serif text-app-text mb-2">Conozcámonos mejor</h2>
          <p className="text-app-muted text-sm">Para que Pauvéll pueda adaptarse a tus necesidades, cuéntanos un poco sobre ti.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          <div>
            <label className="block text-sm font-medium text-app-text mb-3">
              ¿A qué te dedicas principalmente?
            </label>
            <div className="flex flex-wrap gap-3 mb-4">
              {roles.map(r => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRole(r)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-colors border ${
                    role === r 
                      ? 'bg-app-primary text-app-primary-text border-app-primary' 
                      : 'bg-app-bg text-app-muted border-app-border hover:border-app-primary'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
            
            {(role === 'Estudiante' || role === 'Profesional' || role === 'Emprendedor') && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="mt-4"
              >
                <label className="block text-sm font-medium text-app-muted mb-2">
                  ¿Cuál es tu carrera, profesión o área de enfoque? (Ej. Diseño Gráfico, Ingeniería, Marketing)
                </label>
                <input
                  type="text"
                  value={profession}
                  onChange={(e) => setProfession(e.target.value)}
                  placeholder="Escribe tu área..."
                  className="w-full bg-app-bg border border-app-border rounded-xl px-4 py-3 text-app-text focus:outline-none focus:border-app-primary transition-colors"
                />
              </motion.div>
            )}

            {role === 'Estudiante' && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="mt-4"
              >
                <label className="block text-sm font-medium text-app-muted mb-2">
                  ¿En qué semestre vas?
                </label>
                <input
                  type="text"
                  value={semester}
                  onChange={(e) => setSemester(e.target.value)}
                  placeholder="Ej. 5to semestre, 3er año..."
                  className="w-full bg-app-bg border border-app-border rounded-xl px-4 py-3 text-app-text focus:outline-none focus:border-app-primary transition-colors"
                />
              </motion.div>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-app-text mb-3">
              ¿Cuáles son tus objetivos con Pauvéll? (Selecciona varios)
            </label>
            <div className="space-y-2">
              {availableGoals.map(goal => (
                <label key={goal} className="flex items-center gap-3 p-3 rounded-xl border border-app-border hover:bg-app-bg cursor-pointer transition-colors">
                  <input 
                    type="checkbox" 
                    checked={goals.includes(goal)}
                    onChange={() => toggleGoal(goal)}
                    className="w-5 h-5 rounded border-app-border text-app-primary focus:ring-app-primary bg-app-surface"
                  />
                  <span className="text-app-text text-sm">{goal}</span>
                </label>
              ))}
            </div>
          </div>

          {hasEmail && (
            <div className="p-4 bg-app-primary-light rounded-xl border border-app-primary/20">
              <label className="flex items-start gap-3 cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={wantsEmailTips}
                  onChange={(e) => setWantsEmailTips(e.target.checked)}
                  className="w-5 h-5 mt-0.5 rounded border-app-border text-app-primary focus:ring-app-primary bg-app-surface"
                />
                <div>
                  <span className="text-app-text text-sm font-medium flex items-center gap-2">
                    <Mail className="w-4 h-4" />
                    Recibir consejos personalizados
                  </span>
                  <p className="text-app-muted text-xs mt-1">
                    Permítenos enviarte tips, recursos y motivación sobre tu área de trabajo o estudio a tu correo electrónico.
                  </p>
                </div>
              </label>
            </div>
          )}

          <button
            type="submit"
            className="w-full flex items-center justify-center gap-2 bg-app-primary hover:bg-app-primary-hover text-app-primary-text py-4 rounded-xl font-medium transition-all"
          >
            Comenzar mi experiencia
            <ArrowRight className="w-5 h-5" />
          </button>
        </form>
      </motion.div>
    </div>
  );
}
