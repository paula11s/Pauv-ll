import React, { useState } from 'react';
import { Mail, ArrowRight, User } from 'lucide-react';
import { motion } from 'motion/react';

interface LoginProps {
  onLogin: (email: string | null) => void;
}

export function Login({ onLogin }: LoginProps) {
  const [email, setEmail] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim()) {
      onLogin(email.trim());
    }
  };

  return (
    <div className="min-h-screen bg-app-bg flex flex-col items-center justify-center p-6 transition-colors duration-300">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-md w-full bg-app-surface border border-app-border rounded-3xl p-8 shadow-2xl transition-colors duration-300"
      >
        <div className="text-center mb-8">
          <h2 className="text-3xl font-serif text-app-text mb-2">Acceso</h2>
          <p className="text-app-muted text-sm">Ingresa con tu correo o continúa como invitado para empezar a organizarte.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 mb-8">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-app-muted mb-2">
              Correo Electrónico
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Mail className="h-5 w-5 text-app-muted" />
              </div>
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="block w-full pl-11 pr-4 py-3 bg-app-bg border border-app-border rounded-xl text-app-text placeholder:text-app-muted focus:ring-2 focus:ring-app-primary focus:border-transparent transition-all"
                placeholder="tu@email.com"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={!email.trim()}
            className="w-full flex items-center justify-center gap-2 bg-app-primary hover:bg-app-primary-hover disabled:opacity-50 disabled:hover:bg-app-primary text-app-primary-text py-3 rounded-xl font-medium transition-all"
          >
            Ingresar con Email
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="relative mb-8">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-app-border"></div>
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-4 bg-app-surface text-app-muted">o</span>
          </div>
        </div>

        <button
          onClick={() => onLogin(null)}
          className="w-full flex items-center justify-center gap-2 bg-app-bg hover:bg-app-border border border-app-border text-app-text py-3 rounded-xl font-medium transition-all"
        >
          <User className="w-4 h-4" />
          Continuar sin Email
        </button>
      </motion.div>
    </div>
  );
}
