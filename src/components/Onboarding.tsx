import React from 'react';
import { LayoutDashboard, Calendar, Activity, Sparkles, ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';

interface OnboardingProps {
  onNext: () => void;
}

export function Onboarding({ onNext }: OnboardingProps) {
  const features = [
    {
      icon: <LayoutDashboard className="w-6 h-6 text-app-primary" />,
      title: "Tablero de Tareas",
      description: "Organiza tus proyectos en pasos manejables y visualiza tu progreso."
    },
    {
      icon: <Calendar className="w-6 h-6 text-app-primary" />,
      title: "Rutinas Diarias",
      description: "Establece y mantén hábitos saludables con un calendario integrado."
    },
    {
      icon: <Activity className="w-6 h-6 text-app-primary" />,
      title: "Bienestar Integral",
      description: "Recibe alertas amigables para comer, dormir, hidratarte y ejercitarte."
    },
    {
      icon: <Sparkles className="w-6 h-6 text-app-primary" />,
      title: "Pauvéll Assistant",
      description: "Tu asistente de IA personal que te motiva y organiza tus tareas automáticamente."
    }
  ];

  return (
    <div className="min-h-screen bg-app-bg flex flex-col items-center justify-center p-6 transition-colors duration-300">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-2xl w-full bg-app-surface border border-app-border rounded-3xl p-8 md:p-12 shadow-2xl transition-colors duration-300"
      >
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-serif text-app-text mb-4">Bienvenido a Pauvéll</h1>
          <p className="text-app-muted text-lg">Tu espacio personal para organizar tu vida y potenciar tu bienestar.</p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 mb-12">
          {features.map((feature, idx) => (
            <motion.div 
              key={idx}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="flex gap-4"
            >
              <div className="p-3 bg-app-primary-light rounded-2xl h-fit">
                {feature.icon}
              </div>
              <div>
                <h3 className="text-app-text font-medium mb-1">{feature.title}</h3>
                <p className="text-sm text-app-muted leading-relaxed">{feature.description}</p>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="flex justify-center">
          <button 
            onClick={onNext}
            className="flex items-center gap-2 bg-app-primary hover:bg-app-primary-hover text-app-primary-text px-8 py-4 rounded-full font-medium transition-all hover:scale-105 active:scale-95"
          >
            Comenzar
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </motion.div>
    </div>
  );
}
