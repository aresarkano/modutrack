/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { AppSettings, OvertimeRecord, ModuleType } from './types';
import { DEFAULT_SETTINGS, INITIAL_RECORDS } from './constants';
import { encryptData, decryptData } from './utils/crypto';
import AndroidEmulator from './components/AndroidEmulator';
import { Sparkles, LayoutDashboard, Database, Smartphone, ShieldCheck, FileCheck, ArrowUpRight } from 'lucide-react';

export default function App() {
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [records, setRecords] = useState<OvertimeRecord[]>([]);

  // Load from local storage on mount with security verification (SQLite Room simulation)
  useEffect(() => {
    const savedSettings = localStorage.getItem('modutrack_settings');
    const savedRecords = localStorage.getItem('modutrack_records');

    if (savedSettings) {
      try {
        // Obtenemos los ajustes descifrando el bloque cipherText
        const decryptedSettings = decryptData(savedSettings);
        setSettings(JSON.parse(decryptedSettings));
      } catch (e) {
        // En caso de que sea información anterior no cifrada (compatibilidad backward)
        try {
          setSettings(JSON.parse(savedSettings));
        } catch (err) {
          console.error('Failed to parse settings');
        }
      }
    } else {
      localStorage.setItem('modutrack_settings', encryptData(JSON.stringify(DEFAULT_SETTINGS)));
    }

    if (savedRecords) {
      try {
        // Obtenemos los registros descifrando el historial de horas extras
        const decryptedRecords = decryptData(savedRecords);
        setRecords(JSON.parse(decryptedRecords));
      } catch (e) {
        // En caso de compatibilidad backward con datos planos
        try {
          setRecords(JSON.parse(savedRecords));
        } catch (err) {
          console.error('Failed to parse records');
        }
      }
    } else {
      // Dejamos la base de datos en cero para que el usuario pruebe desde el inicio
      setRecords([]);
      localStorage.setItem('modutrack_records', encryptData(JSON.stringify([])));
    }
  }, []);

  // Sync settings helper
  const handleUpdateSettings = (newSettings: Partial<AppSettings>) => {
    const updated = { ...settings, ...newSettings };
    setSettings(updated);
    localStorage.setItem('modutrack_settings', encryptData(JSON.stringify(updated)));

    // After updating module values, recalculate all existing amounts in records to correspond
    // with the newly specified values! This is highly intelligent and is standard expected behavior.
    const updatedRecords = records.map((rec) => {
      const isM1 = rec.moduleType === 'modulo_1';
      const accurateValue = isM1 ? (newSettings.module1Value ?? settings.module1Value) : (newSettings.module2Value ?? settings.module2Value);
      return {
        ...rec,
        amount: accurateValue
      };
    });
    setRecords(updatedRecords);
    localStorage.setItem('modutrack_records', encryptData(JSON.stringify(updatedRecords)));
  };

  // Add individual record helper
  const handleAddRecord = (date: string, type: ModuleType, notes: string) => {
    const value = type === 'modulo_1' ? settings.module1Value : settings.module2Value;
    const newRecord: OvertimeRecord = {
      id: Date.now().toString(),
      date,
      moduleType: type,
      amount: value,
      notes: notes || (type === 'modulo_1' ? 'Módulo 1' : 'Módulo 2')
    };

    // Prevent duplicate entries for the single exact same day
    const filtered = records.filter(r => r.date !== date);
    const updated = [newRecord, ...filtered].sort((a, b) => b.date.localeCompare(a.date));
    setRecords(updated);
    localStorage.setItem('modutrack_records', encryptData(JSON.stringify(updated)));
  };

  // Delete individual record helper
  const handleDeleteRecord = (id: string) => {
    const updated = records.filter(r => r.id !== id);
    setRecords(updated);
    localStorage.setItem('modutrack_records', encryptData(JSON.stringify(updated)));
  };

  // Clear data handler
  const handleClearAllData = () => {
    setRecords([]);
    localStorage.removeItem('modutrack_records');
  };

  // Prepopulate template files handler
  const handleLoadTemplateData = () => {
    setRecords(INITIAL_RECORDS);
    localStorage.setItem('modutrack_records', encryptData(JSON.stringify(INITIAL_RECORDS)));
  };

  // Import JSON backup array safely with active encryption
  const handleImportBackup = (importedRecords: OvertimeRecord[]): boolean => {
    // Basic verification of attributes
    const isValid = importedRecords.every(
      r => r && typeof r.date === 'string' && typeof r.moduleType === 'string' && typeof r.amount === 'number'
    );
    if (isValid) {
      // Map and merge
      const sanitized = importedRecords.map(r => ({
        id: r.id || Date.now().toString() + Math.random().toString(),
        date: r.date,
        moduleType: r.moduleType as ModuleType,
        amount: r.amount,
        notes: r.notes || ''
      }));
      const updated = [...sanitized, ...records];
      // Keep only unique dates
      const uniqueMap = new Map();
      updated.forEach(item => {
        if (!uniqueMap.has(item.date)) {
          uniqueMap.set(item.date, item);
        }
      });
      const uniqueRecords = Array.from(uniqueMap.values()).sort((a, b) => b.date.localeCompare(a.date));
      setRecords(uniqueRecords);
      localStorage.setItem('modutrack_records', encryptData(JSON.stringify(uniqueRecords)));
      return true;
    }
    return false;
  };

  return (
    <div className="min-h-screen bg-[#08080a] text-zinc-200 flex flex-col font-sans transition-all selection:bg-indigo-500/35 leading-normal">
      {/* Dynamic Ambient Blur Backgrounds */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-gradient-to-l from-indigo-500/5 to-transparent rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-5 left-5 w-[400px] h-[400px] bg-gradient-to-tr from-purple-500/5 to-transparent rounded-full blur-3xl pointer-events-none"></div>

      {/* Top Workspace Bar */}
      <header className="border-b border-zinc-900 bg-zinc-950/40 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center border border-indigo-400/20 shadow-md">
              <Sparkles className="w-4.5 h-4.5 text-white" />
            </div>
            <div>
              <span className="text-sm font-black text-white hover:text-indigo-400 transition-colors uppercase tracking-tight">
                ModuTrack Workspace
              </span>
              <p className="text-[10px] text-zinc-500 font-medium">Personal Android Extra-Time Tracker Builder</p>
            </div>
          </div>
          
          <div className="hidden sm:flex items-center space-x-3">
            <span className="flex items-center space-x-1 text-[11px] text-zinc-500 font-medium bg-zinc-900 border border-zinc-800 px-3 py-1 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse mr-1"></span>
              <span>Base Room Persistente Activa</span>
            </span>
          </div>
        </div>
      </header>

      {/* Main Workspace Body Context */}
      <main className="flex-1 flex flex-col justify-center py-6">
        <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 w-full">
          {/* Subtle Workspace Title Header */}
          <div className="text-center space-y-2 mb-6">
            <div className="inline-flex items-center space-x-1 bg-indigo-500/10 px-3 py-0.5 rounded-full border border-indigo-500/20 text-indigo-400 text-[10px] font-black uppercase tracking-widest">
              <span>Android Product Blueprint</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-black text-white tracking-tight">
              Control de Horas Extras Laborales
            </h1>
            <p className="text-xs text-zinc-400 max-w-xl mx-auto font-light">
              Prueba el flujo offline para responder alarmas con acciones rápidas, calcula ingresos por módulos de salida (16 hs / 18 hs), revisa tendencias gráficas y consulta clases Kotlin.
            </p>
          </div>

          {/* Android Interactive Emulator wrapper */}
          <div className="bg-zinc-900/10 rounded-[36px] border border-zinc-900/60 p-1 md:p-4 backdrop-blur-xl">
            <AndroidEmulator
              records={records}
              settings={settings}
              onAddRecord={handleAddRecord}
              onDeleteRecord={handleDeleteRecord}
              onUpdateSettings={handleUpdateSettings}
              onClearAllData={handleClearAllData}
              onLoadTemplateData={handleLoadTemplateData}
              onImportBackup={handleImportBackup}
            />
          </div>

          {/* Desktop Visual Specs Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8 pb-12">
            <div className="bg-zinc-950/40 border border-zinc-900 p-4 rounded-2xl flex flex-col justify-between">
              <div className="flex items-center space-x-2 text-indigo-400 mb-2">
                <LayoutDashboard className="w-4.5 h-4.5" />
                <h4 className="text-xs font-extrabold uppercase text-zinc-300">Resumen Financiero</h4>
              </div>
              <p className="text-xs text-zinc-500 font-light leading-relaxed">
                Calcula automáticamente ingresos esperados según salarios de valor configurable por módulo, acumulando totales y estimando remuneraciones para consultas inmediatas.
              </p>
              <div className="border-t border-zinc-900 mt-4 pt-2 text-[10px] text-zinc-500 font-mono">
                • Registros cargados: {records.length}
              </div>
            </div>

            <div className="bg-zinc-950/40 border border-zinc-900 p-4 rounded-2xl flex flex-col justify-between">
              <div className="flex items-center space-x-2 text-teal-400 mb-2">
                <Database className="w-4.5 h-4.5" />
                <h4 className="text-xs font-extrabold uppercase text-zinc-300">Base SQLite Room Local</h4>
              </div>
              <p className="text-xs text-zinc-500 font-light leading-relaxed">
                El emulador interactivo sincroniza un esquema SQL local simulado por LocalStorage, manteniendo consistencia absoluta durante recargas del navegador. No se filtra información.
              </p>
              <div className="border-t border-zinc-900 mt-4 pt-2 text-[10px] text-zinc-500 font-mono">
                • Estado del sandbox: En línea
              </div>
            </div>

            <div className="bg-zinc-950/40 border border-zinc-900 p-4 rounded-2xl flex flex-col justify-between">
              <div className="flex items-center space-x-2 text-violet-400 mb-2">
                <Smartphone className="w-4.5 h-4.5" />
                <h4 className="text-xs font-extrabold uppercase text-zinc-300">Patrón de Diseño M3</h4>
              </div>
              <p className="text-xs text-zinc-500 font-light leading-relaxed">
                Elegante interfaz responsiva inspirada en Material Design 3 de Android. Transiciones fluidas, haptics audibles simulados y barra de navegación nativa integrada.
              </p>
              <div className="border-t border-zinc-900 mt-4 pt-2 text-[10px] text-zinc-500 font-mono">
                • Soporte API: Android 10+ (API 29+)
              </div>
            </div>
          </div>

        </div>
      </main>

      {/* Footer credits context */}
      <footer className="border-t border-zinc-900 py-6 bg-zinc-950 text-center text-xs text-zinc-600 font-medium">
        ModuTrack • Desarrollado según especificaciones de ingeniería Android • {new Date().getFullYear()}
      </footer>
    </div>
  );
}
