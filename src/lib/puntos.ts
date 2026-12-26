// Cálculo de puntos, velocidad, precisión y estrellas. Cada cifra sale solo de aquí.
import { COMBOS, PRECISION_ESTRELLA, PUNTOS } from '../data/ajustes'

export function multiplicador(combo: number): number {
  return COMBOS.find((nivel) => combo >= nivel.desde)?.por ?? 1
}

/** altura va de 0 (impacto) a 1 (recién aparecido): destruirlo arriba vale más. */
export function puntosCometa(letras: number, altura: number, combo: number, bonus: number): number {
  const base = letras * PUNTOS.porLetra + Math.max(0, altura) * PUNTOS.alturaMax
  return Math.round(base * multiplicador(combo) * bonus)
}

/** Palabras por minuto: una palabra son 5 pulsaciones. */
export function calcularPpm(aciertos: number, segundos: number): number {
  return segundos > 0 ? Math.round(aciertos / 5 / (segundos / 60)) : 0
}

export function calcularPrecision(aciertos: number, fallos: number): number {
  const total = aciertos + fallos
  return total > 0 ? Math.floor((aciertos / total) * 100) : 0
}

export function calcularEstrellas(victoria: boolean, precision: number, ciudadesVivas: number, ciudades: number): number {
  if (!victoria) return 0
  return 1 + Number(precision >= PRECISION_ESTRELLA) + Number(ciudadesVivas === ciudades)
}
