import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage, AIResponse, ChatSession } from '../types';
import { Send, Sparkles, Loader2, User, MessageSquare, Heart, Archive, Plus, ChevronLeft, ChevronRight, Trash2 } from 'lucide-react';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

interface AIAssistantProps {
  sessions: ChatSession[];
  currentSessionId: string;
  onSendMessage: (message: string) => void;
  onNewSession: (type: 'general' | 'wellbeing') => void;
  onSelectSession: (id: string) => void;
  onArchiveSession: (id: string) => void;
  onDeleteSession: (id: string) => void;
  isTyping: boolean;
}

export function AIAssistant({ sessions, currentSessionId, onSendMessage, onNewSession, onSelectSession, onArchiveSession, onDeleteSession, isTyping }: AIAssistantProps) {
  const [input, setInput] = useState('');
  const [showSidebar, setShowSidebar] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const currentSession = sessions.find(s => s.id === currentSessionId);
  const messages = currentSession?.messages || [];

  const activeSessions = sessions.filter(s => !s.archived);
  const archivedSessions = sessions.filter(s => s.archived);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isTyping) return;
    
    onSendMessage(input.trim());
    setInput('');
  };

  return (
    <div className="flex h-full bg-app-surface rounded-2xl border border-app-border overflow-hidden shadow-2xl relative">
      
      {/* Sidebar for Chat Sessions */}
      <AnimatePresence>
        {showSidebar && (
          <motion.div
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 256, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            className="border-r border-app-border bg-app-bg/50 flex flex-col overflow-hidden whitespace-nowrap"
          >
            <div className="p-4 border-b border-app-border flex flex-col gap-2">
              <button 
                onClick={() => onNewSession('general')}
                className="flex items-center gap-2 w-full p-2 bg-app-primary text-app-primary-text rounded-lg hover:bg-app-primary-hover transition-colors text-sm"
              >
                <Plus className="w-4 h-4" /> Nueva Productividad
              </button>
              <button 
                onClick={() => onNewSession('wellbeing')}
                className="flex items-center gap-2 w-full p-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm"
              >
                <Heart className="w-4 h-4" /> Nuevo Bienestar
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-2 space-y-4">
              <div>
                <h3 className="text-xs font-semibold text-app-muted uppercase tracking-wider px-2 mb-2">Activos</h3>
                {activeSessions.map(s => (
                  <div key={s.id} className="flex items-center group">
                    <button
                      onClick={() => onSelectSession(s.id)}
                      className={cn(
                        "flex-1 flex items-center gap-2 p-2 rounded-lg text-sm transition-colors text-left truncate",
                        currentSessionId === s.id ? "bg-app-primary/10 text-app-primary" : "text-app-text hover:bg-app-surface"
                      )}
                    >
                      {s.type === 'general' ? <MessageSquare className="w-4 h-4 shrink-0" /> : <Heart className="w-4 h-4 shrink-0" />}
                      <span className="truncate">{s.title}</span>
                    </button>
                    <button 
                      onClick={() => onArchiveSession(s.id)}
                      className="p-2 text-app-muted hover:text-app-primary opacity-0 group-hover:opacity-100 transition-opacity"
                      title="Archivar"
                    >
                      <Archive className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>

              {archivedSessions.length > 0 && (
                <div>
                  <h3 className="text-xs font-semibold text-app-muted uppercase tracking-wider px-2 mb-2">Archivados</h3>
                  {archivedSessions.map(s => (
                    <div key={s.id} className="flex items-center group">
                      <button
                        onClick={() => onSelectSession(s.id)}
                        className={cn(
                          "flex-1 flex items-center gap-2 p-2 rounded-lg text-sm transition-colors text-left truncate opacity-60",
                          currentSessionId === s.id ? "bg-app-primary/10 text-app-primary" : "text-app-text hover:bg-app-surface"
                        )}
                      >
                        <Archive className="w-4 h-4 shrink-0" />
                        <span className="truncate">{s.title}</span>
                      </button>
                      <button 
                        onClick={() => onDeleteSession(s.id)}
                        className="p-2 text-app-muted hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                        title="Eliminar"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <div className="flex items-center gap-3 p-4 border-b border-app-border bg-app-bg/50">
          <button 
            onClick={() => setShowSidebar(!showSidebar)}
            className="p-2 hover:bg-app-surface rounded-lg text-app-muted transition-colors"
          >
            {showSidebar ? <ChevronLeft className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
          </button>
          <div className={cn("p-2 rounded-full", currentSession?.type === 'wellbeing' ? "bg-green-500/20 text-green-500" : "bg-app-primary-light text-app-primary")}>
            {currentSession?.type === 'wellbeing' ? <Heart className="w-5 h-5" /> : <Sparkles className="w-5 h-5" />}
          </div>
          <div>
            <h2 className="font-serif text-lg text-app-text">
              {currentSession?.type === 'wellbeing' ? 'Pauvéll Bienestar' : 'Pauvéll Assistant'}
            </h2>
            <p className="text-xs text-app-muted">
              {currentSession?.type === 'wellbeing' ? 'Tu espacio seguro para hablar' : 'Tu asistente de productividad'}
            </p>
          </div>
        </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        <AnimatePresence initial={false}>
          {messages.length === 0 && (
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              className="text-center text-app-muted italic font-serif mt-10"
            >
              ¡Hola! Soy Pauvéll. {currentSession?.type === 'wellbeing' ? '¿Cómo te sientes hoy?' : '¿Qué quieres lograr hoy?'}
            </motion.div>
          )}
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={cn(
                "flex gap-3 max-w-[85%]",
                msg.role === 'user' ? "ml-auto flex-row-reverse" : "mr-auto"
              )}
            >
              <div className={cn(
                "w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0",
                msg.role === 'user' ? "bg-app-border text-app-text" : "bg-app-primary text-app-primary-text"
              )}>
                {msg.role === 'user' ? <User className="w-4 h-4" /> : <Sparkles className="w-4 h-4" />}
              </div>
              
              <div className={cn(
                "p-3 rounded-2xl text-sm leading-relaxed",
                msg.role === 'user' 
                  ? "bg-app-surface text-app-text rounded-tr-none border border-app-border" 
                  : "bg-app-primary-light text-app-text border border-app-primary/20 rounded-tl-none"
              )}>
                {msg.role === 'user' ? (
                  msg.content
                ) : (
                  <div className="space-y-2">
                    <p>{msg.parsedResponse?.interaccion.mensaje_ia || msg.content}</p>
                    {msg.parsedResponse?.interaccion.frase_motivacional && (
                      <p className="text-xs italic text-app-primary pt-2 border-t border-app-primary/10">
                        "{msg.parsedResponse.interaccion.frase_motivacional}"
                      </p>
                    )}
                    {msg.parsedResponse?.interaccion.fuentes && msg.parsedResponse.interaccion.fuentes.length > 0 && (
                      <div className="pt-2 border-t border-app-primary/10">
                        <p className="text-xs font-medium text-app-muted mb-1">Fuentes:</p>
                        <ul className="list-disc list-inside text-xs text-app-muted space-y-0.5">
                          {msg.parsedResponse.interaccion.fuentes.map((fuente, i) => (
                            <li key={i}>{fuente}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          ))}
          {isTyping && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex gap-3 max-w-[85%] mr-auto"
            >
              <div className="w-8 h-8 rounded-full bg-app-primary text-app-primary-text flex items-center justify-center flex-shrink-0">
                <Sparkles className="w-4 h-4" />
              </div>
              <div className="p-4 rounded-2xl bg-app-primary-light border border-app-primary/20 rounded-tl-none flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-app-primary" />
                <span className="text-xs text-app-muted">Pauvéll está pensando...</span>
              </div>
            </motion.div>
          )}
          <div ref={messagesEndRef} />
        </AnimatePresence>
      </div>

      <div className="p-4 border-t border-app-border bg-app-bg/50">
        <form onSubmit={handleSubmit} className="relative flex items-center">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={currentSession?.type === 'wellbeing' ? "Cuéntame cómo te sientes..." : "Escribe tus tareas o pide ayuda..."}
            className="w-full bg-app-surface border border-app-border rounded-full py-3 pl-4 pr-12 text-sm text-app-text placeholder:text-app-muted focus:outline-none focus:border-app-primary focus:ring-1 focus:ring-app-primary transition-all"
            disabled={isTyping || currentSession?.archived}
          />
          <button
            type="submit"
            disabled={!input.trim() || isTyping || currentSession?.archived}
            className="absolute right-2 p-2 rounded-full text-app-primary hover:bg-app-primary-light disabled:opacity-50 disabled:hover:bg-transparent transition-colors"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
      </div>
    </div>
  );
}
