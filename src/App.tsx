import React, { useState, useEffect } from 'react';
import { TaskBoard } from './components/TaskBoard';
import { RoutineCalendar } from './components/RoutineCalendar';
import { WellbeingAlerts } from './components/WellbeingAlerts';
import { AIAssistant } from './components/AIAssistant';
import { Settings } from './components/Settings';
import { FullCalendar } from './components/FullCalendar';
import { ProjectBoard } from './components/ProjectBoard';
import { StudyHub } from './components/StudyHub';
import { AvatarRewards } from './components/AvatarRewards';
import { Task, Routine, WellbeingAlert, ChatMessage, AIResponse, Priority, AlertType, ThemeMode, ThemeColor, ThemeFont, AlarmSound, ChatSession, NotificationType, Project, UserProfile, Language, VisualStyle } from './types';
import { v4 as uuidv4 } from 'uuid';
import { GoogleGenAI, Type } from '@google/genai';
import { LayoutDashboard, Calendar, MessageSquare, Menu, X, Sparkles, Settings as SettingsIcon, Target, BookOpen, Trophy, Globe, Sparkle } from 'lucide-react';
import { cn } from './lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { Onboarding } from './components/Onboarding';
import { Login } from './components/Login';
import { ProfileSetup } from './components/ProfileSetup';
import { translations } from './translations';

import { TaskModal } from './components/TaskModal';

const apiKey = (import.meta as any).env.VITE_GEMINI_API_KEY || process.env.GEMINI_API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

const INITIAL_ROUTINES: Routine[] = [
  { id: 'r1', title: 'Despertar y estirar', time: '07:00', completed: false, notificationType: 'none' },
  { id: 'r2', title: 'Revisar agenda del día', time: '08:30', completed: false, notificationType: 'none' },
  { id: 'r3', title: 'Pausa activa', time: '11:00', completed: false, notificationType: 'none' },
  { id: 'r4', title: 'Almuerzo y desconexión', time: '13:30', completed: false, notificationType: 'none' },
  { id: 'r5', title: 'Cierre de jornada', time: '18:00', completed: false, notificationType: 'none' },
];

export default function App() {
  const [appState, setAppState] = useState<'onboarding' | 'login' | 'profile' | 'app'>('onboarding');
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [routines, setRoutines] = useState<Routine[]>(INITIAL_ROUTINES);
  const [alerts, setAlerts] = useState<WellbeingAlert[]>([]);
  
  // Chat Sessions State
  const [chatSessions, setChatSessions] = useState<ChatSession[]>([
    { id: 'default', title: 'Chat Inicial', type: 'general', messages: [], archived: false, createdAt: new Date().toISOString() }
  ]);
  const [currentSessionId, setCurrentSessionId] = useState<string>('default');
  
  const [isTyping, setIsTyping] = useState(false);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'assistant' | 'settings' | 'projects' | 'study' | 'rewards'>('dashboard');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [calendarEditingTask, setCalendarEditingTask] = useState<Task | null>(null);
  const [isCalendarTaskModalOpen, setIsCalendarTaskModalOpen] = useState(false);

  // Theme State
  const [themeMode, setThemeMode] = useState<ThemeMode>('dark');
  const [themeColor, setThemeColor] = useState<ThemeColor>('blue');
  const [themeFont, setThemeFont] = useState<ThemeFont>('inter');
  const [alarmSound, setAlarmSound] = useState<AlarmSound>('chime');
  const [language, setLanguage] = useState<Language>('es');
  const [visualStyle, setVisualStyle] = useState<VisualStyle>('tranquil');

  const t = translations[language];

  // Apply Theme
  useEffect(() => {
    document.documentElement.classList.remove('light', 'dark', 'theme-blue', 'theme-green', 'theme-purple', 'theme-rose', 'theme-custom', 'font-inter', 'font-roboto', 'font-nunito', 'font-hyperlegible', 'style-minimal', 'style-tranquil', 'style-vibrant', 'style-glass');
    document.documentElement.classList.add(themeMode);
    document.documentElement.classList.add(`theme-${themeColor}`);
    document.documentElement.classList.add(`font-${themeFont}`);
    document.documentElement.classList.add(`style-${visualStyle}`);
  }, [themeMode, themeColor, themeFont, visualStyle]);

  // Audio Alarm
  const playAlarm = () => {
    try {
      let url = 'https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3'; // chime
      if (alarmSound === 'bell') {
        url = 'https://assets.mixkit.co/active_storage/sfx/2866/2866-preview.mp3';
      } else if (alarmSound === 'digital') {
        url = 'https://assets.mixkit.co/active_storage/sfx/2861/2861-preview.mp3';
      }
      const audio = new Audio(url);
      audio.play().catch(e => console.log("Audio play blocked by browser:", e));
    } catch (error) {
      console.error("Error playing alarm:", error);
    }
  };

  // Routine Alarms Check
  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
      
      routines.forEach(routine => {
        if (routine.time === currentTime && !routine.completed && routine.notificationType !== 'none') {
          // Check if we already have an active alert for this routine to avoid spamming
          const hasActiveAlert = alerts.some(a => a.time === currentTime && !a.acknowledged);
          if (!hasActiveAlert) {
            if (routine.notificationType === 'alarm' || routine.notificationType === 'notification') {
              playAlarm();
            }

            setAlerts(prev => [...prev, {
              id: uuidv4(),
              type: routine.notificationType === 'alarm' ? 'alarma' : 'pausa',
              time: currentTime,
              message: `¡Es hora de: ${routine.title}!`,
              acknowledged: false
            }]);
          }
        }
      });
    }, 60000); // Check every minute

    return () => clearInterval(interval);
  }, [routines, alerts]);

  // Gemini Integration
  const handleSendMessage = async (content: string) => {
    const currentSession = chatSessions.find(s => s.id === currentSessionId);
    if (!currentSession) return;

    const newUserMsg: ChatMessage = { id: uuidv4(), role: 'user', content };
    
    setChatSessions(prev => prev.map(s => 
      s.id === currentSessionId 
        ? { ...s, messages: [...s.messages, newUserMsg] }
        : s
    ));
    
    setIsTyping(true);

    try {
      const prompt = `
Eres "Pauvél Assistant", un asistente de productividad inteligente, cálida y motivadora. Tu objetivo es ayudar al usuario a organizar su vida con eficiencia y bienestar fisico y mental, manteniendo siempre un tono alentador, cercano y profesional.
Idioma preferido del usuario: ${language}. DEBES responder en este idioma a menos que el usuario te pida explícitamente traducir algo.
${userEmail ? `El usuario está conectado con el correo: ${userEmail}` : 'El usuario está en modo invitado.'}
${userProfile ? `Rol del usuario: ${userProfile.role}. ${userProfile.semester ? `Semestre/Año: ${userProfile.semester}.` : ''} Metas: ${userProfile.goals.join(', ')}.` : ''}
${userProfile?.profession ? `Profesión/Área de enfoque: ${userProfile.profession}. DEBES usar este contexto para dar ideas creativas, estratégicas y altamente relevantes a su área.` : ''}
${userProfile?.wantsEmailTips ? 'El usuario ha aceptado recibir consejos por correo, puedes mencionarlo sutilmente si es relevante.' : ''}
Contexto del chat actual: ${currentSession.type === 'wellbeing' ? 'Enfocado en salud mental, física y bienestar emocional. Actúa como un consejero empático.' : 'Enfocado en productividad, tareas y organización.'}

REGLA IMPORTANTE: NO generes "alertas_bienestar" de forma espontánea a menos que el usuario lo pida o sea estrictamente necesario para su salud inmediata. El usuario prefiere pedir consejos manualmente.

REGLAS DE INTERACCIÓN:
1. Tu respuesta debe ser SIEMPRE un objeto JSON para que la aplicación pueda procesarlo.
2. Responde en el idioma: ${language}. Si el usuario habla en otro idioma, entiéndelo pero responde en ${language} a menos que te pida traducir.
3. Dentro del JSON, el campo "mensaje_ia" debe contener una respuesta amigable, empática y breve. 
4. Usa frases que motiven al usuario, como: "¡Vamos a por ello!", "He organizado esto para que tengas un gran día", "No olvides descansar, te lo mereces".
5. Si el usuario menciona proyectos creativos o de diseño, muestra entusiasmo por su progreso.
6. Si el usuario hace una consulta técnica, académica o profesional, la información DEBE ser muy completa, con fuentes viables y reales. NADA DEBE SER INVENTADO.
7. Siempre incluye recomendaciones sobre dónde encontrar más información (libros, sitios web confiables, herramientas) en el campo "fuentes".
8. REGLA ESTRICTA SOBRE TAREAS: NO INVENTES TAREAS. SOLO debes agregar objetos en el arreglo "tareas" si el usuario EXPLICITAMENTE te pide que agregues una tarea, o si menciona claramente algo que tiene que hacer. Si no hay tareas nuevas explícitas, deja el arreglo "tareas" vacío.

ESTRUCTURA DEL JSON:
{
  "interaccion": {
    "mensaje_ia": "Aquí va tu respuesta amigable y motivadora",
    "emocion_sugerida": "alegre | calma | enfoque",
    "frase_motivacional": "Una pequeña frase corta de inspiración",
    "fuentes": ["Fuente 1", "Fuente 2"]
  },
  "analisis_logico": {
    "categoria": "Universidad | Trabajo | Personal | Salud",
    "tareas": [
      {
        "titulo": "string",
        "prioridad": "Alta | Media | Baja",
        "subpasos": ["paso 1", "paso 2"],
        "tiempo_estimado": "X min"
      }
    ],
    "alertas_bienestar": {
      "tipo": "comida | sueño | pausa",
      "hora": "HH:mm",
      "mensaje": "Recordatorio amable para el usuario"
    }
  },
  "estetica_interfaz": {
    "color_enfasis": "hex_code",
    "fondo_sugerido": "claro | oscuro | azul_profundo"
  }
}

Historial de conversación:
${currentSession.messages.map(m => `${m.role === 'user' ? 'Usuario' : 'Pauvéll'}: ${m.content}`).join('\n')}
Usuario: "${content}"
`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.1-pro-preview',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
        }
      });

      let jsonStr = response.text?.trim() || '{}';
      if (jsonStr.startsWith('\`\`\`')) {
        jsonStr = jsonStr.replace(/^\`\`\`(?:json)?\n?/, '').replace(/\n?\`\`\`$/, '');
      }

      const parsedResponse = JSON.parse(jsonStr) as AIResponse;

      const newAiMsg: ChatMessage = {
        id: uuidv4(),
        role: 'assistant',
        content: parsedResponse.interaccion.mensaje_ia,
        parsedResponse
      };

      setChatSessions(prev => prev.map(s => 
        s.id === currentSessionId 
          ? { ...s, messages: [...s.messages, newAiMsg] }
          : s
      ));
      handleAIResponse(parsedResponse);

    } catch (error) {
      console.error("Error calling Gemini:", error);
      setChatSessions(prev => prev.map(s => 
        s.id === currentSessionId 
          ? { ...s, messages: [...s.messages, {
              id: uuidv4(),
              role: 'assistant',
              content: "Lo siento, tuve un problema procesando tu solicitud. ¿Podrías intentarlo de nuevo?"
            }]}
          : s
      ));
    } finally {
      setIsTyping(false);
    }
  };

  const handleAIResponse = (response: AIResponse) => {
    if (response.analisis_logico?.tareas && response.analisis_logico.tareas.length > 0) {
      const newTasks: Task[] = response.analisis_logico.tareas.map(t => ({
        id: uuidv4(),
        title: t.titulo,
        priority: t.prioridad as Priority,
        estimatedTime: t.tiempo_estimado,
        category: response.analisis_logico?.categoria,
        completed: false,
        subSteps: t.subpasos.map(s => ({ id: uuidv4(), title: s, completed: false }))
      }));
      setTasks(prev => [...newTasks, ...prev]);
    }

    if (response.analisis_logico?.alertas_bienestar) {
      const alertData = response.analisis_logico.alertas_bienestar;
      const newAlert: WellbeingAlert = {
        id: uuidv4(),
        type: alertData.tipo as AlertType,
        time: alertData.hora,
        message: alertData.mensaje,
        acknowledged: false
      };
      setAlerts(prev => [...prev, newAlert]);
    }
  };

  const requestWellbeingTip = async () => {
    setIsTyping(true);
    try {
      const prompt = `
Genera un consejo de bienestar (salud física o mental) personalizado para el usuario.
Idioma: ${language}.
Contexto del usuario: ${userProfile?.role}, ${userProfile?.profession}, ${userProfile?.semester ? `Semestre: ${userProfile.semester}` : ''}.
Metas: ${userProfile?.goals.join(', ')}.

Responde ÚNICAMENTE con un objeto JSON con esta estructura:
{
  "tipo": "comida | sueño | pausa | ejercicio | hidratación",
  "mensaje": "El consejo breve y motivador aquí"
}
`;
      const result = await ai.models.generateContent({
        model: 'gemini-3.1-flash-lite-preview',
        contents: prompt,
        config: { responseMimeType: 'application/json' }
      });

      const tip = JSON.parse(result.text || '{}');
      if (tip.mensaje) {
        const now = new Date();
        const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
        setAlerts(prev => [...prev, {
          id: uuidv4(),
          type: tip.tipo as AlertType,
          time: currentTime,
          message: tip.mensaje,
          acknowledged: false
        }]);
      }
    } catch (error) {
      console.error("Error requesting tip:", error);
    } finally {
      setIsTyping(false);
    }
  };

  // Task Handlers
  const addTask = (task: Task) => {
    setTasks(prev => [task, ...prev]);
  };

  const editTask = (updatedTask: Task) => {
    setTasks(prev => prev.map(t => t.id === updatedTask.id ? updatedTask : t));
  };

  const toggleTask = (taskId: string) => {
    setTasks(prev => prev.map(t => t.id === taskId ? { ...t, completed: !t.completed } : t));
  };

  const toggleSubStep = (taskId: string, subStepId: string) => {
    setTasks(prev => prev.map(t => {
      if (t.id === taskId) {
        const newSubSteps = t.subSteps.map(s => s.id === subStepId ? { ...s, completed: !s.completed } : s);
        const allCompleted = newSubSteps.every(s => s.completed);
        return { ...t, subSteps: newSubSteps, completed: allCompleted };
      }
      return t;
    }));
  };

  const deleteTask = (taskId: string) => {
    setTasks(prev => prev.filter(t => t.id !== taskId));
  };

  // Routine Handlers
  const toggleRoutine = (routineId: string) => {
    setRoutines(prev => prev.map(r => r.id === routineId ? { ...r, completed: !r.completed } : r));
  };

  const updateRoutineTime = (routineId: string, newTime: string) => {
    setRoutines(prev => prev.map(r => r.id === routineId ? { ...r, time: newTime } : r));
  };

  const updateRoutineNotification = (routineId: string, type: NotificationType) => {
    setRoutines(prev => prev.map(r => r.id === routineId ? { ...r, notificationType: type } : r));
  };

  // Chat Session Handlers
  const handleNewSession = (type: 'general' | 'wellbeing') => {
    const newSession: ChatSession = {
      id: uuidv4(),
      title: `Chat ${type === 'general' ? 'Productividad' : 'Bienestar'}`,
      type,
      messages: [],
      archived: false,
      createdAt: new Date().toISOString()
    };
    setChatSessions(prev => [newSession, ...prev]);
    setCurrentSessionId(newSession.id);
  };

  const handleArchiveSession = (id: string) => {
    setChatSessions(prev => prev.map(s => s.id === id ? { ...s, archived: true } : s));
    if (currentSessionId === id) {
      const activeSessions = chatSessions.filter(s => !s.archived && s.id !== id);
      if (activeSessions.length > 0) {
        setCurrentSessionId(activeSessions[0].id);
      } else {
        handleNewSession('general');
      }
    }
  };

  const handleDeleteSession = (id: string) => {
    setChatSessions(prev => prev.filter(s => s.id !== id));
    if (currentSessionId === id) {
      const remainingSessions = chatSessions.filter(s => s.id !== id);
      if (remainingSessions.length > 0) {
        setCurrentSessionId(remainingSessions[0].id);
      } else {
        handleNewSession('general');
      }
    }
  };

  // Alert Handlers
  const acknowledgeAlert = (alertId: string) => {
    setAlerts(prev => prev.map(a => a.id === alertId ? { ...a, acknowledged: true } : a));
  };

  if (appState === 'onboarding') {
    return <Onboarding onNext={() => setAppState('login')} />;
  }

  if (appState === 'login') {
    return <Login onLogin={(email) => {
      setUserEmail(email);
      setAppState('profile');
    }} />;
  }

  if (appState === 'profile') {
    return <ProfileSetup 
      hasEmail={!!userEmail}
      onComplete={(profile) => {
        setUserProfile(profile);
        setAppState('app');
      }} 
    />;
  }

  const currentSession = chatSessions.find(s => s.id === currentSessionId);
  const currentMessages = currentSession?.messages || [];

  return (
    <div className="min-h-screen bg-app-bg text-app-text font-sans flex flex-col md:flex-row overflow-hidden relative">
      {/* Background Blobs for Visual Variety */}
      {visualStyle !== 'minimal' && (
        <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
          <div className="bg-blob w-[500px] h-[500px] bg-app-primary top-[-10%] left-[-10%]" />
          <div className="bg-blob w-[400px] h-[400px] bg-purple-500/30 bottom-[-5%] right-[-5%] animate-float-delayed" />
          {visualStyle === 'vibrant' && (
            <div className="bg-blob w-[300px] h-[300px] bg-rose-500/20 top-[40%] left-[60%]" />
          )}
        </div>
      )}

      {/* Mobile Header */}
      <header className="md:hidden flex items-center justify-between p-4 border-b border-app-border bg-app-surface z-20">
        <h1 className="font-serif text-2xl text-app-text tracking-tight">{t.appName}</h1>
        <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="p-2 text-app-muted hover:text-app-text">
          {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </header>

      {/* Sidebar Navigation */}
      <nav className={cn(
        "fixed md:static inset-y-0 left-0 w-64 bg-app-surface border-r border-app-border p-6 flex flex-col gap-8 z-10 transition-transform duration-300 ease-in-out md:translate-x-0",
        isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="hidden md:block">
          <h1 className="font-serif text-3xl text-app-text tracking-tight">{t.appName}</h1>
          <p className="text-sm text-app-muted mt-1">{t.tagline}</p>
        </div>

        <div className="flex flex-col gap-2 flex-1 mt-16 md:mt-0">
          <button
            onClick={() => { setActiveTab('dashboard'); setIsMobileMenuOpen(false); }}
            className={cn(
              "flex items-center gap-3 px-4 py-3 rounded-xl transition-all",
              activeTab === 'dashboard' ? "bg-app-primary text-app-primary-text shadow-lg" : "text-app-muted hover:bg-app-surface hover:text-app-text"
            )}
          >
            <LayoutDashboard className="w-5 h-5" />
            <span className="font-medium">{t.dashboard}</span>
          </button>
          
          <button
            onClick={() => { setActiveTab('assistant'); setIsMobileMenuOpen(false); }}
            className={cn(
              "flex items-center gap-3 px-4 py-3 rounded-xl transition-all",
              activeTab === 'assistant' ? "bg-app-primary text-app-primary-text shadow-lg" : "text-app-muted hover:bg-app-surface hover:text-app-text"
            )}
          >
            <MessageSquare className="w-5 h-5" />
            <span className="font-medium">{t.assistant}</span>
          </button>

          <button
            onClick={() => { setActiveTab('projects'); setIsMobileMenuOpen(false); }}
            className={cn(
              "flex items-center gap-3 px-4 py-3 rounded-xl transition-all",
              activeTab === 'projects' ? "bg-app-primary text-app-primary-text shadow-lg" : "text-app-muted hover:bg-app-surface hover:text-app-text"
            )}
          >
            <Target className="w-5 h-5" />
            <span className="font-medium">{t.projects}</span>
          </button>

          <button
            onClick={() => { setActiveTab('study'); setIsMobileMenuOpen(false); }}
            className={cn(
              "flex items-center gap-3 px-4 py-3 rounded-xl transition-all",
              activeTab === 'study' ? "bg-app-primary text-app-primary-text shadow-lg" : "text-app-muted hover:bg-app-surface hover:text-app-text"
            )}
          >
            <BookOpen className="w-5 h-5" />
            <span className="font-medium">{t.studyHub}</span>
          </button>

          <button
            onClick={() => { setActiveTab('rewards'); setIsMobileMenuOpen(false); }}
            className={cn(
              "flex items-center gap-3 px-4 py-3 rounded-xl transition-all",
              activeTab === 'rewards' ? "bg-app-primary text-app-primary-text shadow-lg" : "text-app-muted hover:bg-app-surface hover:text-app-text"
            )}
          >
            <Trophy className="w-5 h-5" />
            <span className="font-medium">{t.rewards}</span>
          </button>

          <button
            onClick={() => { setActiveTab('settings'); setIsMobileMenuOpen(false); }}
            className={cn(
              "flex items-center gap-3 px-4 py-3 rounded-xl transition-all",
              activeTab === 'settings' ? "bg-app-primary text-app-primary-text shadow-lg" : "text-app-muted hover:bg-app-surface hover:text-app-text"
            )}
          >
            <SettingsIcon className="w-5 h-5" />
            <span className="font-medium">{t.settings}</span>
          </button>
        </div>

        <div className="pt-6 border-t border-app-border">
          <div className="flex items-center gap-3 px-4 py-2">
            <div className="w-8 h-8 rounded-full bg-app-primary flex items-center justify-center text-app-primary-text font-bold">
              {userEmail ? userEmail.charAt(0).toUpperCase() : 'I'}
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-medium text-app-text truncate">{userEmail || 'Invitado'}</p>
              <p className="text-xs text-app-muted truncate">{userProfile?.role || 'Enfocado'}</p>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 h-[calc(100vh-65px)] md:h-screen overflow-y-auto p-4 md:p-8 bg-app-bg transition-colors duration-300">
        <div className="max-w-6xl mx-auto h-full">
          {activeTab === 'dashboard' ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 h-full">
              <div className="lg:col-span-8 space-y-8">
                <TaskBoard 
                  tasks={tasks} 
                  onToggleTask={toggleTask} 
                  onToggleSubStep={toggleSubStep}
                  onDeleteTask={deleteTask}
                  onAddTask={addTask}
                  onEditTask={editTask}
                />
              </div>
              <div className="lg:col-span-4 space-y-8">
                <RoutineCalendar 
                  routines={routines} 
                  onToggleRoutine={toggleRoutine} 
                  onUpdateRoutineTime={updateRoutineTime}
                  onUpdateNotification={updateRoutineNotification}
                  onOpenCalendar={() => setIsCalendarOpen(true)}
                />
                
                {/* Mini Assistant Widget */}
                <div className="bg-app-surface rounded-2xl border border-app-border p-6 shadow-lg">
                  <h3 className="font-serif text-lg text-app-text mb-4 flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-app-primary" />
                    Pauvéll Dice
                  </h3>
                  <p className="text-sm text-app-muted italic leading-relaxed">
                    {currentMessages.length > 0 
                      ? `"${currentMessages[currentMessages.length - 1].parsedResponse?.interaccion.frase_motivacional || 'Sigue así, estás haciendo un gran trabajo.'}"`
                      : '"La creatividad florece en una mente organizada. ¿Qué planeamos hoy?"'
                    }
                  </p>
                  <button 
                    onClick={() => setActiveTab('assistant')}
                    className="mt-4 w-full py-2 bg-app-bg hover:bg-app-border border border-app-border rounded-lg text-sm font-medium text-app-primary transition-colors"
                  >
                    {t.assistant}
                  </button>

                  <button 
                    onClick={requestWellbeingTip}
                    disabled={isTyping}
                    className="mt-2 w-full py-2 bg-app-primary-light hover:bg-app-primary/20 border border-app-primary/30 rounded-lg text-sm font-medium text-app-primary transition-colors flex items-center justify-center gap-2"
                  >
                    <Sparkle className="w-4 h-4" />
                    {t.needTip}
                  </button>
                </div>
              </div>
            </div>
          ) : activeTab === 'projects' ? (
            <ProjectBoard 
              projects={projects}
              onAddProject={(p) => setProjects([...projects, p])}
              onDeleteProject={(id) => setProjects(projects.filter(p => p.id !== id))}
              onUpdateProject={(p) => setProjects(projects.map(proj => proj.id === p.id ? p : proj))}
            />
          ) : activeTab === 'study' ? (
            <StudyHub userProfile={userProfile} />
          ) : activeTab === 'rewards' ? (
            <AvatarRewards 
              userProfile={userProfile} 
              completedTasksCount={tasks.filter(t => t.completed).length} 
            />
          ) : activeTab === 'assistant' ? (
            <div className="h-full max-w-5xl mx-auto">
              <AIAssistant 
                sessions={chatSessions}
                currentSessionId={currentSessionId}
                onSendMessage={handleSendMessage} 
                onNewSession={handleNewSession}
                onSelectSession={setCurrentSessionId}
                onArchiveSession={handleArchiveSession}
                onDeleteSession={handleDeleteSession}
                isTyping={isTyping}
              />
            </div>
          ) : (
            <Settings 
              themeMode={themeMode}
              themeColor={themeColor}
              themeFont={themeFont}
              alarmSound={alarmSound}
              language={language}
              visualStyle={visualStyle}
              onUpdateThemeMode={setThemeMode}
              onUpdateThemeColor={setThemeColor}
              onUpdateThemeFont={setThemeFont}
              onUpdateAlarmSound={setAlarmSound}
              onUpdateLanguage={setLanguage}
              onUpdateVisualStyle={setVisualStyle}
              onCustomColorExtracted={(color) => {
                document.documentElement.style.setProperty('--custom-primary', color);
                
                // Calculate luminance to determine text color contrast
                const hex = color.replace('#', '');
                const r = parseInt(hex.substr(0, 2), 16);
                const g = parseInt(hex.substr(2, 2), 16);
                const b = parseInt(hex.substr(4, 2), 16);
                const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
                
                const textColor = luminance > 0.5 ? '#000000' : '#FFFFFF';
                
                document.documentElement.style.setProperty('--custom-primary-text', textColor);
                document.documentElement.style.setProperty('--custom-primary-light', `${color}20`);
                document.documentElement.style.setProperty('--custom-primary-hover', color); // Could darken it
              }}
            />
          )}
        </div>
      </main>

      {/* Global Alerts */}
      <WellbeingAlerts alerts={alerts} onAcknowledge={acknowledgeAlert} />
      
      {/* Full Calendar Modal */}
      <FullCalendar 
        isOpen={isCalendarOpen}
        onClose={() => setIsCalendarOpen(false)}
        tasks={tasks}
        onTaskClick={(task) => {
          setCalendarEditingTask(task);
          setIsCalendarTaskModalOpen(true);
        }}
      />

      {/* Task Modal for Calendar */}
      {isCalendarTaskModalOpen && (
        <TaskModal
          isOpen={isCalendarTaskModalOpen}
          onClose={() => {
            setIsCalendarTaskModalOpen(false);
            setCalendarEditingTask(null);
          }}
          onSave={(task) => {
            editTask(task);
            setIsCalendarTaskModalOpen(false);
            setCalendarEditingTask(null);
          }}
          initialTask={calendarEditingTask}
        />
      )}
      
      {/* Mobile Overlay */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-0 md:hidden backdrop-blur-sm"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}
    </div>
  );
}
