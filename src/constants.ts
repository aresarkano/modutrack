/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AppSettings, OvertimeRecord } from './types';

export const DEFAULT_SETTINGS: AppSettings = {
  module1Value: 12000,
  module2Value: 24000,
  notificationTime: "18:00",
  currency: "$",
  dateFormat: "DD/MM/YYYY",
  theme: "dark",
  normalWorkHoursEnd: "13:00",
  userEmail: ""
};

export const INITIAL_RECORDS: OvertimeRecord[] = [
  // May 2026 - Current Month
  { id: '1', date: '2026-05-18', moduleType: 'modulo_2', amount: 24000, notes: 'Tareas de cierre Semanal' },
  { id: '2', date: '2026-05-15', moduleType: 'modulo_1', amount: 12000, notes: 'Soporte despliegues' },
  { id: '3', date: '2026-05-14', moduleType: 'modulo_2', amount: 24000, notes: 'Análisis de requerimientos de API' },
  { id: '4', date: '2026-05-12', moduleType: 'modulo_1', amount: 12000, notes: 'Corrección de bugs menores' },
  { id: '5', date: '2026-05-11', moduleType: 'modulo_2', amount: 24000, notes: 'Reunión con equipo de diseño' },
  { id: '6', date: '2026-05-07', moduleType: 'modulo_1', amount: 12000, notes: 'Redacción de documentación' },
  { id: '7', date: '2026-05-06', moduleType: 'modulo_2', amount: 24000, notes: 'Revisión técnica trimestral' },
  { id: '8', date: '2026-05-04', moduleType: 'modulo_1', amount: 12000, notes: 'Puesta a punto de entorno local' },

  // April 2026
  { id: '9', date: '2026-04-28', moduleType: 'modulo_2', amount: 24000, notes: 'Testeo de integración' },
  { id: '10', date: '2026-04-24', moduleType: 'modulo_1', amount: 12000, notes: 'Configuración de CI/CD' },
  { id: '11', date: '2026-04-21', moduleType: 'modulo_2', amount: 24000, notes: 'Soporte post-lanzamiento v2.0' },
  { id: '12', date: '2026-04-17', moduleType: 'modulo_2', amount: 24000, notes: 'Auditoría de seguridad' },
  { id: '13', date: '2026-04-14', moduleType: 'modulo_1', amount: 12000, notes: 'Optimización de base de datos' },
  { id: '14', date: '2026-04-10', moduleType: 'modulo_2', amount: 24000, notes: 'Migración de servidores' },
  { id: '15', date: '2026-04-06', moduleType: 'modulo_1', amount: 12000, notes: 'Atención a incidentes' },
  
  // March 2026
  { id: '16', date: '2026-03-27', moduleType: 'modulo_1', amount: 12000, notes: 'Revisión de logs' },
  { id: '17', date: '2026-03-24', moduleType: 'modulo_2', amount: 24000, notes: 'Auditoría interna' },
  { id: '18', date: '2026-03-20', moduleType: 'modulo_2', amount: 24000, notes: 'Desarrollo de módulos core' },
  { id: '19', date: '2026-03-16', moduleType: 'modulo_1', amount: 12000, notes: 'Capacitación a juniors' },
  { id: '20', date: '2026-03-12', moduleType: 'modulo_2', amount: 24000, notes: 'Refactorización masiva' },
  { id: '21', date: '2026-03-09', moduleType: 'modulo_1', amount: 12000, notes: 'Setup inicial del año' }
];
