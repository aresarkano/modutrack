/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type ModuleType = 'modulo_1' | 'modulo_2';

export interface OvertimeRecord {
  id: string;
  date: string; // YYYY-MM-DD
  moduleType: ModuleType;
  amount: number;
  notes?: string;
}

export interface AppSettings {
  module1Value: number;
  module2Value: number;
  notificationTime: string; // "HH:MM" format
  currency: string; // "$", "ARS", "USD", "€"
  dateFormat: 'DD/MM/YYYY' | 'YYYY-MM-DD' | 'MM/DD/YYYY';
  theme: 'light' | 'dark';
  normalWorkHoursEnd: string; // default "13:00"
  userEmail?: string;
}
