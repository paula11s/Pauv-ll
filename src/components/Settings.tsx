import React, { useRef, useState } from 'react';
import { ThemeMode, ThemeColor, ThemeFont, AlarmSound, Language, VisualStyle } from '../types';
import { Moon, Sun, Palette, Image as ImageIcon, Check, Type, Bell, Shield, Globe, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';
import { translations } from '../translations';

interface SettingsProps {
  themeMode: ThemeMode;
  themeColor: ThemeColor;
  themeFont: ThemeFont;
  alarmSound: AlarmSound;
  language: Language;
  visualStyle: VisualStyle;
  onUpdateThemeMode: (mode: ThemeMode) => void;
  onUpdateThemeColor: (color: ThemeColor) => void;
  onUpdateThemeFont: (font: ThemeFont) => void;
  onUpdateAlarmSound: (sound: AlarmSound) => void;
  onUpdateLanguage: (lang: Language) => void;
  onUpdateVisualStyle: (style: VisualStyle) => void;
  onCustomColorExtracted: (color: string) => void;
}

export function Settings({ 
  themeMode, themeColor, themeFont, alarmSound, language, visualStyle,
  onUpdateThemeMode, onUpdateThemeColor, onUpdateThemeFont, onUpdateAlarmSound, 
  onUpdateLanguage, onUpdateVisualStyle, onCustomColorExtracted 
}: SettingsProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [extractedPalette, setExtractedPalette] = useState<string[]>([]);
  const t = translations[language];

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        
        ctx.drawImage(img, 0, 0);
        
        try {
          const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
          const colorCounts = new Map<string, number>();
          
          // Sample pixels to build a frequency map
          for (let i = 0; i < imageData.length; i += 16) {
            // Ignore overly transparent pixels
            if (imageData[i + 3] < 128) continue;

            // Quantize colors to group similar ones (multiples of 32)
            const r = Math.round(imageData[i] / 32) * 32;
            const g = Math.round(imageData[i + 1] / 32) * 32;
            const b = Math.round(imageData[i + 2] / 32) * 32;
            
            // Ignore pure white/black or very close to it to get actual colors
            if ((r > 240 && g > 240 && b > 240) || (r < 15 && g < 15 && b < 15)) continue;

            const rgb = `${r},${g},${b}`;
            colorCounts.set(rgb, (colorCounts.get(rgb) || 0) + 1);
          }
          
          const sortedColors = Array.from(colorCounts.entries()).sort((a, b) => b[1] - a[1]);
          
          const palette: string[] = [];
          for (const [rgbStr] of sortedColors) {
            if (palette.length >= 3) break;
            const [r, g, b] = rgbStr.split(',').map(Number);
            const hex = `#${Math.min(255, r).toString(16).padStart(2, '0')}${Math.min(255, g).toString(16).padStart(2, '0')}${Math.min(255, b).toString(16).padStart(2, '0')}`;
            
            // Basic check to avoid adding the exact same hex
            if (!palette.includes(hex)) {
              palette.push(hex);
            }
          }
          
          if (palette.length > 0) {
            setExtractedPalette(palette);
            onCustomColorExtracted(palette[0]);
            onUpdateThemeColor('custom');
          }
        } catch (err) {
          console.error("Error extracting color", err);
        }
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const colors: { id: ThemeColor; name: string; hex: string }[] = [
    { id: 'blue', name: 'Azul', hex: '#003366' },
    { id: 'green', name: 'Verde', hex: '#059669' },
    { id: 'purple', name: 'Morado', hex: '#7C3AED' },
    { id: 'rose', name: 'Rosa', hex: '#E11D48' },
  ];

  const fonts: { id: ThemeFont; name: string; description: string }[] = [
    { id: 'inter', name: 'Inter', description: 'Limpia y moderna (Por defecto)' },
    { id: 'roboto', name: 'Roboto', description: 'Clásica y estructurada' },
    { id: 'nunito', name: 'Nunito', description: 'Redondeada y amigable' },
    { id: 'hyperlegible', name: 'Atkinson', description: 'Máxima legibilidad' },
  ];

  const sounds: { id: AlarmSound; name: string; url: string }[] = [
    { id: 'chime', name: 'Campanilla Suave', url: 'https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3' },
    { id: 'bell', name: 'Campana Clásica', url: 'https://assets.mixkit.co/active_storage/sfx/2866/2866-preview.mp3' },
    { id: 'digital', name: 'Alarma Digital', url: 'https://assets.mixkit.co/active_storage/sfx/2861/2861-preview.mp3' },
  ];

  const playPreview = (url: string) => {
    const audio = new Audio(url);
    audio.play().catch(e => console.log("Audio play blocked", e));
  };

  const [permissions, setPermissions] = useState({
    notifications: true,
    gallery: false,
    contacts: false,
    email: true
  });

  const togglePermission = (key: keyof typeof permissions) => {
    setPermissions(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const languages: { id: Language; name: string; flag: string }[] = [
    { id: 'es', name: 'Español', flag: '🇪🇸' },
    { id: 'en', name: 'English', flag: '🇺🇸' },
    { id: 'fr', name: 'Français', flag: '🇫🇷' },
    { id: 'de', name: 'Deutsch', flag: '🇩🇪' },
    { id: 'it', name: 'Italiano', flag: '🇮🇹' },
    { id: 'pt', name: 'Português', flag: '🇧🇷' },
  ];

  const visualStyles: { id: VisualStyle; name: string; desc: string }[] = [
    { id: 'minimal', name: t.minimal, desc: 'Limpio y sin distracciones' },
    { id: 'tranquil', name: t.tranquil, desc: 'Variaciones suaves y relajantes' },
    { id: 'vibrant', name: t.vibrant, desc: 'Colores dinámicos y energía' },
    { id: 'glass', name: t.glass, desc: 'Efecto de cristal translúcido' },
  ];

  return (
    <div className="max-w-2xl mx-auto space-y-8 pb-12">
      <div>
        <h2 className="text-2xl font-serif text-app-text mb-6">{t.settings}</h2>
        
        <div className="bg-app-surface border border-app-border rounded-2xl p-6 space-y-10 shadow-sm">
          
          {/* Language Selection */}
          <div>
            <h3 className="text-lg font-medium text-app-text mb-4 flex items-center gap-2">
              <Globe className="w-5 h-5 text-app-primary" />
              {t.language}
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {languages.map(lang => (
                <button
                  key={lang.id}
                  onClick={() => onUpdateLanguage(lang.id)}
                  className={`py-3 px-4 rounded-xl border flex items-center gap-3 transition-all ${
                    language === lang.id 
                      ? 'bg-app-primary text-app-primary-text border-app-primary shadow-md' 
                      : 'bg-app-bg text-app-text border-app-border hover:border-app-primary'
                  }`}
                >
                  <span className="text-xl">{lang.flag}</span>
                  <span className="font-medium">{lang.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Visual Style */}
          <div>
            <h3 className="text-lg font-medium text-app-text mb-4 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-app-primary" />
              {t.visualStyle}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {visualStyles.map(style => (
                <button
                  key={style.id}
                  onClick={() => onUpdateVisualStyle(style.id)}
                  className={`p-4 rounded-xl border text-left transition-all ${
                    visualStyle === style.id 
                      ? 'bg-app-primary-light border-app-primary ring-1 ring-app-primary shadow-sm' 
                      : 'bg-app-bg border-app-border hover:border-app-primary'
                  }`}
                >
                  <p className="font-medium text-app-text mb-1">{style.name}</p>
                  <p className="text-xs text-app-muted">{style.desc}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Theme Mode */}
          <div>
            <h3 className="text-lg font-medium text-app-text mb-4 flex items-center gap-2">
              <Sun className="w-5 h-5 text-app-primary" />
              {t.appearance}
            </h3>
            <div className="flex gap-4">
              <button
                onClick={() => onUpdateThemeMode('light')}
                className={`flex-1 py-3 rounded-xl border flex items-center justify-center gap-2 transition-all ${
                  themeMode === 'light' 
                    ? 'bg-app-primary text-app-primary-text border-app-primary shadow-md' 
                    : 'bg-app-bg text-app-text border-app-border hover:border-app-primary'
                }`}
              >
                <Sun className="w-4 h-4" /> {t.light}
              </button>
              <button
                onClick={() => onUpdateThemeMode('dark')}
                className={`flex-1 py-3 rounded-xl border flex items-center justify-center gap-2 transition-all ${
                  themeMode === 'dark' 
                    ? 'bg-app-primary text-app-primary-text border-app-primary shadow-md' 
                    : 'bg-app-bg text-app-text border-app-border hover:border-app-primary'
                }`}
              >
                <Moon className="w-4 h-4" /> {t.dark}
              </button>
            </div>
          </div>

          {/* Theme Color */}
          <div>
            <h3 className="text-lg font-medium text-app-text mb-4 flex items-center gap-2">
              <Palette className="w-5 h-5 text-app-primary" />
              {t.accentColor}
            </h3>
            <div className="flex flex-wrap gap-4">
              {colors.map(c => (
                <button
                  key={c.id}
                  onClick={() => onUpdateThemeColor(c.id)}
                  className={`w-12 h-12 rounded-full flex items-center justify-center transition-transform hover:scale-110 shadow-sm ${
                    themeColor === c.id ? 'ring-2 ring-offset-2 ring-offset-app-bg ring-app-primary' : ''
                  }`}
                  style={{ backgroundColor: c.hex }}
                  title={c.name}
                >
                  {themeColor === c.id && <Check className="w-5 h-5 text-white" />}
                </button>
              ))}
              
              <button
                onClick={() => fileInputRef.current?.click()}
                className={`w-12 h-12 rounded-full flex items-center justify-center border-2 border-dashed transition-transform hover:scale-110 ${
                  themeColor === 'custom' 
                    ? 'border-app-primary bg-app-primary-light text-app-primary ring-2 ring-offset-2 ring-offset-app-bg ring-app-primary' 
                    : 'border-app-muted text-app-muted hover:border-app-primary hover:text-app-primary'
                }`}
                title="Extraer paleta de una imagen"
              >
                <ImageIcon className="w-5 h-5" />
              </button>
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleImageUpload} 
                accept="image/*" 
                className="hidden" 
              />
            </div>
            
            {/* Extracted Palette */}
            {extractedPalette.length > 0 && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-6 p-4 bg-app-bg rounded-xl border border-app-border"
              >
                <p className="text-sm font-medium text-app-text mb-3">Paleta extraída de tu imagen:</p>
                <div className="flex gap-3">
                  {extractedPalette.map((hex, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        onCustomColorExtracted(hex);
                        onUpdateThemeColor('custom');
                      }}
                      className="w-10 h-10 rounded-full shadow-sm transition-transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-app-primary"
                      style={{ backgroundColor: hex }}
                      title={`Usar color ${hex}`}
                    >
                      {themeColor === 'custom' && idx === 0 && <Check className="w-4 h-4 text-white mx-auto drop-shadow-md" />}
                    </button>
                  ))}
                </div>
                <p className="text-xs text-app-muted mt-3">Haz clic en un color para aplicarlo a la interfaz.</p>
              </motion.div>
            )}
          </div>

          {/* Typography */}
          <div>
            <h3 className="text-lg font-medium text-app-text mb-4 flex items-center gap-2">
              <Type className="w-5 h-5 text-app-primary" />
              {t.typography}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {fonts.map(f => (
                <button
                  key={f.id}
                  onClick={() => onUpdateThemeFont(f.id)}
                  className={`p-4 rounded-xl border text-left transition-all ${
                    themeFont === f.id 
                      ? 'bg-app-primary-light border-app-primary ring-1 ring-app-primary shadow-sm' 
                      : 'bg-app-bg border-app-border hover:border-app-primary'
                  }`}
                >
                  <p className={`text-lg font-medium text-app-text mb-1 font-${f.id}`}>{f.name}</p>
                  <p className="text-sm text-app-muted">{f.description}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Alarm Sound */}
          <div>
            <h3 className="text-lg font-medium text-app-text mb-4 flex items-center gap-2">
              <Bell className="w-5 h-5 text-app-primary" />
              {t.alarmSound}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {sounds.map(s => (
                <button
                  key={s.id}
                  onClick={() => {
                    onUpdateAlarmSound(s.id);
                    playPreview(s.url);
                  }}
                  className={`p-4 rounded-xl border text-left transition-all ${
                    alarmSound === s.id 
                      ? 'bg-app-primary-light border-app-primary ring-1 ring-app-primary shadow-sm' 
                      : 'bg-app-bg border-app-border hover:border-app-primary'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-md font-medium text-app-text">{s.name}</p>
                    {alarmSound === s.id && <Check className="w-4 h-4 text-app-primary" />}
                  </div>
                </button>
              ))}
            </div>
            <p className="text-xs text-app-muted mt-3">Haz clic en un sonido para seleccionarlo y escuchar una vista previa.</p>
          </div>

          {/* Permissions */}
          <div>
            <h3 className="text-lg font-medium text-app-text mb-4 flex items-center gap-2">
              <Shield className="w-5 h-5 text-app-primary" />
              {t.permissions}
            </h3>
            <div className="space-y-3">
              {[
                { id: 'notifications', label: 'Notificaciones Push', desc: 'Recibe alertas de bienestar y recordatorios de tareas.' },
                { id: 'gallery', label: 'Acceso a la Galería', desc: 'Permite subir imágenes para personalizar temas o avatares.' },
                { id: 'contacts', label: 'Acceso a Contactos', desc: 'Permite a Pauvéll ayudarte a redactar correos para tus contactos.' },
                { id: 'email', label: 'Envío de Correos', desc: 'Permite a la aplicación enviar resúmenes o recordatorios a tu email.' }
              ].map((perm) => (
                <div key={perm.id} className="flex items-center justify-between p-4 rounded-xl border border-app-border bg-app-bg">
                  <div>
                    <p className="font-medium text-app-text">{perm.label}</p>
                    <p className="text-xs text-app-muted">{perm.desc}</p>
                  </div>
                  <button
                    onClick={() => togglePermission(perm.id as keyof typeof permissions)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-app-primary focus:ring-offset-2 focus:ring-offset-app-bg ${
                      permissions[perm.id as keyof typeof permissions] ? 'bg-app-primary' : 'bg-app-muted/30'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        permissions[perm.id as keyof typeof permissions] ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
