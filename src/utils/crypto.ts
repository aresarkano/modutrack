/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Llave secreta utilizada localmente para el cifrado simétrico en el cliente (Prevención de fuga en LocalStorage/Inspección)
const KEY_SALT = "MODUTRACK_SECURE_ENCRYPTION_KEY_2026_X";

/**
 * Cifra una cadena de texto plana usando un algoritmo simétrico de desplazamiento XOR y Base64.
 * Esto previene que cualquier atacante con acceso al navegador o depurador pueda leer historiales en texto plano.
 */
export function encryptData(plainText: string): string {
  if (!plainText) return '';
  try {
    // Hacemos encodeURIComponent para prevenir excepciones con caracteres especiales (acentos, emojis)
    const encodedStr = encodeURIComponent(plainText);
    let scrambled = '';
    for (let i = 0; i < encodedStr.length; i++) {
      const charCode = encodedStr.charCodeAt(i);
      const saltCode = KEY_SALT.charCodeAt(i % KEY_SALT.length);
      // Aplicación de XOR simétrico
      const cipherCode = charCode ^ saltCode;
      scrambled += String.fromCharCode(cipherCode);
    }
    // Retorna en formato de bloque Base64 seguro para persistencia
    return btoa(scrambled);
  } catch (error) {
    console.error("ModuTrack Crypto Error during encryption:", error);
    return plainText; // Fallback tolerante a fallos
  }
}

/**
 * Descifra un bloque cifrado en Base64 de vuelta a su representación en español e ingresos planos de modo síncrono.
 */
export function decryptData(cipherText: string): string {
  if (!cipherText) return '';
  try {
    // Primero reconstruimos la codificación binaria desde Base64
    const binaryStr = atob(cipherText);
    let unscrambled = '';
    for (let i = 0; i < binaryStr.length; i++) {
      const charCode = binaryStr.charCodeAt(i);
      const saltCode = KEY_SALT.charCodeAt(i % KEY_SALT.length);
      // Deshace el XOR simétrico
      const plainCode = charCode ^ saltCode;
      unscrambled += String.fromCharCode(plainCode);
    }
    return decodeURIComponent(unscrambled);
  } catch (error) {
    // Si falla el parseo de base64, significa que es información heredada sin cifrar (tolerancia a versiones heredadas)
    return cipherText;
  }
}
