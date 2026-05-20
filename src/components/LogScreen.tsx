/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { AppSettings, OvertimeRecord, ModuleType } from '../types';
import { Calendar as CalendarIcon, List, Search, Plus, Trash2, SlidersHorizontal, ChevronLeft, ChevronRight } from 'lucide-react';

interface LogScreenProps {
  records: OvertimeRecord[];
  settings: AppSettings;
  onAddRecord: (date: string, type: ModuleType, notes: string) => void;
  onDeleteRecord: (id: string) => void;
}

export default function LogScreen({
  records,
  settings,
  onAddRecord,
  onDeleteRecord
}: LogScreenProps) {
  const [viewMode, setViewMode] = useState<'calendar' | 'list'>('calendar');
  const [searchQuery, setSearchQuery] = useState('');
  const [moduleFilter, setModuleFilter] = useState<'all' | ModuleType>('all');
  
  // Calendar states
  const today = new Date();
  const [calYear, setCalYear] = useState(today.getFullYear());
  const [calMonth, setCalMonth] = useState(today.getMonth()); // 0-indexed (0 = Jan, 11 = Dec)

  // Navigate calendar months
  const prevMonth = () => {
    if (calMonth === 0) {
      setCalMonth(11);
      setCalYear(calYear - 1);
    } else {
      setCalMonth(calMonth - 1);
    }
  };

  const nextMonth = () => {
    if (calMonth === 11) {
      setCalMonth(0);
      setCalYear(calYear + 1);
    } else {
      setCalMonth(calMonth + 1);
    }
  };

  const spanishMonths = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
  ];

  // Days in month calculation
  const getDaysInMonth = (year: number, month: number) => {
    return new Date(year, month + 1, 0).getDate();
  };

  // First day of month offset
  const getFirstDayOffset = (year: number, month: number) => {
    // 0 = Sunday, 1 = Monday, etc. But we want Monday-based representation
    let offset = new Date(year, month, 1).getDay();
    return offset === 0 ? 6 : offset - 1; // convert Sunday=0 to index 6
  };

  const daysInMonth = getDaysInMonth(calYear, calMonth);
  const firstDayOffset = getFirstDayOffset(calYear, calMonth);

  // Generate calendar dates
  const calendarCells = [];
  for (let s = 0; s < firstDayOffset; s++) {
    calendarCells.push(null); // empty spots
  }
  for (let d = 1; d <= daysInMonth; d++) {
    calendarCells.push(d);
  }

  // Find record on a given calendar date
  const findRecordForDate = (dayNum: number) => {
    const formattedDate = `${calYear}-${String(calMonth + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
    return records.find(rec => rec.date === formattedDate);
  };

  // Handles fast tapping on a calendar date to log or cycle records
  const handleDayTap = (dayNum: number) => {
    const dateStr = `${calYear}-${String(calMonth + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
    const existing = records.find(rec => rec.date === dateStr);

    if (!existing) {
      // Toggle to modulo 1
      onAddRecord(dateStr, 'modulo_1', 'Carga rápida calendario');
    } else if (existing.moduleType === 'modulo_1') {
      // Toggle to modulo 2
      onDeleteRecord(existing.id);
      onAddRecord(dateStr, 'modulo_2', 'Carga rápida calendario');
    } else {
      // Delete/clear
      onDeleteRecord(existing.id);
    }
  };

  // Filter list
  const filteredListRecords = records.filter(rec => {
    const matchesSearch = rec.notes?.toLowerCase().includes(searchQuery.toLowerCase()) || rec.date.includes(searchQuery);
    const matchesModule = moduleFilter === 'all' || rec.moduleType === moduleFilter;
    return matchesSearch && matchesModule;
  });

  return (
    <div id="log-screen" className="flex flex-col h-full space-y-4 overflow-y-auto pb-20 px-3 pt-2">
      {/* View Switch / Quick Action */}
      <div className="flex bg-zinc-900/60 p-1 rounded-xl border border-zinc-800">
        <button
          onClick={() => setViewMode('calendar')}
          className={`flex-1 py-1.5 rounded-lg flex items-center justify-center space-x-1.5 text-xs font-semibold cursor-pointer transition-all ${
            viewMode === 'calendar' ? 'bg-indigo-600 text-white shadow' : 'text-zinc-400 hover:text-white'
          }`}
        >
          <CalendarIcon className="w-4 h-4" />
          <span>Calendario Laboral</span>
        </button>
        <button
          onClick={() => setViewMode('list')}
          className={`flex-1 py-1.5 rounded-lg flex items-center justify-center space-x-1.5 text-xs font-semibold cursor-pointer transition-all ${
            viewMode === 'list' ? 'bg-indigo-600 text-white shadow' : 'text-zinc-400 hover:text-white'
          }`}
        >
          <List className="w-4 h-4" />
          <span>Historial Detallado</span>
        </button>
      </div>

      {viewMode === 'calendar' ? (
        /* Calendar UI */
        <div className="bg-zinc-950 p-4 rounded-2xl border border-zinc-800 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">
              {spanishMonths[calMonth]} {calYear}
            </h3>
            <div className="flex items-center space-x-1">
              <button
                onClick={prevMonth}
                className="p-1 px-2.5 rounded-lg text-xs font-bold bg-zinc-900 border border-zinc-800 text-zinc-300 hover:bg-zinc-800 hover:text-white"
              >
                Anterior
              </button>
              <button
                onClick={nextMonth}
                className="p-1 px-2.5 rounded-lg text-xs font-bold bg-zinc-900 border border-zinc-800 text-zinc-300 hover:bg-zinc-800 hover:text-white"
              >
                Siguiente
              </button>
            </div>
          </div>

          {/* Quick Info Bar */}
          <div className="bg-zinc-900/40 p-2.5 rounded-xl border border-zinc-800 text-[10px] text-zinc-400 leading-relaxed">
            <span className="font-bold text-zinc-200">Tip de Control: </span> 
            Haz tap sobre cualquier día para cargar o cambiar el módulo. Puedes registrar con 3 estados:
            <div className="flex items-center space-x-3 mt-1.5">
              <span className="flex items-center space-x-1">
                <span className="w-2.5 h-2.5 rounded-full bg-zinc-800 border border-zinc-700"></span>
                <span>Normal</span>
              </span>
              <span className="flex items-center space-x-1">
                <span className="w-2.5 h-2.5 rounded-full bg-teal-500"></span>
                <span>Mod 1 (16h)</span>
              </span>
              <span className="flex items-center space-x-1">
                <span className="w-2.5 h-2.5 rounded-full bg-violet-500"></span>
                <span>Mod 2 (18h)</span>
              </span>
            </div>
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-1 text-center font-mono">
            {/* Days header */}
            {['LU', 'MA', 'MI', 'JU', 'VI', 'SÁ', 'DO'].map((day) => (
              <span key={day} className="text-[10px] font-bold text-zinc-500 py-1">{day}</span>
            ))}

            {/* Day cells */}
            {calendarCells.map((dayNum, idx) => {
              if (dayNum === null) {
                return <div key={`empty-${idx}`} className="p-2"></div>;
              }

              const record = findRecordForDate(dayNum);
              let borderStyle = 'border-zinc-900/60';
              let bgStyle = 'bg-zinc-900/35 hover:bg-zinc-800 text-zinc-300';
              
              if (record) {
                if (record.moduleType === 'modulo_1') {
                  bgStyle = 'bg-teal-500/20 text-teal-300 hover:bg-teal-500/30';
                  borderStyle = 'border-teal-500/60';
                } else if (record.moduleType === 'modulo_2') {
                  bgStyle = 'bg-violet-500/20 text-violet-300 hover:bg-violet-500/40';
                  borderStyle = 'border-violet-500/60';
                }
              }

              return (
                <button
                  type="button"
                  key={`day-${dayNum}`}
                  onClick={() => handleDayTap(dayNum)}
                  className={`p-1.5 py-2.5 text-xs font-semibold rounded-lg border cursor-pointer select-none transition-all ${bgStyle} ${borderStyle}`}
                >
                  <div>{dayNum}</div>
                  <div className="flex justify-center -space-x-1.5 mt-1">
                    {record && (
                      <span className={`w-1.5 h-1.5 rounded-full ${
                        record.moduleType === 'modulo_1' ? 'bg-teal-400' : 'bg-violet-400'
                      }`}></span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        /* List UI */
        <div className="space-y-3">
          {/* Filters Panel */}
          <div className="bg-zinc-950 p-3 rounded-2xl border border-zinc-800 space-y-2.5">
            <div className="flex items-center space-x-2">
              <SlidersHorizontal className="w-4 h-4 text-zinc-400" />
              <span className="text-xs font-bold text-zinc-300 uppercase tracking-wider">Filtros de búsqueda</span>
            </div>
            
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 w-4 h-4 text-zinc-600" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar por notas o fecha..."
                className="w-full bg-zinc-900 text-white rounded-lg p-2 pl-9 text-xs border border-zinc-800 focus:outline-none focus:ring-1 focus:ring-indigo-500 placeholder-zinc-600"
              />
            </div>

            <div className="flex space-x-1.5">
              <button
                onClick={() => setModuleFilter('all')}
                className={`flex-1 py-1 px-1.5 rounded-lg text-[10px] font-bold border transition-all cursor-pointer ${
                  moduleFilter === 'all'
                    ? 'bg-zinc-800 text-white border-zinc-700'
                    : 'bg-zinc-900/30 text-zinc-400 border-transparent hover:text-zinc-200'
                }`}
              >
                Todos
              </button>
              <button
                onClick={() => setModuleFilter('modulo_1')}
                className={`flex-1 py-1 px-1.5 rounded-lg text-[10px] font-bold border transition-all cursor-pointer ${
                  moduleFilter === 'modulo_1'
                    ? 'bg-teal-500/15 text-teal-400 border-teal-500/40'
                    : 'bg-zinc-900/30 text-zinc-400 border-transparent hover:text-zinc-200'
                }`}
              >
                Módulo 1
              </button>
              <button
                onClick={() => setModuleFilter('modulo_2')}
                className={`flex-1 py-1 px-1.5 rounded-lg text-[10px] font-bold border transition-all cursor-pointer ${
                  moduleFilter === 'modulo_2'
                    ? 'bg-violet-500/15 text-violet-400 border-violet-500/40'
                    : 'bg-zinc-900/30 text-zinc-400 border-transparent hover:text-zinc-200'
                }`}
              >
                Módulo 2
              </button>
            </div>
          </div>

          {/* List display */}
          <div className="space-y-2">
            {filteredListRecords.length === 0 ? (
              <div className="bg-zinc-900/30 border border-dashed border-zinc-800 p-10 text-center rounded-2xl text-xs text-zinc-500">
                Ningún registro coincide con los filtros aplicados.
              </div>
            ) : (
              filteredListRecords.map((rec) => {
                const [y, m, d] = rec.date.split('-');
                const formattedDate = settings.dateFormat === 'DD/MM/YYYY' ? `${d}/${m}/${y}` : rec.date;
                return (
                  <div key={rec.id} className="bg-zinc-900/60 p-3 rounded-2xl border border-zinc-800/80 flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className={`w-3 h-3 rounded-full flex-shrink-0 ${
                        rec.moduleType === 'modulo_1' ? 'bg-teal-500' : 'bg-violet-500'
                      }`}></div>
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="text-xs font-bold text-white capitalize">
                            {rec.moduleType.replace('_', ' ')}
                          </span>
                          <span className="text-[10px] text-zinc-500 font-mono">({formattedDate})</span>
                        </div>
                        <p className="text-[10px] text-zinc-400 font-light mt-0.5 leading-tight">
                          {rec.notes || 'Cargado desde el panel local.'}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2.5">
                      <span className="text-xs font-bold text-zinc-100">
                        {settings.currency}{rec.amount.toLocaleString()}
                      </span>
                      <button
                        onClick={() => onDeleteRecord(rec.id)}
                        className="text-red-400 hover:text-red-300 p-1 text-xs hover:bg-red-500/10 rounded-lg transition-all cursor-pointer"
                        title="Borrar entrada de base de datos"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
