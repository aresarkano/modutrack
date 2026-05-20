/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { AppSettings, OvertimeRecord } from '../types';
import {
  Settings,
  DollarSign,
  Clock,
  Trash2,
  Download,
  Upload,
  Database,
  Volume2,
  FileCode,
  Copy,
  Check,
  RotateCcw,
  Mail,
  Sun,
  Moon
} from 'lucide-react';
import * as kotlinCodes from '../androidRoomCode';
import { encryptData, decryptData } from '../utils/crypto';

interface SettingsScreenProps {
  settings: AppSettings;
  onUpdateSettings: (newSettings: Partial<AppSettings>) => void;
  onClearAllData: () => void;
  onLoadTemplateData: () => void;
  onImportBackup: (importedRecords: OvertimeRecord[]) => boolean;
  records: OvertimeRecord[];
}

type CodeTab = 'entity' | 'dao' | 'db' | 'preferences' | 'worker';

export default function SettingsScreen({
  settings,
  onUpdateSettings,
  onClearAllData,
  onLoadTemplateData,
  onImportBackup,
  records
}: SettingsScreenProps) {
  const [val1, setVal1] = useState(settings.module1Value);
  const [val2, setVal2] = useState(settings.module2Value);
  const [alarmTime, setAlarmTime] = useState(settings.notificationTime);
  const [currency, setCurrency] = useState(settings.currency);
  const [userEmail, setUserEmail] = useState(settings.userEmail || '');
  const [theme, setTheme] = useState(settings.theme);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  
  // Backup file inputs
  const [backupJsonText, setBackupJsonText] = useState('');
  const [showCodeExplorer, setShowCodeExplorer] = useState(false);
  const [activeCodeTab, setActiveCodeTab] = useState<CodeTab>('entity');
  const [backupSuccess, setBackupSuccess] = useState<string | null>(null);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateSettings({
      module1Value: Number(val1),
      module2Value: Number(val2),
      notificationTime: alarmTime,
      currency: currency,
      userEmail: userEmail,
      theme: theme
    });
    setBackupSuccess('Configuración guardada en LocalStorage');
    setTimeout(() => setBackupSuccess(null), 3000);
  };

  // Export JSON backup trigger - Cifrado y empaquetado seguro para evitar fugas de información
  const handleExportBackup = () => {
    // Para mitigar cualquier fuga en archivos descargados, encapsulamos el contenido bajo cifrado simétrico
    const secureBackupEnvelope = {
      type: "modutrack_encrypted_backup",
      generatedAt: new Date().toISOString(),
      payload: encryptData(JSON.stringify(records))
    };
    
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(secureBackupEnvelope, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `modutrack_secured_backup_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    setBackupSuccess('Backup cifrado exportado con éxito');
    setTimeout(() => setBackupSuccess(null), 3000);
  };

  // Import JSON backup text trigger - Soporta tanto formato plano como formato cifrado seguro auto-detectado
  const handleImportText = () => {
    try {
      const cleanInput = backupJsonText.trim();
      let recordsToImport: any[] = [];
      
      const parsedObj = JSON.parse(cleanInput);
      
      if (parsedObj && typeof parsedObj === 'object' && parsedObj.type === "modutrack_encrypted_backup" && parsedObj.payload) {
        // Formato seguro descifrado al vuelo
        const decryptedStr = decryptData(parsedObj.payload);
        recordsToImport = JSON.parse(decryptedStr);
      } else if (Array.isArray(parsedObj)) {
        // Compatibilidad con registros planos anteriores
        recordsToImport = parsedObj;
      } else {
        alert('Formato de backup desconocido o dañado.');
        return;
      }

      if (Array.isArray(recordsToImport)) {
        const success = onImportBackup(recordsToImport);
        if (success) {
          setBackupJsonText('');
          setBackupSuccess('¡Backup importado y cifrado localmente con éxito!');
        } else {
          alert('El formato de los registros no es correcto.');
        }
      } else {
        alert('El backup descifrado no contiene un arreglo de registros válido.');
      }
    } catch (e) {
      // También probamos si es un string cifrado directo sin la envoltura de objeto
      try {
        const decryptedStr = decryptData(backupJsonText.trim());
        const parsed = JSON.parse(decryptedStr);
        if (Array.isArray(parsed)) {
          const success = onImportBackup(parsed);
          if (success) {
            setBackupJsonText('');
            setBackupSuccess('¡Backup cifrado directo importado con éxito!');
            return;
          }
        }
      } catch (err) {
        // Ignoramos error del segundo intento
      }
      alert('Error de formato o descifrado. Por favor, verifique el contenido del backup.');
    }
    setTimeout(() => setBackupSuccess(null), 3000);
  };

  const handleCopyCode = (code: string, key: string) => {
    navigator.clipboard.writeText(code);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const getKotlinCode = () => {
    switch (activeCodeTab) {
      case 'entity': return { name: 'OvertimeRecord.kt', code: kotlinCodes.kotlinRoomEntityCode };
      case 'dao': return { name: 'OvertimeDao.kt', code: kotlinCodes.kotlinDaoCode };
      case 'db': return { name: 'AppDatabase.kt', code: kotlinCodes.kotlinDatabaseCode };
      case 'preferences': return { name: 'SettingsRepository.kt', code: kotlinCodes.kotlinSettingsStoreCode };
      case 'worker': return { name: 'DailyReminderWorker.kt', code: kotlinCodes.kotlinWorkManagerCode };
    }
  };

  const currentCode = getKotlinCode();

  return (
    <div id="settings-screen" className="flex flex-col h-full space-y-4 overflow-y-auto pb-20 px-3 pt-2">
      <div className="bg-zinc-950 p-4 rounded-2xl border border-zinc-800 space-y-4">
        <div className="flex items-center space-x-2 border-b border-zinc-950 pb-2">
          <Settings className="w-5 h-5 text-indigo-400" />
          <h3 className="text-sm font-bold text-white uppercase tracking-wider">
            Valores de los Módulos
          </h3>
        </div>

        <form onSubmit={handleSave} className="space-y-3.5">
          <div className="grid grid-cols-2 gap-3 text-xs font-semibold">
            <div>
              <label className="block text-zinc-400 mb-1">Módulo 1 (Hasta 16:00hs):</label>
              <div className="relative">
                <span className="absolute left-2.5 top-2.5 text-zinc-500 font-mono">{currency}</span>
                <input
                  type="number"
                  value={val1}
                  onChange={(e) => setVal1(Number(e.target.value))}
                  className="w-full bg-zinc-900 text-white rounded-lg p-2 pl-7 border border-zinc-800 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-zinc-400 mb-1">Módulo 2 (Hasta 18:00hs):</label>
              <div className="relative">
                <span className="absolute left-2.5 top-2.5 text-zinc-500 font-mono">{currency}</span>
                <input
                  type="number"
                  value={val2}
                  onChange={(e) => setVal2(Number(e.target.value))}
                  className="w-full bg-zinc-900 text-white rounded-lg p-2 pl-7 border border-zinc-800 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block text-zinc-400 mb-1">Moneda:</label>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="w-full bg-zinc-900 text-white rounded-lg p-2 border border-zinc-800 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-medium"
              >
                <option value="$">$ (Pesos)</option>
                <option value="USD">USD (Dólares)</option>
                <option value="€">€ (Euros)</option>
                <option value="S/">S/ (Soles)</option>
                <option value="CLP">CLP (Pesos Chilenos)</option>
              </select>
            </div>

            <div>
              <label className="block text-zinc-400 mb-1 font-semibold">Alarma Diaria:</label>
              <div className="relative">
                <Clock className="absolute right-2.5 top-2.5 w-4 h-4 text-zinc-500" />
                <input
                  type="text"
                  value={alarmTime}
                  onChange={(e) => setAlarmTime(e.target.value)}
                  placeholder="Ej. 18:00"
                  className="w-full bg-zinc-900 border-zinc-800 dark:bg-zinc-900 text-white rounded-lg p-2 border focus:outline-none focus:ring-1 focus:ring-indigo-500 font-semibold"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 text-xs">
            <div>
              <label className="block text-zinc-400 mb-1 font-semibold">Correo Electrónico (Reportes):</label>
              <div className="relative">
                <Mail className="absolute right-2.5 top-2.5 w-4 h-4 text-zinc-500" />
                <input
                  type="email"
                  value={userEmail}
                  onChange={(e) => setUserEmail(e.target.value)}
                  placeholder="usuario@ejemplo.com"
                  className="w-full bg-zinc-900 border-zinc-800 dark:bg-zinc-900 text-white rounded-lg p-2 border focus:outline-none focus:ring-1 focus:ring-indigo-500 font-semibold"
                />
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs text-zinc-400 font-semibold uppercase tracking-wider">Tema de la Aplicación:</label>
            <div className="flex bg-zinc-900 p-1 rounded-xl border border-zinc-800">
              <button
                type="button"
                onClick={() => setTheme('light')}
                className={`flex-1 flex items-center justify-center space-x-2 py-2 rounded-lg text-xs font-bold transition-all ${
                  theme === 'light' ? 'bg-white text-black' : 'text-zinc-500 hover:text-zinc-300'
                }`}
              >
                <Sun className="w-3.5 h-3.5" />
                <span>Claro</span>
              </button>
              <button
                type="button"
                onClick={() => setTheme('dark')}
                className={`flex-1 flex items-center justify-center space-x-2 py-2 rounded-lg text-xs font-bold transition-all ${
                  theme === 'dark' ? 'bg-indigo-600 text-white shadow' : 'text-zinc-500 hover:text-zinc-300'
                }`}
              >
                <Moon className="w-3.5 h-3.5" />
                <span>Oscuro</span>
              </button>
            </div>
          </div>

          <div className="flex justify-between items-center border-t border-zinc-900 pt-3">
            <span className="text-[10px] text-zinc-500 font-medium leading-tight">
              Los cambios se guardan localmente mediante persistencia segura a nivel applet.
            </span>
            <button
              type="submit"
              className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs py-1.5 px-4 rounded-lg cursor-pointer transition-all active:scale-95 flex-shrink-0"
            >
              Guardar Config
            </button>
          </div>
        </form>
      </div>

      {backupSuccess && (
        <div className="p-3 bg-teal-500/10 border border-teal-500 text-teal-400 rounded-xl text-xs font-bold text-center animate-fade-in shadow">
          {backupSuccess}
        </div>
      )}

      {/* Demo template & Restore tools */}
      <div className="bg-zinc-950 p-4 rounded-2xl border border-zinc-800 space-y-3">
        <div className="flex items-center space-x-2 border-b border-zinc-900 pb-2">
          <Database className="w-5 h-5 text-indigo-400" />
          <h3 className="text-sm font-bold text-white uppercase tracking-wider">
            Datos y Backups Locales
          </h3>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={onLoadTemplateData}
            className="p-2.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 rounded-xl border border-zinc-800 text-xs font-semibold flex flex-col items-center justify-center space-y-1 cursor-pointer transition-all active:scale-95"
            title="Carga de demostración pre-poblada"
          >
            <RotateCcw className="w-4 h-4 text-teal-400" />
            <span className="text-[10px] uppercase font-black">Cargar Demo</span>
            <span className="text-[9px] text-zinc-500">Poblar meses anteriores</span>
          </button>

          <button
            onClick={handleExportBackup}
            className="p-2.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 rounded-xl border border-zinc-800 text-xs font-semibold flex flex-col items-center justify-center space-y-1 cursor-pointer transition-all active:scale-95"
            title="Descargar archivo JSON"
          >
            <Download className="w-4 h-4 text-indigo-400" />
            <span className="text-[10px] uppercase font-black">Exportar JSON</span>
            <span className="text-[9px] text-zinc-500">Descargar copia de resguardo</span>
          </button>
        </div>

        <div className="space-y-2 mt-2">
          <label className="block text-xs text-zinc-400 font-semibold">Cargar/Restaurar por texto JSON:</label>
          <div className="flex space-x-1">
            <input
              type="text"
              value={backupJsonText}
              onChange={(e) => setBackupJsonText(e.target.value)}
              placeholder='Pega aquí tu backup [ { "date": ... } ]'
              className="flex-1 bg-zinc-900 text-white rounded-lg p-2 text-[10px] border border-zinc-800 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono placeholder-zinc-700"
            />
            <button
              onClick={handleImportText}
              disabled={!backupJsonText}
              className={`p-2 rounded-lg text-xs font-bold font-mono transition-all uppercase cursor-pointer ${
                backupJsonText 
                  ? 'bg-emerald-600 hover:bg-emerald-500 text-white' 
                  : 'bg-zinc-900 text-zinc-600 border border-zinc-800 cursor-not-allowed'
              }`}
            >
              Cargar
            </button>
          </div>
        </div>

        <div className="border-t border-zinc-900 pt-3">
          <button
            onClick={() => {
              if (confirm('¿Está seguro de querer borrar todos los datos locales?')) {
                onClearAllData();
              }
            }}
            className="w-full bg-red-900/10 hover:bg-red-900/20 text-red-400 text-xs font-bold py-2 px-4 rounded-xl border border-red-900/40 cursor-pointer flex items-center justify-center space-x-2 transition-all active:scale-95"
          >
            <Trash2 className="w-4 h-4" />
            <span>LIMPIAR TODA LA BASE DE DATOS</span>
          </button>
        </div>
      </div>

      {/* Kotlin Room DB Blueprint for real Android development */}
      <div className="bg-zinc-950 p-4 rounded-2xl border border-zinc-800 space-y-3">
        <button
          onClick={() => setShowCodeExplorer(!showCodeExplorer)}
          className="w-full flex items-center justify-between font-bold text-zinc-300 text-xs uppercase cursor-pointer hover:text-white transition-all bg-zinc-900/30 p-2.5 rounded-xl border border-zinc-800"
        >
          <div className="flex items-center space-x-2">
            <FileCode className="w-4 h-4 text-indigo-400" />
            <span>Código Fuente Kotlin Android Room </span>
          </div>
          <span className="text-indigo-400 text-xs font-normal">
            {showCodeExplorer ? 'Ocultar' : 'Ver Clases Kotlin'}
          </span>
        </button>

        {showCodeExplorer && (
          <div className="space-y-4 pt-2">
            <p className="text-[10px] text-zinc-400 leading-relaxed font-light">
              La arquitectura del backend móvil está completamente modelada. Aquí puedes consultar y copiar la implementación en Kotlin de la base de datos Room para persistencia local.
            </p>

            {/* Kotlin Tabs Selector */}
            <div className="flex flex-wrap gap-1 bg-zinc-900/75 p-1 rounded-xl border border-zinc-800">
              <button
                onClick={() => setActiveCodeTab('entity')}
                className={`px-2 py-1 rounded-lg text-[9px] font-bold cursor-pointer transition-all ${
                  activeCodeTab === 'entity' ? 'bg-indigo-600 text-white' : 'text-zinc-500 hover:text-zinc-300'
                }`}
              >
                Entity.kt
              </button>
              <button
                onClick={() => setActiveCodeTab('dao')}
                className={`px-2 py-1 rounded-lg text-[9px] font-bold cursor-pointer transition-all ${
                  activeCodeTab === 'dao' ? 'bg-indigo-600 text-white' : 'text-zinc-500 hover:text-zinc-300'
                }`}
              >
                Dao.kt
              </button>
              <button
                onClick={() => setActiveCodeTab('db')}
                className={`px-2 py-1 rounded-lg text-[9px] font-bold cursor-pointer transition-all ${
                  activeCodeTab === 'db' ? 'bg-indigo-600 text-white' : 'text-zinc-500 hover:text-zinc-300'
                }`}
              >
                AppDatabase.kt
              </button>
              <button
                onClick={() => setActiveCodeTab('preferences')}
                className={`px-2 py-1 rounded-lg text-[9px] font-bold cursor-pointer transition-all ${
                  activeCodeTab === 'preferences' ? 'bg-indigo-600 text-white' : 'text-zinc-500 hover:text-zinc-300'
                }`}
              >
                Preferences.kt
              </button>
              <button
                onClick={() => setActiveCodeTab('worker')}
                className={`px-2 py-1 rounded-lg text-[9px] font-bold cursor-pointer transition-all ${
                  activeCodeTab === 'worker' ? 'bg-indigo-600 text-white' : 'text-zinc-500 hover:text-zinc-300'
                }`}
              >
                WorkManager.kt
              </button>
            </div>

            {/* Code Field */}
            <div className="relative">
              <button
                onClick={() => handleCopyCode(currentCode?.code || '', activeCodeTab)}
                className="absolute right-2 top-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 p-1.5 rounded-lg active:scale-90 transition-all cursor-pointer border border-zinc-700"
                title="Copiar código"
              >
                {copiedKey === activeCodeTab ? (
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
              </button>

              <p className="text-[10px] font-bold text-zinc-500 font-mono mb-1">{currentCode?.name}</p>
              <pre className="p-3 bg-zinc-950 border border-zinc-900 rounded-xl max-h-48 overflow-y-auto text-[9px] text-zinc-300 font-mono leading-relaxed whitespace-pre scrollbar-thin">
                {currentCode?.code}
              </pre>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
