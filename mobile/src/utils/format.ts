// Fonctions d'affichage réutilisées par plusieurs écrans

// padStart : https://developer.mozilla.org/fr/docs/Web/JavaScript/Reference/Global_Objects/String/padStart
const deuxChiffres = (n: number) => n.toString().padStart(2, "0");

// "2026-12-02 14:05"
export function formatDateHeure(date: Date): string {
  const jour = `${date.getFullYear()}-${deuxChiffres(date.getMonth() + 1)}-${deuxChiffres(date.getDate())}`;
  return `${jour} ${formatHeure(date)}`;
}

// "14:05"
export function formatHeure(date: Date): string {
  return `${deuxChiffres(date.getHours())}:${deuxChiffres(date.getMinutes())}`;
}

// "21.5 °C"
// toFixed : https://developer.mozilla.org/fr/docs/Web/JavaScript/Reference/Global_Objects/Number/toFixed
export function formatTemperature(temperature: number): string {
  return `${temperature.toFixed(1)} °C`;
}

// Une température est hors limites si elle est sous tempMin ou au-dessus de tempMax
export function estHorsLimites(temperature: number, tempMin: number, tempMax: number): boolean {
  return temperature < tempMin || temperature > tempMax;
}
