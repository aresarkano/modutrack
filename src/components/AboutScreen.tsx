/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Smartphone, Shield, Heart, Zap, Sparkles, AlertCircle, Cpu } from 'lucide-react';

export default function AboutScreen() {
  return (
    <div id="about-screen" className="flex flex-col h-full space-y-4 overflow-y-auto pb-20 px-3 pt-2">
      {/* Premium Branded Header */}
      <div className="bg-gradient-to-tr from-indigo-950 to-purple-950 p-6 rounded-3xl border border-indigo-500/20 text-center relative overflow-hidden">
        <div className="absolute -top-10 -left-10 w-28 h-28 bg-indigo-500/10 rounded-full blur-2xl"></div>
        <div className="absolute -bottom-10 -right-10 w-28 h-28 bg-violet-500/10 rounded-full blur-2xl"></div>

        {/* Premium Simulated Logo Icon design */}
        <div className="mx-auto w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg border border-indigo-300/30 transform rotate-3">
          <Cpu className="w-9 h-9 text-white transform -rotate-3" />
        </div>

        <h3 className="text-xl font-black text-white mt-4 tracking-tight">ModuTrack</h3>
        <p className="text-[10px] text-indigo-300 font-bold uppercase tracking-widest mt-0.5">Extra Time Companion</p>
        <p className="text-xs text-zinc-400 font-light mt-2 leading-relaxed">
          Diseñado para el control diario de módulos laborales de horas extras con persistencia offline íntegra, optimización de batería y estadísticas avanzadas de cobro.
        </p>
      </div>

      {/* App Strengths */}
      <div className="bg-zinc-950 p-4 rounded-2xl border border-zinc-800 space-y-3">
        <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider">
          Pilares del Diseño de Software
        </h4>

        <div className="space-y-3">
          <div className="flex items-start space-x-3">
            <div className="p-2 bg-indigo-500/10 rounded-xl text-indigo-400 flex-shrink-0">
              <Shield className="w-4 h-4" />
            </div>
            <div>
              <h5 className="text-xs font-bold text-zinc-200">Privacidad Offline Absoluta</h5>
              <p className="text-[10px] text-zinc-500 leading-normal">
                No recopila datos personales. Todo se procesa de forma estrictamente local dentro del sandbox seguro de la base de datos Room del teléfono.
              </p>
            </div>
          </div>

          <div className="flex items-start space-x-3">
            <div className="p-2 bg-teal-500/10 rounded-xl text-teal-400 flex-shrink-0">
              <Zap className="w-4 h-4" />
            </div>
            <div>
              <h5 className="text-xs font-bold text-zinc-200">Bajo Consumo Energético</h5>
              <p className="text-[10px] text-zinc-500 leading-normal">
                Únicamente despierta mediante el WorkManager del sistema para disparar la alarma rápida a las 18:00hs, evitando hilos en background innecesarios.
              </p>
            </div>
          </div>

          <div className="flex items-start space-x-3">
            <div className="p-2 bg-violet-500/10 rounded-xl text-violet-400 flex-shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h5 className="text-xs font-bold text-zinc-200">UX a la Velocidad de un Clic</h5>
              <p className="text-[10px] text-zinc-500 leading-normal">
                Responde la alarma directamente desde la barra de notificaciones o carga módulos con un tap en la interfaz sin perder tiempo.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* APK Compilation steps / architecture notes */}
      <div className="bg-zinc-950 p-4 rounded-2xl border border-zinc-800 space-y-2.5">
        <div className="flex items-center space-x-1.5 text-zinc-300">
          <Smartphone className="w-4 h-4" />
          <h4 className="text-xs font-bold uppercase tracking-wider">Compilación y Despliegue APK</h4>
        </div>
        
        <p className="text-[10px] text-zinc-400 font-light leading-relaxed">
          Este diseño respeta los lineamientos de <span className="font-semibold text-white">Android 10 (API 29) hasta Android 14+</span>. Para importar el diseño al código listo para producción:
        </p>

        <ol className="text-[10px] text-zinc-500 space-y-1.5 list-decimal pl-4 leading-normal font-light">
          <li>Crea un proyecto Android en Android Studio con plantilla <span className="text-zinc-300">Empty Compose Activity</span>.</li>
          <li>Copia las clases Room proporcionadas en la sección <span className="text-zinc-300 hover:underline">Configuración</span> a tus paquetes de datos.</li>
          <li>Asegura agregar las dependencias de <span className="text-zinc-300 font-mono">androidx.room:room-runtime</span> y <span className="text-zinc-300 font-mono">androidx.work:work-runtime-ktx</span> en tu <span className="text-zinc-300 font-mono">build.gradle</span>.</li>
          <li>Compila el proyecto ejecutando <span className="text-zinc-300 font-mono">./gradlew assembleRelease</span> en terminal para generar el APK instalable optimizado.</li>
        </ol>
      </div>

      {/* Creator Credits footer */}
      <div className="py-2.5 text-center text-[10px] text-zinc-600 font-medium">
        ModuTrack v1.0 • Hecho con <Heart className="inline-block w-3 h-3 text-red-500 mx-0.5" /> para el Control Laboral
      </div>
    </div>
  );
}
