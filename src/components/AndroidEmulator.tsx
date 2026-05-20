/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { AppSettings, OvertimeRecord, ModuleType } from '../types';
import {
  Wifi,
  Battery,
  Signal,
  ChevronLeft,
  Home,
  Square,
  BellRing,
  Clock,
  Sparkles,
  Info,
  Calendar,
  PieChart,
  Settings,
  X,
  Volume2,
  VolumeX
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import DashboardScreen from './DashboardScreen';
import LogScreen from './LogScreen';
import StatsScreen from './StatsScreen';
import SettingsScreen from './SettingsScreen';
import AboutScreen from './AboutScreen';

interface AndroidEmulatorProps {
  records: OvertimeRecord[];
  settings: AppSettings;
  onAddRecord: (date: string, type: ModuleType, notes: string) => void;
  onDeleteRecord: (id: string) => void;
  onUpdateSettings: (newSettings: Partial<AppSettings>) => void;
  onClearAllData: () => void;
  onLoadTemplateData: () => void;
  onImportBackup: (importedRecords: OvertimeRecord[]) => boolean;
}

type ScreenID = 'dashboard' | 'history' | 'stats' | 'settings' | 'about';

export default function AndroidEmulator({
  records,
  settings,
  onAddRecord,
  onDeleteRecord,
  onUpdateSettings,
  onClearAllData,
  onLoadTemplateData,
  onImportBackup
}: AndroidEmulatorProps) {
  const [activeScreen, setActiveScreen] = useState<ScreenID>('dashboard');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [showNotification, setShowNotification] = useState(false);
  const [sysTime, setSysTime] = useState('');

  // Update clock representation
  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      let hours = String(now.getHours()).padStart(2, '0');
      let minutes = String(now.getMinutes()).padStart(2, '0');
      setSysTime(`${hours}:${minutes}`);
    };
    updateClock();
    const interval = setInterval(updateClock, 30000);
    return () => clearInterval(interval);
  }, []);

  // Show simulated alarm automatic reminder on App start to guide the user!
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowNotification(true);
      if (soundEnabled) {
        try {
          // Play subtle notification alert
          const context = new (window.AudioContext || (window as any).webkitAudioContext)();
          const osc1 = context.createOscillator();
          const gain = context.createGain();
          osc1.connect(gain);
          gain.connect(context.destination);
          osc1.frequency.setValueAtTime(880, context.currentTime); // A5 note
          osc1.type = 'sine';
          gain.gain.setValueAtTime(0.08, context.currentTime);
          osc1.start();
          gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.35);
          osc1.stop(context.currentTime + 0.4);
        } catch (e) {
          // ignore web audio limitations
        }
      }
    }, 1500);
    return () => clearTimeout(timer);
  }, []);

  // Handler for direct Notification clicks
  const handleNotifyAction = (action: 'none' | 'modulo_1' | 'modulo_2') => {
    setShowNotification(false);
    if (action === 'none') {
      return;
    }
    const todayStr = new Date().toISOString().split('T')[0];
    onAddRecord(
      todayStr,
      action,
      action === 'modulo_1' 
        ? 'Registrado rápido desde alerta de alarma (16h)' 
        : 'Registrado rápido desde alerta de alarma (18h)'
    );
  };

  const handleEmiteAlarmaManual = () => {
    setShowNotification(true);
    // Play sound feedback
    if (soundEnabled) {
      try {
        const context = new (window.AudioContext || (window as any).webkitAudioContext)();
        const osc = context.createOscillator();
        const gain = context.createGain();
        osc.connect(gain);
        osc.type = 'triangle';
        gain.connect(context.destination);
        osc.frequency.setValueAtTime(987.77, context.currentTime); // B5 note
        gain.gain.setValueAtTime(0.05, context.currentTime);
        osc.start();
        gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.3);
        osc.stop(context.currentTime + 0.35);
      } catch (err) {}
    }
  };

  const renderActiveScreen = () => {
    switch (activeScreen) {
      case 'dashboard':
        return (
          <DashboardScreen
            records={records}
            settings={settings}
            onAddRecord={onAddRecord}
            onDeleteRecord={onDeleteRecord}
          />
        );
      case 'history':
        return (
          <LogScreen
            records={records}
            settings={settings}
            onAddRecord={onAddRecord}
            onDeleteRecord={onDeleteRecord}
          />
        );
      case 'stats':
        return <StatsScreen records={records} settings={settings} />;
      case 'settings':
        return (
          <SettingsScreen
            settings={settings}
            records={records}
            onUpdateSettings={onUpdateSettings}
            onClearAllData={onClearAllData}
            onLoadTemplateData={onLoadTemplateData}
            onImportBackup={onImportBackup}
          />
        );
      case 'about':
        return <AboutScreen />;
      default:
        return <div className="text-white p-4">Unknown Screen</div>;
    }
  };

  const getScreenTitle = () => {
    switch (activeScreen) {
      case 'dashboard': return 'Dashboard de Módulos';
      case 'history': return 'Historial Laboral';
      case 'stats': return 'Estadísticas e Informes';
      case 'settings': return 'Ajustes del Sistema';
      case 'about': return 'Acerca de ModuTrack';
    }
  };

  return (
    <div className="flex flex-col xl:flex-row items-center justify-center min-h-[82vh] p-2 md:p-6 lg:p-8 bg-zinc-950 gap-8 max-w-7xl mx-auto w-full">
      
      {/* LEFT SIDE: General Desktop helper guides */}
      <div className="self-center flex flex-col space-y-4 max-w-sm text-zinc-400 order-2 xl:order-1 mt-4 xl:mt-0 text-center xl:text-left px-4">
        <div className="hidden xl:block bg-zinc-900/50 p-5 rounded-3xl border border-zinc-800 space-y-3">
          <span className="text-[10px] bg-indigo-500/15 text-indigo-400 font-extrabold uppercase px-3 py-1 rounded-full w-max inline-block">
            Simulador de Producto
          </span>
          <h2 className="text-xl font-black text-white leading-tight">Android PWA & Room Framework</h2>
          <p className="text-xs leading-relaxed font-light">
            Experimenta <span className="font-semibold text-white">ModuTrack</span> en tiempo real dentro del emulador móvil interactivo. Los datos se guardan con persistencia local segura.
          </p>
          
          <div className="pt-2 border-t border-zinc-900 flex justify-between items-center text-xs text-zinc-500">
            <span>Hora de Alarma:</span>
            <span className="font-bold text-white bg-zinc-900 px-2 py-0.5 rounded-md font-mono">{settings.notificationTime} hs</span>
          </div>

          <button
            onClick={handleEmiteAlarmaManual}
            className="w-full bg-gradient-to-r from-teal-500 to-indigo-600 hover:from-teal-400 hover:to-indigo-500 text-white font-bold text-xs py-2 px-3 rounded-xl flex items-center justify-center space-x-1.5 transition-all shadow-md active:scale-95 cursor-pointer mt-2"
          >
            <BellRing className="w-4 h-4 animate-bounce" />
            <span>LANZAR ALARMA SIMULADA DIARIA</span>
          </button>
        </div>

        {/* Audio feedback control */}
        <div className="flex items-center justify-between bg-zinc-900/40 p-3 rounded-2xl border border-zinc-850 text-xs">
          <span className="text-zinc-400">Sonido de interacción háptica:</span>
          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            className={`p-1.5 rounded-lg border transition-all cursor-pointer ${
              soundEnabled
                ? 'bg-zinc-850 hover:bg-zinc-800 text-teal-400 border-zinc-700'
                : 'bg-zinc-950 text-zinc-600 border-zinc-900'
            }`}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* RIGHT/CENTER SIDE: The gorgeous Android Emulator Chassis */}
      <div className={`flex flex-col items-center justify-center order-1 xl:order-2 w-full max-w-[340px] md:max-w-[350px] transition-all duration-500 ${settings.theme === 'light' ? 'light-mode-emulator' : ''}`}>
        {/* Device Frame layout container */}
        <div className="relative w-full aspect-[9/18.5] bg-[#0c0c0e] rounded-[48px] p-2.5 shadow-[0_0_0_8px_#18181b,0_20px_50px_rgba(0,0,0,0.8)] border border-zinc-800 overflow-hidden flex flex-col justify-between">
          
          {/* Top Notch Pill bar */}
          <div className="absolute top-1 right-1/2 translate-x-1/2 w-28 h-4.5 bg-black rounded-full z-30 flex items-center justify-center">
            {/* Camera dot reflection */}
            <div className="w-2 h-2 rounded-full bg-zinc-900 border border-zinc-800 ml-1"></div>
            {/* Dynamic visual indicator for alarm notification if scheduled */}
            <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 ml-auto mr-3.5 animate-pulse"></div>
          </div>

          {/* Top Status Bar indicator lines */}
          <div className="h-6 w-full flex items-center justify-between px-4 text-[10px] text-zinc-300 select-none font-medium mt-1 z-20">
            <span className="font-mono">{sysTime || '18:00'}</span>
            
            <div className="flex items-center space-x-1.5">
              <Signal className="w-3.5 h-3.5 text-zinc-400" />
              <div className="flex items-center -space-x-1">
                <span className="text-[8px] font-extrabold pr-0.5 font-mono">5G</span>
                <Wifi className="w-3.5 h-3.5 text-zinc-400" />
              </div>
              <div className="flex items-center space-x-0.5">
                <Battery className="w-3.5 h-3.5 text-zinc-400 fill-zinc-400" />
                <span className="text-[8px] font-mono">100%</span>
              </div>
            </div>
          </div>

          {/* Device Active App Container viewport */}
          <div className={`relative flex-1 w-full rounded-[38px] overflow-hidden flex flex-col pt-1.5 transition-colors duration-500 ${settings.theme === 'light' ? 'bg-zinc-50' : 'bg-zinc-950'}`}>
            
            {/* Simulated interactive Alarma Heads-Up Notification Card popup */}
            <AnimatePresence>
              {showNotification && (
                <motion.div
                  initial={{ y: -100, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -100, opacity: 0 }}
                  className="absolute top-2 left-2 right-2 bg-zinc-900 border border-indigo-500/40 rounded-2xl p-3 shadow-[0_8px_30px_rgb(0,0,0,0.6)] z-20"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center space-x-2">
                      <div className="p-1 bg-indigo-600 text-white rounded-lg">
                        <Clock className="w-3.5 h-3.5" />
                      </div>
                      <div>
                        <h4 className="text-[11px] font-bold text-white leading-tight">Alarma de Hora Extra</h4>
                        <p className="text-[9px] text-indigo-300">ModuTrack • Recordatorio Diario</p>
                      </div>
                    </div>
                    <button
                      onClick={() => setShowNotification(false)}
                      className="text-zinc-500 hover:text-white p-0.5"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <p className="text-[11px] text-zinc-300 mt-2 font-medium">
                    ¿Hasta qué hora trabajaste hoy?
                  </p>

                  {/* Android Interactive quick notifications buttons */}
                  <div className="grid grid-cols-3 gap-1 mt-2.5">
                    <button
                      onClick={() => handleNotifyAction('none')}
                      className="bg-zinc-800 hover:bg-zinc-700/80 text-[9px] font-semibold text-zinc-300 py-1 px-0.5 rounded-lg text-center"
                    >
                      No trabajé
                    </button>
                    <button
                      onClick={() => handleNotifyAction('modulo_1')}
                      className="bg-teal-900/40 hover:bg-teal-900/60 border border-teal-500/30 text-[9px] font-bold text-teal-400 py-1 px-0.5 rounded-lg text-center"
                    >
                      16:00 hs
                    </button>
                    <button
                      onClick={() => handleNotifyAction('modulo_2')}
                      className="bg-violet-900/40 hover:bg-violet-900/60 border border-violet-500/30 text-[9px] font-bold text-violet-400 py-1 px-0.5 rounded-lg text-center"
                    >
                      18:00 hs
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Display screen dynamic inner body */}
            <div className={`flex-1 w-full overflow-hidden flex flex-col transition-colors duration-500 ${settings.theme === 'light' ? 'bg-white' : 'bg-zinc-950'}`}>
              {/* Sticky Top App Header display inside screen */}
              <div className={`px-4 py-2 border-b flex items-center justify-between shrink-0 transition-colors duration-500 ${settings.theme === 'light' ? 'bg-white border-zinc-200' : 'bg-zinc-950 border-zinc-900'}`}>
                <span className="text-[11px] font-black tracking-wider text-indigo-400 bg-indigo-500/15 px-2 py-0.5 rounded-md font-mono">
                  ModuTrack
                </span>
                <h4 className={`text-xs font-bold transition-colors duration-500 ${settings.theme === 'light' ? 'text-zinc-800' : 'text-zinc-200'}`}>
                  {getScreenTitle()}
                </h4>
              </div>

              {/* View Scrollport */}
              <div className="flex-1 overflow-hidden relative">
                {renderActiveScreen()}
              </div>
            </div>

            {/* Android Navigation Tab menu pill bar in bottom (Material-like 3 structure) */}
            <div className={`absolute bottom-6 left-0 right-0 h-14 border-t flex items-center justify-around px-2 z-10 transition-colors duration-500 ${settings.theme === 'light' ? 'bg-zinc-100 border-zinc-200' : 'bg-zinc-900 border-zinc-800/80'}`}>
              
              <button
                onClick={() => {
                  setActiveScreen('dashboard');
                  if (soundEnabled) {
                    try {
                      const context = new AudioContext();
                      const osc = context.createOscillator();
                      const gain = context.createGain();
                      osc.connect(gain);
                      gain.connect(context.destination);
                      osc.frequency.setValueAtTime(600, context.currentTime);
                      gain.gain.setValueAtTime(0.02, context.currentTime);
                      osc.start();
                      gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.08);
                      osc.stop(context.currentTime + 0.1);
                    } catch(err){}
                  }
                }}
                className={`flex flex-col items-center justify-center flex-1 py-1 text-center transition-all relative cursor-pointer`}
              >
                <div className={`p-1 px-3.5 rounded-full transition-colors ${
                  activeScreen === 'dashboard' 
                    ? 'bg-indigo-600 text-white' 
                    : settings.theme === 'light' ? 'text-zinc-400 hover:text-zinc-600' : 'text-zinc-500 hover:text-zinc-300'
                }`}>
                  <Clock className="w-4 h-4" />
                </div>
                <span className={`text-[8px] font-extrabold uppercase mt-1 tracking-wider ${settings.theme === 'light' ? 'text-zinc-500' : 'text-zinc-400'}`}>Inicio</span>
              </button>

              <button
                onClick={() => {
                  setActiveScreen('history');
                  if (soundEnabled) {
                    try {
                      const context = new AudioContext();
                      const osc = context.createOscillator();
                      const gain = context.createGain();
                      osc.connect(gain);
                      gain.connect(context.destination);
                      osc.frequency.setValueAtTime(620, context.currentTime);
                      gain.gain.setValueAtTime(0.02, context.currentTime);
                      osc.start();
                      gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.08);
                      osc.stop(context.currentTime + 0.1);
                    } catch(err){}
                  }
                }}
                className={`flex flex-col items-center justify-center flex-1 py-1 text-center transition-all relative cursor-pointer`}
              >
                <div className={`p-1 px-3.5 rounded-full transition-colors ${
                  activeScreen === 'history' 
                    ? 'bg-indigo-600 text-white' 
                    : settings.theme === 'light' ? 'text-zinc-400 hover:text-zinc-600' : 'text-zinc-500 hover:text-zinc-300'
                }`}>
                  <Calendar className="w-4 h-4" />
                </div>
                <span className={`text-[8px] font-extrabold uppercase mt-1 tracking-wider ${settings.theme === 'light' ? 'text-zinc-500' : 'text-zinc-400'}`}>Historial</span>
              </button>

              <button
                onClick={() => {
                  setActiveScreen('stats');
                  if (soundEnabled) {
                    try {
                      const context = new AudioContext();
                      const osc = context.createOscillator();
                      const gain = context.createGain();
                      osc.connect(gain);
                      gain.connect(context.destination);
                      osc.frequency.setValueAtTime(640, context.currentTime);
                      gain.gain.setValueAtTime(0.02, context.currentTime);
                      osc.start();
                      gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.08);
                      osc.stop(context.currentTime + 0.1);
                    } catch(err){}
                  }
                }}
                className={`flex flex-col items-center justify-center flex-1 py-1 text-center transition-all relative cursor-pointer`}
              >
                <div className={`p-1 px-3.5 rounded-full transition-colors ${
                  activeScreen === 'stats' 
                    ? 'bg-indigo-600 text-white' 
                    : settings.theme === 'light' ? 'text-zinc-400 hover:text-zinc-600' : 'text-zinc-500 hover:text-zinc-300'
                }`}>
                  <PieChart className="w-4 h-4" />
                </div>
                <span className={`text-[8px] font-extrabold uppercase mt-1 tracking-wider ${settings.theme === 'light' ? 'text-zinc-500' : 'text-zinc-400'}`}>Stats</span>
              </button>

              <button
                onClick={() => {
                  setActiveScreen('settings');
                  if (soundEnabled) {
                    try {
                      const context = new AudioContext();
                      const osc = context.createOscillator();
                      const gain = context.createGain();
                      osc.connect(gain);
                      gain.connect(context.destination);
                      osc.frequency.setValueAtTime(660, context.currentTime);
                      gain.gain.setValueAtTime(0.02, context.currentTime);
                      osc.start();
                      gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.08);
                      osc.stop(context.currentTime + 0.1);
                    } catch(err){}
                  }
                }}
                className={`flex flex-col items-center justify-center flex-1 py-1 text-center transition-all relative cursor-pointer`}
              >
                <div className={`p-1 px-3.5 rounded-full transition-colors ${
                  activeScreen === 'settings' 
                    ? 'bg-indigo-600 text-white' 
                    : settings.theme === 'light' ? 'text-zinc-400 hover:text-zinc-600' : 'text-zinc-500 hover:text-zinc-300'
                }`}>
                  <Settings className="w-4 h-4" />
                </div>
                <span className={`text-[8px] font-extrabold uppercase mt-1 tracking-wider ${settings.theme === 'light' ? 'text-zinc-500' : 'text-zinc-400'}`}>Ajustes</span>
              </button>

              <button
                onClick={() => {
                  setActiveScreen('about');
                  if (soundEnabled) {
                    try {
                      const context = new AudioContext();
                      const osc = context.createOscillator();
                      const gain = context.createGain();
                      osc.connect(gain);
                      gain.connect(context.destination);
                      osc.frequency.setValueAtTime(680, context.currentTime);
                      gain.gain.setValueAtTime(0.02, context.currentTime);
                      osc.start();
                      gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.08);
                      osc.stop(context.currentTime + 0.1);
                    } catch(err){}
                  }
                }}
                className={`flex flex-col items-center justify-center flex-1 py-1 text-center transition-all relative cursor-pointer`}
              >
                <div className={`p-1 px-3.5 rounded-full transition-colors ${
                  activeScreen === 'about' 
                    ? 'bg-indigo-600 text-white' 
                    : settings.theme === 'light' ? 'text-zinc-400 hover:text-zinc-600' : 'text-zinc-500 hover:text-zinc-300'
                }`}>
                  <Info className="w-4 h-4" />
                </div>
                <span className={`text-[8px] font-extrabold uppercase mt-1 tracking-wider ${settings.theme === 'light' ? 'text-zinc-500' : 'text-zinc-400'}`}>Info</span>
              </button>
            </div>

            {/* Android bottom system navigation pill button bar */}
            <div className={`absolute bottom-1 left-0 right-0 h-5 flex items-center justify-around px-8 select-none z-10 shrink-0 transition-colors duration-500 ${settings.theme === 'light' ? 'bg-zinc-100' : 'bg-zinc-900'}`}>
              <button
                className={`p-0.5 cursor-pointer transition-colors ${settings.theme === 'light' ? 'text-zinc-400 hover:text-zinc-800' : 'text-zinc-650 hover:text-zinc-300'}`}
                title="Atrás"
                onClick={() => {
                  if (activeScreen === 'dashboard') return;
                  setActiveScreen('dashboard');
                }}
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <button
                className={`p-1 rounded-full border cursor-pointer transition-colors ${settings.theme === 'light' ? 'border-zinc-300 hover:border-zinc-800' : 'border-zinc-650 hover:border-zinc-300'}`}
                title="Inicio"
                onClick={() => setActiveScreen('dashboard')}
              >
                <div className={`w-1.5 h-1.5 rounded-full transition-colors ${settings.theme === 'light' ? 'bg-zinc-300 hover:bg-zinc-800' : 'bg-zinc-650 hover:bg-zinc-300'}`}></div>
              </button>
              <button
                className={`border rounded-sm w-3 h-3 cursor-pointer transition-colors ${settings.theme === 'light' ? 'border-zinc-300 hover:border-zinc-800' : 'border-zinc-650 hover:border-zinc-300'}`}
                title="Aplicaciones"
                onClick={() => alert(`ModuTrack está utilizando SQLite/Room en la base de datos interna`)}
              ></button>
            </div>
            
          </div>
        </div>
      </div>
    </div>
  );
}
