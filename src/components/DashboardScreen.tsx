/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { AppSettings, OvertimeRecord, ModuleType } from '../types';
import { Calendar, Plus, Clock, TrendingUp, DollarSign, Briefcase, ChevronRight, CheckCircle2 } from 'lucide-react';

interface DashboardScreenProps {
  records: OvertimeRecord[];
  settings: AppSettings;
  onAddRecord: (date: string, type: ModuleType, notes: string) => void;
  onDeleteRecord: (id: string) => void;
}

export default function DashboardScreen({
  records,
  settings,
  onAddRecord,
  onDeleteRecord
}: DashboardScreenProps) {
  const [selectedModule, setSelectedModule] = useState<ModuleType>('modulo_1');
  const [notes, setNotes] = useState('');
  const [customDate, setCustomDate] = useState(new Date().toISOString().split('T')[0]);
  const [showSuccessToast, setShowSuccessToast] = useState(false);

  // Get current active month and year context
  const today = new Date();
  const currentYearStr = today.getFullYear().toString();
  const currentMonthStr = String(today.getMonth() + 1).padStart(2, '0');
  
  const [activeMonthFilter, setActiveMonthFilter] = useState(`${currentYearStr}-${currentMonthStr}`);

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    onAddRecord(customDate, selectedModule, notes || (selectedModule === 'modulo_1' ? 'Salida 16:00 hs' : 'Salida 18:00 hs'));
    setNotes('');
    setShowSuccessToast(true);
    setTimeout(() => setShowSuccessToast(false), 3000);
  };

  // Filter records by selected month
  const filteredRecords = records.filter(rec => rec.date.startsWith(activeMonthFilter));

  // Calculations
  const totalM1 = filteredRecords.filter(r => r.moduleType === 'modulo_1').length;
  const totalM2 = filteredRecords.filter(r => r.moduleType === 'modulo_2').length;
  const totalGained = filteredRecords.reduce((acc, r) => acc + r.amount, 0);
  const totalDays = filteredRecords.length;

  // We assume a standard working month is 20 days.
  // Weekly estimation and average is based on actual records.
  const weeklyGained = totalDays > 0 ? (totalGained / totalDays) * 5 : 0;

  // Create unique list of months available in records to fill Month Selector
  const availableMonths = Array.from(new Set(records.map(r => r.date.substring(0, 7)))).sort().reverse();
  if (!availableMonths.includes(activeMonthFilter)) {
    availableMonths.push(activeMonthFilter);
    availableMonths.sort().reverse();
  }

  const formatMonthName = (monthStr: string) => {
    const [year, month] = monthStr.split('-');
    const monthsSpanish = [
      'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
      'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
    ];
    return `${monthsSpanish[parseInt(month, 10) - 1]} ${year}`;
  };

  return (
    <div id="dashboard-screen" className="flex flex-col h-full space-y-4 overflow-y-auto pb-20 px-3 pt-2">
      {/* Dynamic Month Selector */}
      <div className="flex items-center justify-between bg-zinc-900/50 dark:bg-zinc-900/80 p-3 rounded-2xl border border-zinc-800">
        <div className="flex items-center space-x-2">
          <Calendar className="w-5 h-5 text-indigo-400" />
          <span className="text-sm font-medium text-zinc-300">Mes de Consulta:</span>
        </div>
        <select
          value={activeMonthFilter}
          onChange={(e) => setActiveMonthFilter(e.target.value)}
          className="bg-zinc-800 text-white text-sm font-semibold py-1 px-3 rounded-lg border border-zinc-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          {availableMonths.map((m) => (
            <option key={m} value={m}>
              {formatMonthName(m)}
            </option>
          ))}
        </select>
      </div>

      {/* Main Gained Widget */}
      <div className="relative overflow-hidden bg-gradient-to-br from-indigo-950 to-purple-950 p-5 rounded-3xl border border-indigo-700/50 shadow-xl">
        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-2xl -mr-4 -mt-4"></div>
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-purple-500/10 rounded-full blur-xl -ml-4 -mb-4"></div>
        
        <p className="text-xs font-semibold tracking-wider text-indigo-200/80 uppercase">
          Total Acumulado del Mes
        </p>
        <div className="flex items-baseline mt-1 space-x-1">
          <span className="text-3xl font-extrabold text-white tracking-tight">
            {settings.currency}{totalGained.toLocaleString()}
          </span>
          <span className="text-xs font-medium text-indigo-300/80 ml-1">cobro estimado</span>
        </div>

        <div className="grid grid-cols-2 gap-3 mt-4 pt-4 border-t border-indigo-900">
          <div>
            <p className="text-[10px] text-indigo-300 font-medium uppercase tracking-wider">Promedio Semanal Est.</p>
            <p className="text-base font-bold text-white mt-0.5">
              {settings.currency}{Math.round(weeklyGained).toLocaleString()}
            </p>
          </div>
          <div>
            <p className="text-[10px] text-indigo-300 font-medium uppercase tracking-wider">Días con Horas Extras</p>
            <p className="text-base font-bold text-white mt-0.5">{totalDays} {totalDays === 1 ? 'día' : 'días'}</p>
          </div>
        </div>
      </div>

      {/* Modules Dashboard Cards */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-zinc-900/60 p-3.5 rounded-2xl border border-zinc-800 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-teal-400 bg-teal-500/10 px-2.5 py-0.5 rounded-full uppercase">
              Módulo 1
            </span>
            <span className="text-xs font-medium text-zinc-400">Hasta 16 hs</span>
          </div>
          <div className="mt-4">
            <span className="text-2xl font-black text-white">{totalM1}</span>
            <span className="text-xs text-zinc-500 ml-1">realizados</span>
          </div>
          <p className="text-xs text-zinc-400 mt-1 border-t border-zinc-800/80 pt-1.5 flex justify-between">
            <span>Valor un:</span>
            <span className="text-white font-semibold">{settings.currency}{settings.module1Value.toLocaleString()}</span>
          </p>
        </div>

        <div className="bg-zinc-900/60 p-3.5 rounded-2xl border border-zinc-800 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-violet-400 bg-violet-500/10 px-2.5 py-0.5 rounded-full uppercase">
              Módulo 2
            </span>
            <span className="text-xs font-medium text-zinc-400">Hasta 18 hs</span>
          </div>
          <div className="mt-4">
            <span className="text-2xl font-black text-white">{totalM2}</span>
            <span className="text-xs text-zinc-500 ml-1">realizados</span>
          </div>
          <p className="text-xs text-zinc-400 mt-1 border-t border-zinc-800/80 pt-1.5 flex justify-between">
            <span>Valor un:</span>
            <span className="text-white font-semibold">{settings.currency}{settings.module2Value.toLocaleString()}</span>
          </p>
        </div>
      </div>

      {/* Log Daily Overtime Form */}
      <div className="bg-zinc-950 p-4 rounded-2xl border border-zinc-800 space-y-3">
        <div className="flex items-center space-x-2 border-b border-zinc-900 pb-2">
          <Clock className="w-5 h-5 text-indigo-400" />
          <h3 className="text-sm font-bold text-white uppercase tracking-wider">
            Registrar Jornada de hoy
          </h3>
        </div>

        <form onSubmit={handleRegister} className="space-y-3">
          {/* Module Pick Buttons */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setSelectedModule('modulo_1')}
              className={`p-3 rounded-xl border flex flex-col items-center transition-all ${
                selectedModule === 'modulo_1'
                  ? 'border-teal-500 bg-teal-500/10 text-teal-400'
                  : 'border-zinc-800 bg-zinc-900/40 text-zinc-400 hover:border-zinc-700'
              }`}
            >
              <span className="text-xs font-bold uppercase">Módulo 1</span>
              <span className="text-[10px] font-medium opacity-80 mt-0.5">Hasta 16:00 hs</span>
              <span className="text-sm font-extrabold mt-1">
                {settings.currency}{settings.module1Value.toLocaleString()}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setSelectedModule('modulo_2')}
              className={`p-3 rounded-xl border flex flex-col items-center transition-all ${
                selectedModule === 'modulo_2'
                  ? 'border-violet-500 bg-violet-500/10 text-violet-400'
                  : 'border-zinc-800 bg-zinc-900/40 text-zinc-400 hover:border-zinc-700'
              }`}
            >
              <span className="text-xs font-bold uppercase">Módulo 2</span>
              <span className="text-[10px] font-medium opacity-80 mt-0.5">Hasta 18:00 hs</span>
              <span className="text-sm font-extrabold mt-1">
                {settings.currency}{settings.module2Value.toLocaleString()}
              </span>
            </button>
          </div>

          {/* Quick Date Select */}
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div>
              <label className="block text-zinc-400 mb-1 font-medium">Fecha:</label>
              <input
                type="date"
                value={customDate}
                onChange={(e) => setCustomDate(e.target.value)}
                className="w-full bg-zinc-900 text-white rounded-lg p-2 border border-zinc-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-zinc-400 mb-1 font-medium">Nota rápida:</label>
              <input
                type="text"
                placeholder="Ej. Tareas de despliegue"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full bg-zinc-900 text-white rounded-lg p-2 border border-zinc-800 focus:outline-none focus:ring-1 focus:ring-indigo-500 placeholder-zinc-600 font-light text-ellipsis"
              />
            </div>
          </div>

          {/* Action Button */}
          <button
            type="submit"
            className="w-full bg-indigo-600 hover:bg-indigo-500 active:scale-95 text-white font-bold text-xs py-2 px-4 rounded-xl flex items-center justify-center space-x-1.5 transition-all cursor-pointer mt-1"
          >
            <Plus className="w-4 h-4" />
            <span>REGISTRAR HORAS EXTRAS</span>
          </button>
        </form>
      </div>

      {/* Success Notification simulation within Dashboard */}
      {showSuccessToast && (
        <div className="p-3 bg-zinc-900 border border-teal-500 text-teal-400 rounded-xl flex items-center space-x-2 animate-fade-in shadow-lg">
          <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
          <span className="text-xs font-semibold">¡Registrado correctamente en Room Database local!</span>
        </div>
      )}

      {/* Quick History List */}
      <div className="space-y-2">
        <div className="flex justify-between items-center px-1">
          <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-widest">
            Últimos Registros del Mes
          </h4>
          <span className="text-[10px] text-zinc-500 font-medium">Últimos {Math.min(filteredRecords.length, 3)}</span>
        </div>

        {filteredRecords.length === 0 ? (
          <div className="bg-zinc-900/30 border border-dashed border-zinc-800 p-6 text-center rounded-2xl text-xs text-zinc-500">
            No has cargado horas extras este mes. ¡Usa el formulario de arriba o responde la alarma!
          </div>
        ) : (
          <div className="space-y-2">
            {filteredRecords.slice(0, 3).map((rec) => {
              const [y, m, d] = rec.date.split('-');
              const formattedDate = settings.dateFormat === 'DD/MM/YYYY' ? `${d}/${m}/${y}` : rec.date;
              return (
                <div key={rec.id} className="bg-zinc-900/60 p-3 rounded-2xl border border-zinc-800/80 hover:bg-zinc-800/40 transition-colors flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className={`w-2.5 h-2.5 rounded-full ${
                      rec.moduleType === 'modulo_1' ? 'bg-teal-500' : 'bg-violet-500'
                    }`}></div>
                    <div>
                      <div className="flex items-center space-x-1.5Packed">
                        <span className="text-xs font-bold text-white capitalize">
                          {rec.moduleType.replace('_', ' ')}
                        </span>
                        <span className="text-[10px] text-zinc-500 font-mono">({formattedDate})</span>
                      </div>
                      <p className="text-[10px] text-zinc-400 font-light truncate max-w-[160px]">
                        {rec.notes || 'Sin descripción'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-extrabold text-white">
                      {settings.currency}{rec.amount.toLocaleString()}
                    </span>
                    <button
                      onClick={() => onDeleteRecord(rec.id)}
                      className="text-red-400 hover:text-red-300 text-[10px] hover:bg-red-500/10 p-1.5 rounded-lg active:scale-90 transition-all cursor-pointer"
                    >
                      Quitar
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
