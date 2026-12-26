// Los planetas donde se lucha. Cada imagen de fondo da varios: del revés y con otra luz parecen sitios nuevos.
import type { Tema } from '../types/juego'
import { FONDOS, IMAGENES } from './imagenes'

export interface Paisaje {
  id: string
  nombre: string
  /** Decide los colores, la ciudad y el dibujo de reserva. */
  tema: Tema
  imagen: string
  espejo?: boolean
  /** Giro del color, en grados. */
  tono?: number
}

const PROPIOS: Record<Tema, string> = { hielo: 'Glaciar', selva: 'Selva', dorado: 'Dorado', tecno: 'Estación', volcan: 'Volcán' }
const TEMAS = Object.keys(PROPIOS) as Tema[]

export const paisajeDe = (tema: Tema): Paisaje => ({ id: tema, nombre: PROPIOS[tema], tema, imagen: FONDOS[tema] })
/** La guarida del jefe conserva los colores del mundo donde aparece. */
export const guarida = (tema: Tema): Paisaje => ({ id: 'guarida', nombre: 'La guarida', tema, imagen: IMAGENES.fondoJefe })

export const PAISAJES: readonly Paisaje[] = [
  ...TEMAS.map(paisajeDe),
  guarida('volcan'),
  { id: 'aurora', nombre: 'Aurora', tema: 'hielo', imagen: FONDOS.hielo, espejo: true, tono: -50 },
  { id: 'violeta', nombre: 'Luna violeta', tema: 'tecno', imagen: FONDOS.hielo, tono: 60 },
  { id: 'pantano', nombre: 'Pantano tóxico', tema: 'selva', imagen: FONDOS.selva, espejo: true, tono: -45 },
  { id: 'abismo', nombre: 'Abismo azul', tema: 'hielo', imagen: FONDOS.selva, tono: 55 },
  { id: 'esmeralda', nombre: 'Ruinas esmeralda', tema: 'selva', imagen: FONDOS.dorado, espejo: true, tono: 80 },
  { id: 'rubi', nombre: 'Desierto rubí', tema: 'volcan', imagen: FONDOS.dorado, tono: -35 },
  { id: 'neon', nombre: 'Ciudad neón', tema: 'tecno', imagen: FONDOS.tecno, espejo: true, tono: 45 },
  { id: 'cripta', nombre: 'Cripta estelar', tema: 'tecno', imagen: IMAGENES.fondoJefe, espejo: true, tono: -90 },
  { id: 'infierno', nombre: 'Infierno verde', tema: 'selva', imagen: FONDOS.volcan, espejo: true, tono: 100 },
]

/** Uno al azar, distinto del que ya se ve. */
export function otroPaisaje(actual: string | null, azar = Math.random): Paisaje {
  const opciones = PAISAJES.filter(({ id }) => id !== actual)
  return opciones[Math.floor(azar() * opciones.length)]
}
