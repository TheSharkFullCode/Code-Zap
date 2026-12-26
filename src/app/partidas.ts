// Prepara cada tipo de partida y reparte los premios al terminar.
import { MEGA } from '../data/ajustes'
import { MEGAS } from '../data/megas'
import { CANCION_DE_NIVEL, type IdCancion } from '../data/musica'
import { guarida, otroPaisaje, paisajeDe, type Paisaje } from '../data/paisajes'
import { SUPERVIVENCIA } from '../data/modos'
import { buscarNivel, MUNDOS } from '../data/mundos'
import { crearDesafio } from '../lib/desafio'
import { barajar, crearEntrenamiento, crearSupervivencia, sacarVocabulario, soloLetras } from '../lib/entrenamiento'
import { elegirCancion } from '../lib/elegirCancion'
import { crearMegaSuelto, repartirMegas } from '../lib/megas'
import type { ModoBatalla } from '../lib/motor/tipos'
import { calcularRango, type Rango } from '../lib/rangos'
import { trocear } from '../lib/trocear'
import { leerUltima } from '../store/disco'
import { apuntarMemoria, guardarMarca, leerProgreso, sumarExperiencia } from '../store/progreso'
import type { Pieza, Resumen, Tema } from '../types/juego'

/** Un nivel, el entrenamiento de dedos o la supervivencia. */
export type Partida = { tipo: 'nivel'; id: string; memoria?: boolean } | { tipo: 'dedos' } | { tipo: 'supervivencia' }
export interface Montaje { titulo: string; piezas: readonly Pieza[]; paisaje: Paisaje; viaja: boolean; cancion: IdCancion; modo: ModoBatalla; lineas: readonly string[] }
export interface Premio { record: boolean; ascenso: Rango | null }

export function montar(partida: Partida): Montaje | null {
  const { escritura, teclas, mundos, modoMusica, favoritas } = leerProgreso()
  const viaja = mundos === 'azar'
  const ambientar = (tema: Tema, propia: IdCancion, jefe = false) => ({
    viaja, paisaje: viaja ? otroPaisaje(null) : jefe ? guarida(tema) : paisajeDe(tema), cancion: elegirCancion(modoMusica, favoritas, propia, leerUltima()),
  })
  const palabras = escritura !== 'codigo'
  if (partida.tipo === 'nivel') {
    const encontrado = buscarNivel(partida.id)
    if (!encontrado) return null
    const { nivel, mundo } = encontrado
    return { titulo: partida.memoria ? `🧠 ${nivel.titulo}` : nivel.titulo, piezas: crearDesafio(nivel.lineas, palabras, Math.random, partida.memoria), ...ambientar(mundo.tema, CANCION_DE_NIVEL[nivel.id], nivel.jefe), modo: nivel.jefe ? 'jefe' : 'normal', lineas: nivel.lineas.map(([codigo]) => codigo) }
  }
  const todas = palabras ? sacarVocabulario() : trocear(MUNDOS.flatMap((mundo) => mundo.niveles).flatMap((nivel) => nivel.lineas))
  if (partida.tipo === 'dedos') return { titulo: 'Entrenamiento', piezas: crearEntrenamiento(todas, palabras ? soloLetras(teclas) : teclas, Math.random, palabras), ...ambientar('selva', 'dedos'), modo: 'normal', lineas: [] }
  const sueltas = crearSupervivencia(todas)
  const programas = barajar(MEGAS)
  const megas = Array.from({ length: Math.floor(sueltas.length / MEGA.cada) }, (_, i) => crearMegaSuelto(programas[i % programas.length], palabras))
  return { titulo: 'Supervivencia', piezas: repartirMegas(sueltas, megas), ...ambientar('tecno', 'supervivencia'), modo: 'supervivencia', lineas: [] }
}

export function premiar(partida: Partida, resumen: Resumen): Premio {
  const { xp, marcas } = leerProgreso()
  const { estrellas, puntos, ppm, precision, victoria } = resumen
  const memoria = partida.tipo === 'nivel' && partida.memoria === true
  if (memoria && victoria) apuntarMemoria(partida.id)
  // El reto de memoria tiene su propia medalla: no toca las estrellas ni el récord del nivel.
  const clave = memoria ? null : partida.tipo === 'nivel' ? partida.id : partida.tipo === 'supervivencia' ? SUPERVIVENCIA : null
  const cuenta = clave !== null && (victoria || partida.tipo === 'supervivencia')
  const record = cuenta && puntos > (marcas[clave]?.puntos ?? 0)
  if (cuenta) guardarMarca(clave, { estrellas, puntos, ppm, precision })
  sumarExperiencia(puntos)
  const [antes, ahora] = [calcularRango(xp).actual, calcularRango(leerProgreso().xp).actual]
  return { record, ascenso: ahora === antes ? null : ahora }
}
