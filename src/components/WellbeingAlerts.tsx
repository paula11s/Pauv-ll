import React from 'react';
import { WellbeingAlert } from '../types';
import { Coffee, Moon, Activity, Droplets, Utensils, X } from 'lucide-react';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

interface WellbeingAlertsProps {
  alerts: WellbeingAlert[];
  onAcknowledge: (alertId: string) => void;
}

const alertIcons = {
  comida: Utensils,
  sueño: Moon,
  pausa: Coffee,
  ejercicio: Activity,
  hidratación: Droplets,
};

const alertColors = {
  comida: 'bg-orange-500/10 text-orange-400 border-orange-500/20',
  sueño: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
  pausa: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
  ejercicio: 'bg-green-500/10 text-green-400 border-green-500/20',
  hidratación: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20',
};

export function WellbeingAlerts({ alerts, onAcknowledge }: WellbeingAlertsProps) {
  const activeAlerts = alerts.filter(a => !a.acknowledged);

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-3 max-w-sm w-full">
      <AnimatePresence>
        {activeAlerts.map(alert => {
          const Icon = alertIcons[alert.type] || Activity;
          const colorClass = alertColors[alert.type] || 'bg-gray-500/10 text-gray-400 border-gray-500/20';

          return (
            <motion.div
              key={alert.id}
              initial={{ opacity: 0, x: 50, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9, x: 20 }}
              className={cn(
                "flex items-start gap-4 p-4 rounded-2xl border backdrop-blur-md shadow-2xl",
                colorClass
              )}
            >
              <div className="p-2 rounded-full bg-white/10">
                <Icon className="w-5 h-5" />
              </div>
              
              <div className="flex-1 min-w-0 pt-0.5">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="font-semibold capitalize text-sm">{alert.type}</h4>
                  <span className="text-xs font-mono opacity-70">{alert.time}</span>
                </div>
                <p className="text-sm mt-1 opacity-90 leading-relaxed">
                  {alert.message}
                </p>
              </div>

              <button 
                onClick={() => onAcknowledge(alert.id)}
                className="p-1 hover:bg-white/10 rounded-full transition-colors"
                aria-label="Cerrar alerta"
              >
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
