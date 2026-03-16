import React, { useState } from 'react';
import { Trophy, Star, Gift, Shield, Zap, Crown } from 'lucide-react';
import { motion } from 'motion/react';
import { UserProfile } from '../types';

interface AvatarRewardsProps {
  userProfile: UserProfile | null;
  completedTasksCount: number;
}

export function AvatarRewards({ userProfile, completedTasksCount }: AvatarRewardsProps) {
  const profession = userProfile?.profession?.toLowerCase() || 'estudiante';
  
  // Define rewards based on profession
  const getRewards = () => {
    if (profession.includes('diseño') || profession.includes('arte')) {
      return [
        { id: 1, name: 'Lápiz Digital Básico', icon: '✏️', required: 5, unlocked: completedTasksCount >= 5 },
        { id: 2, name: 'Tableta Gráfica', icon: '🎨', required: 15, unlocked: completedTasksCount >= 15 },
        { id: 3, name: 'Monitor Ultra-Wide', icon: '🖥️', required: 30, unlocked: completedTasksCount >= 30 },
        { id: 4, name: 'Mascota Creativa', icon: '🦊', required: 50, unlocked: completedTasksCount >= 50 },
      ];
    } else if (profession.includes('contaduría') || profession.includes('contaduria') || profession.includes('contable') || profession.includes('accounting')) {
      return [
        { id: 1, name: 'Calculadora Financiera', icon: '📟', required: 5, unlocked: completedTasksCount >= 5 },
        { id: 2, name: 'Libro Mayor Dorado', icon: '📒', required: 15, unlocked: completedTasksCount >= 15 },
        { id: 3, name: 'Balance General Maestro', icon: '📊', required: 30, unlocked: completedTasksCount >= 30 },
        { id: 4, name: 'Maletín Ejecutivo', icon: '💼', required: 50, unlocked: completedTasksCount >= 50 },
      ];
    } else if (profession.includes('salud') || profession.includes('medicina') || profession.includes('enfermería') || profession.includes('psicología')) {
      return [
        { id: 1, name: 'Estetoscopio de Plata', icon: '🩺', required: 5, unlocked: completedTasksCount >= 5 },
        { id: 2, name: 'Kit de Primeros Auxilios', icon: '🩹', required: 15, unlocked: completedTasksCount >= 15 },
        { id: 3, name: 'Microscopio Avanzado', icon: '🔬', required: 30, unlocked: completedTasksCount >= 30 },
        { id: 4, name: 'Bata de Especialista', icon: '🥼', required: 50, unlocked: completedTasksCount >= 50 },
      ];
    } else if (profession.includes('arquitectura') || profession.includes('ingeniería')) {
      return [
        { id: 1, name: 'Regla T y Escuadras', icon: '📐', required: 5, unlocked: completedTasksCount >= 5 },
        { id: 2, name: 'Mesa de Dibujo', icon: '🏗️', required: 15, unlocked: completedTasksCount >= 15 },
        { id: 3, name: 'Estación de Trabajo CAD', icon: '💻', required: 30, unlocked: completedTasksCount >= 30 },
        { id: 4, name: 'Casco de Ingeniero Jefe', icon: '👷', required: 50, unlocked: completedTasksCount >= 50 },
      ];
    } else if (profession.includes('programación') || profession.includes('software')) {
      return [
        { id: 1, name: 'Teclado Mecánico', icon: '⌨️', required: 5, unlocked: completedTasksCount >= 5 },
        { id: 2, name: 'Doble Monitor', icon: '🖥️', required: 15, unlocked: completedTasksCount >= 15 },
        { id: 3, name: 'Servidor Local', icon: '🖧', required: 30, unlocked: completedTasksCount >= 30 },
        { id: 4, name: 'Pato de Goma Legendario', icon: '🦆', required: 50, unlocked: completedTasksCount >= 50 },
      ];
    } else {
      return [
        { id: 1, name: 'Libreta de Notas', icon: '📓', required: 5, unlocked: completedTasksCount >= 5 },
        { id: 2, name: 'Taza de Café Infinita', icon: '☕', required: 15, unlocked: completedTasksCount >= 15 },
        { id: 3, name: 'Escritorio Ergonómico', icon: '🪑', required: 30, unlocked: completedTasksCount >= 30 },
        { id: 4, name: 'Corona de Productividad', icon: '👑', required: 50, unlocked: completedTasksCount >= 50 },
      ];
    }
  };

  const rewards = getRewards();
  const nextReward = rewards.find(r => !r.unlocked);
  const progressToNext = nextReward ? (completedTasksCount / nextReward.required) * 100 : 100;

  return (
    <div className="space-y-8 pb-24 max-w-4xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-app-border pb-4 gap-4">
        <div>
          <h2 className="text-2xl font-serif text-app-text">Avatar y Recompensas</h2>
          <span className="text-sm text-app-muted">Desbloquea objetos para tu profesión: {userProfile?.profession || 'General'}</span>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-app-surface border border-app-border rounded-lg shadow-sm">
          <Star className="w-5 h-5 text-yellow-500" />
          <span className="font-bold text-app-text">{completedTasksCount}</span>
          <span className="text-sm text-app-muted">Tareas Completadas</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Avatar Display */}
        <div className="md:col-span-1 bg-app-surface border border-app-border rounded-2xl p-6 flex flex-col items-center justify-center min-h-[300px] relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-app-primary/20 to-transparent"></div>
          
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="relative z-10 w-32 h-32 bg-app-bg rounded-full border-4 border-app-primary flex items-center justify-center shadow-xl mb-6"
          >
            <span className="text-6xl">🧑‍💻</span>
            
            {/* Render unlocked accessories around the avatar */}
            {rewards.filter(r => r.unlocked).map((reward, index) => (
              <motion.div 
                key={reward.id}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: index * 0.2 }}
                className="absolute text-3xl drop-shadow-lg"
                style={{
                  top: index === 0 ? '-10px' : index === 1 ? 'auto' : '50%',
                  bottom: index === 1 ? '-10px' : 'auto',
                  left: index === 2 ? '-20px' : 'auto',
                  right: index === 3 ? '-20px' : 'auto',
                }}
              >
                {reward.icon}
              </motion.div>
            ))}
          </motion.div>
          
          <h3 className="text-xl font-bold text-app-text text-center">{userProfile?.role || 'Usuario'}</h3>
          <p className="text-sm text-app-muted text-center capitalize">{profession}</p>
          
          {nextReward && (
            <div className="w-full mt-6">
              <div className="flex justify-between text-xs mb-1">
                <span className="text-app-muted">Próxima recompensa: {nextReward.name}</span>
                <span className="font-medium text-app-primary">{completedTasksCount} / {nextReward.required}</span>
              </div>
              <div className="h-2 w-full bg-app-bg rounded-full overflow-hidden border border-app-border">
                <div 
                  className="h-full bg-app-primary transition-all duration-1000 ease-out"
                  style={{ width: `${Math.min(progressToNext, 100)}%` }}
                ></div>
              </div>
            </div>
          )}
        </div>

        {/* Rewards List */}
        <div className="md:col-span-2 space-y-4">
          <h3 className="text-lg font-medium text-app-text flex items-center gap-2 mb-4">
            <Trophy className="w-5 h-5 text-app-primary" /> Inventario Desbloqueable
          </h3>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {rewards.map((reward) => (
              <div 
                key={reward.id} 
                className={`p-4 rounded-xl border flex items-center gap-4 transition-all ${
                  reward.unlocked 
                    ? 'bg-app-primary-light border-app-primary shadow-sm' 
                    : 'bg-app-surface border-app-border opacity-60 grayscale'
                }`}
              >
                <div className={`w-12 h-12 rounded-full flex items-center justify-center text-2xl ${
                  reward.unlocked ? 'bg-white shadow-sm' : 'bg-app-bg'
                }`}>
                  {reward.icon}
                </div>
                <div className="flex-1">
                  <h4 className={`font-medium ${reward.unlocked ? 'text-app-primary-text' : 'text-app-text'}`}>
                    {reward.name}
                  </h4>
                  <p className="text-xs text-app-muted flex items-center gap-1 mt-1">
                    {reward.unlocked ? (
                      <><Shield className="w-3 h-3 text-app-primary" /> Desbloqueado</>
                    ) : (
                      <><Zap className="w-3 h-3" /> Requiere {reward.required} tareas</>
                    )}
                  </p>
                </div>
              </div>
            ))}
          </div>
          
          <div className="mt-8 p-4 bg-app-surface border border-app-border rounded-xl flex items-start gap-3">
            <Gift className="w-5 h-5 text-app-primary shrink-0 mt-0.5" />
            <p className="text-sm text-app-muted">
              Completa tareas y avanza en tus proyectos para desbloquear nuevos accesorios para tu avatar. 
              ¡Conviértete en un maestro de tu profesión!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
