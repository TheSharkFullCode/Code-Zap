// Racha de días jugados seguidos.
import type { Racha } from '../types/juego'

const DIA_MS = 86_400_000
const enNumero = (fecha: string) => Math.round(Date.parse(`${fecha}T00:00:00Z`) / DIA_MS)

export function fechaLocal(ahora: Date): string {
  const dos = (n: number) => String(n).padStart(2, '0')
  return `${ahora.getFullYear()}-${dos(ahora.getMonth() + 1)}-${dos(ahora.getDate())}`
}

export function sumarDia(racha: Racha, hoy: string): Racha {
  if (racha.ultimo === hoy) return racha
  const seguido = racha.ultimo !== '' && enNumero(hoy) - enNumero(racha.ultimo) === 1
  return { dias: seguido ? racha.dias + 1 : 1, ultimo: hoy }
}

/** Si ayer no se jugó, la racha ya está rota aunque siga guardada. */
export function rachaViva(racha: Racha, hoy: string): number {
  return racha.ultimo !== '' && enNumero(hoy) - enNumero(racha.ultimo) <= 1 ? racha.dias : 0
}
