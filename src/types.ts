export type Priority = 'Alta' | 'Media' | 'Baja';

export type ThemeMode = 'light' | 'dark';
export type ThemeColor = 'blue' | 'green' | 'purple' | 'rose' | 'custom';
export type ThemeFont = 'inter' | 'roboto' | 'nunito' | 'hyperlegible';
export type AlarmSound = 'chime' | 'bell' | 'digital';
export type Language = 'es' | 'en' | 'fr' | 'de' | 'it' | 'pt';
export type VisualStyle = 'minimal' | 'tranquil' | 'vibrant' | 'glass';

export interface UserProfile {
  role: string;
  profession?: string;
  semester?: string;
  goals: string[];
  wantsEmailTips: boolean;
}

export interface SubStep {
  id: string;
  title: string;
  completed: boolean;
}

export interface Task {
  id: string;
  title: string;
  priority: Priority;
  subSteps: SubStep[];
  estimatedTime?: string;
  category?: string;
  completed: boolean;
  emoji?: string;
  date?: string;
  time?: string;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  category: string;
  deadline?: string;
  progress: number; // 0 to 100
  tasks: Task[];
  completed: boolean;
  emoji?: string;
}

export type NotificationType = 'none' | 'notification' | 'alarm';

export interface Routine {
  id: string;
  title: string;
  time: string;
  completed: boolean;
  notificationType: NotificationType;
}

export type AlertType = 'comida' | 'sueño' | 'pausa' | 'ejercicio' | 'hidratación' | 'alarma';

export interface WellbeingAlert {
  id: string;
  type: AlertType;
  time: string;
  message: string;
  acknowledged: boolean;
}

export interface AIResponse {
  interaccion: {
    mensaje_ia: string;
    emocion_sugerida: 'alegre' | 'calma' | 'enfoque';
    frase_motivacional: string;
    fuentes?: string[];
  };
  analisis_logico?: {
    categoria: string;
    tareas: {
      titulo: string;
      prioridad: Priority;
      subpasos: string[];
      tiempo_estimado: string;
    }[];
    alertas_bienestar?: {
      tipo: AlertType;
      hora: string;
      mensaje: string;
    };
  };
  estetica_interfaz?: {
    color_enfasis: string;
    fondo_sugerido: 'claro' | 'oscuro' | 'azul_profundo';
  };
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  parsedResponse?: AIResponse;
}

export interface ChatSession {
  id: string;
  title: string;
  type: 'general' | 'wellbeing';
  messages: ChatMessage[];
  archived: boolean;
  createdAt: string;
}
