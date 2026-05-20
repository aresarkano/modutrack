/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { AppSettings, OvertimeRecord } from '../types';
import { BarChart3, PieChart, TrendingUp, DollarSign, Calendar, Mail } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface StatsScreenProps {
  records: OvertimeRecord[];
  settings: AppSettings;
}

export default function StatsScreen({ records, settings }: StatsScreenProps) {
  const [activeChartTab, setActiveChartTab] = useState<'earnings' | 'ratios'>('earnings');

  // Calculate historical monthly data
  const monthlyData: { [key: string]: { m1: number; m2: number; total: number } } = {};
  
  records.forEach(rec => {
    const monthKey = rec.date.substring(0, 7); // "YYYY-MM"
    if (!monthlyData[monthKey]) {
      monthlyData[monthKey] = { m1: 0, m2: 0, total: 0 };
    }
    if (rec.moduleType === 'modulo_1') {
      monthlyData[monthKey].m1 += 1;
    } else {
      monthlyData[monthKey].m2 += 1;
    }
    monthlyData[monthKey].total += rec.amount;
  });

  const monthsSpanish = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];

  const formatMonthLabel = (key: string) => {
    const [year, month] = key.split('-');
    return `${monthsSpanish[parseInt(month, 10) - 1]} '${year.slice(2)}`;
  };

  // Convert monthly data to safe sorted array for Recharts
  const chartData = Object.keys(monthlyData).map(key => {
    return {
      name: formatMonthLabel(key),
      total: monthlyData[key].total,
      fullName: key
    };
  }).sort((a, b) => a.fullName.localeCompare(b.fullName));

  // Peak earnings calculations
  let maxMonth = '';
  let maxEarnings = 0;
  let historicalTotal = 0;
  let totalM1 = 0;
  let totalM2 = 0;

  chartData.forEach(item => {
    historicalTotal += item.total;
    if (item.total > maxEarnings) {
      maxEarnings = item.total;
      maxMonth = item.fullName;
    }
  });

  records.forEach(rec => {
    if (rec.moduleType === 'modulo_1') totalM1 += 1;
    else totalM2 += 1;
  });

  const totalModCount = totalM1 + totalM2;
  const m1Percentage = totalModCount > 0 ? Math.round((totalM1 / totalModCount) * 100) : 0;
  const m2Percentage = totalModCount > 0 ? Math.round((totalM2 / totalModCount) * 100) : 0;

  const handleSendEmail = () => {
    if (!settings.userEmail) {
      alert('Por favor, configura tu correo electrónico en Ajustes primero.');
      return;
    }
    
    const subject = encodeURIComponent(`Reporte de Horas Extras - ModuTrack`);
    let bodyText = `Resumen Histórico de ModuTrack\n\n`;
    bodyText += `Total Acumulado: ${settings.currency}${historicalTotal.toLocaleString()}\n`;
    bodyText += `Mes Récord: ${maxMonth ? formatMonthLabel(maxMonth) : 'N/A'}\n\n`;
    bodyText += `Desglose por Mes:\n`;
    
    chartData.forEach(d => {
      bodyText += `- ${d.name}: ${settings.currency}${d.total.toLocaleString()}\n`;
    });

    const body = encodeURIComponent(bodyText);
    window.location.href = `mailto:${settings.userEmail}?subject=${subject}&body=${body}`;
  };

  return (
    <div id="stats-screen" className="flex flex-col h-full space-y-4 overflow-y-auto pb-20 px-3 pt-2">
      {/* Historical summary metrics */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-zinc-900/60 p-3.5 rounded-2xl border border-zinc-800">
          <div className="flex items-center space-x-1.5 text-indigo-400">
            <DollarSign className="w-4 h-4" />
            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Histórico Total</span>
          </div>
          <p className="text-xl font-extrabold text-white mt-2">
            {settings.currency}{historicalTotal.toLocaleString()}
          </p>
          <p className="text-[10px] text-zinc-500 mt-1">Acumulado total registrado</p>
        </div>

        <div className="bg-zinc-900/60 p-3.5 rounded-2xl border border-zinc-800">
          <div className="flex items-center space-x-1.5 text-teal-400">
            <Calendar className="w-4 h-4" />
            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Mes Récord</span>
          </div>
          <p className="text-xl font-extrabold text-white mt-2 truncate">
            {maxMonth ? formatMonthLabel(maxMonth) : 'N/A'}
          </p>
          <p className="text-[10px] text-zinc-500 mt-1">
            {maxMonth ? `${settings.currency}${maxEarnings.toLocaleString()}` : 'Sin datos'}
          </p>
        </div>
      </div>

      {/* Interactive Tabs */}
      <div className="flex bg-zinc-900/60 p-1 rounded-xl border border-zinc-800">
        <button
          onClick={() => setActiveChartTab('earnings')}
          className={`flex-1 py-1 text-xs font-semibold rounded-lg flex items-center justify-center space-x-1.5 transition-all cursor-pointer ${
            activeChartTab === 'earnings' ? 'bg-indigo-600 text-white shadow' : 'text-zinc-400 hover:text-white'
          }`}
        >
          <BarChart3 className="w-3.5 h-3.5" />
          <span>Frecuencia Mensual</span>
        </button>
        <button
          onClick={() => setActiveChartTab('ratios')}
          className={`flex-1 py-1 text-xs font-semibold rounded-lg flex items-center justify-center space-x-1.5 transition-all cursor-pointer ${
            activeChartTab === 'ratios' ? 'bg-indigo-600 text-white shadow' : 'text-zinc-400 hover:text-white'
          }`}
        >
          <PieChart className="w-3.5 h-3.5" />
          <span>Relación de Módulos</span>
        </button>
      </div>

      {/* Selected Chart Card Container */}
      <div className="bg-zinc-950 p-4 rounded-2xl border border-zinc-800 flex flex-col items-center">
        {activeChartTab === 'earnings' ? (
          /* Recharts BarChart representing Monthly Earnings */
          <div className="w-full space-y-4">
            <div className="flex justify-between items-center header">
              <span className="text-xs font-bold text-zinc-300 uppercase tracking-wider">
                Cobros Mensuales Interactivos
              </span>
              <TrendingUp className="w-4 h-4 text-indigo-400" />
            </div>

            {chartData.length === 0 ? (
              <div className="py-12 text-center text-xs text-zinc-500">
                Registra horas extras para visualizar el gráfico.
              </div>
            ) : (
              <div className="w-full h-40 mt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                    <XAxis 
                      dataKey="name" 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fill: '#71717a', fontSize: 10 }}
                    />
                    <YAxis 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fill: '#71717a', fontSize: 10 }}
                    />
                    <Tooltip 
                      cursor={{ fill: 'rgba(99, 102, 241, 0.1)' }}
                      contentStyle={{ backgroundColor: '#18181b', borderColor: '#3f3f46', borderRadius: '8px', fontSize: '12px' }}
                      itemStyle={{ color: '#a5b4fc' }}
                    />
                    <Bar dataKey="total" radius={[4, 4, 0, 0]}>
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={index === chartData.length - 1 ? '#6366f1' : '#4f46e5'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}

            <div className="w-full bg-zinc-900/50 p-2 rounded-xl border border-zinc-800 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Mail className="w-4 h-4 text-indigo-400" />
                <span className="text-[10px] text-zinc-400 font-bold uppercase">Enviar por Email</span>
              </div>
              <button
                onClick={handleSendEmail}
                className="bg-indigo-600 hover:bg-indigo-500 text-white text-[10px] font-bold px-3 py-1 rounded-lg transition-all active:scale-95"
              >
                GENERAR REPORTE
              </button>
            </div>
          </div>
        ) : (
          /* Custom SVG Ring representation for M1 and M2 proportional metrics */
          <div className="w-full space-y-4">
            <span className="text-xs font-bold text-zinc-300 uppercase tracking-wider block">
              Distribución de Horas Extras por Módulo
            </span>

            {totalModCount === 0 ? (
              <div className="py-12 text-center text-xs text-zinc-500">
                Ningún rastro disponible. Agrega horas extras para visualizar distribución.
              </div>
            ) : (
              <div className="space-y-4">
                {/* SVG Ring visual */}
                <div className="flex justify-center items-center py-4">
                  <div className="relative flex items-center justify-center">
                    {/* Ring graphics */}
                    <svg width="150" height="150" className="transform -rotate-90">
                      {/* Grey Base Ring */}
                      <circle cx="75" cy="75" r="55" fill="none" stroke="#18181b" strokeWidth="12" />
                      
                      {/* M1 Ring Sector */}
                      <circle
                        cx="75"
                        cy="75"
                        r="55"
                        fill="none"
                        stroke="#14b8a6"
                        strokeWidth="12"
                        strokeDasharray={345}
                        strokeDashoffset={345 - (345 * m1Percentage) / 100}
                        strokeLinecap="round"
                        style={{ transition: 'stroke-dashoffset 0.8s ease' }}
                      />
                    </svg>

                    <div className="absolute flex flex-col items-center">
                      <span className="text-2xl font-black text-white">{totalModCount}</span>
                      <span className="text-[9px] uppercase font-bold tracking-widest text-zinc-500">Módulos</span>
                    </div>
                  </div>
                </div>

                {/* Detail lists */}
                <div className="space-y-2 border-t border-zinc-900 pt-3">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center space-x-2">
                      <span className="w-3 h-3 bg-teal-500 rounded-full"></span>
                      <span className="text-xs font-bold text-zinc-300">Módulo 1 (Hasta 16 hs)</span>
                    </div>
                    <div className="text-right">
                      <span className="text-xs text-zinc-400 font-medium">{totalM1} veces</span>
                      <span className="text-xs font-black text-teal-400 ml-1.5 font-mono">{m1Percentage}%</span>
                    </div>
                  </div>

                  <div className="flex justify-between items-center">
                    <div className="flex items-center space-x-2">
                      <span className="w-3 h-3 bg-violet-600 rounded-full"></span>
                      <span className="text-xs font-bold text-zinc-300">Módulo 2 (Hasta 18 hs)</span>
                    </div>
                    <div className="text-right">
                      <span className="text-xs text-zinc-400 font-medium">{totalM2} veces</span>
                      <span className="text-xs font-black text-violet-400 ml-1.5 font-mono">{m2Percentage}%</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Analytics Insight Card */}
      <div className="bg-gradient-to-r from-zinc-90 w-full bg-zinc-900 border border-zinc-800 p-4 rounded-2xl space-y-2">
        <h4 className="text-xs font-extrabold text-white uppercase tracking-wider">
          Análisis de Hábitos de Trabajo
        </h4>
        <p className="text-xs text-zinc-400 leading-relaxed font-light">
          {totalM2 > totalM1 
            ? 'Has priorizado salir a las 18:00hs (Módulo 2) obteniendo mayores ganancias parciales por hora adicional trabajada. Recuerda optimizar tiempos de descanso.'
            : 'Muestras una tendencia a salidas balanceadas alrededor de las 16:00hs (Módulo 1). Esto ayuda a equilibrar tu descanso diario minimizando la fatiga.'}
        </p>
      </div>
    </div>
  );
}
