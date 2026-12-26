// Prepara cada tipo de partida y reparte los premios al terminar.
import { MEGA, MEZCLA_FACILES } from '../data/ajustes'
import { MEGAS_DE_JEFE, TODOS_LOS_MEGAS } from '../data/megas'
import { CANCION_DE_NIVEL, type IdCancion } from '../data/musica'
import { guarida, otroPaisaje, paisajeDe, type Paisaje } from '../data/paisajes'
import { SUPERVIVENCIA } from '../data/modos'
import { buscarNivel, MUNDOS } from '../data/mundos'
import { barajar, crearEntrenamiento, crearSupervivencia, sacarVocabulario, soloLetras } from '../lib/entrenamiento'
import { elegirCancion } from '../lib/elegirCancion'
import { mezclarFaciles } from '../lib/faciles'
import { crearMega, repartirMegas } from '../lib/megas'
import type { ModoBatalla } from '../lib/motor/tipos'
import { calcularRango, type Rango } from '../lib/rangos'
import { sacarPalabras } from '../lib/palabras'
import { trocear } from '../lib/trocear'
import { leerUltima } from '../store/disco'
import { guardarMarca, leerProgreso, sumarExperiencia } from '../store/progreso'
import type { Pieza, Resumen, Tema } from '../types/juego'

/** Un nivel, el entrenamiento de dedos o la supervivencia. */
export type Partida = { tipo: 'nivel'; id: string } | { tipo: 'dedos' } | { tipo: 'supervivencia' }
export interface Montaje { titulo: string; piezas: readonly Pieza[]; paisaje: Paisaje; viaja: boolean; cancion: IdCancion; modo: ModoBatalla; lineas: readonly string[] }
export interface Premio { record: boolean; ascenso: Rango | null }

export function montar(partida: Partida): Montaje | null {
  const { escritura, teclas, mundos, modoMusica, favoritas } = leerProgreso()
  const viaja = mundos === 'azar'
  const ambientar = (tema: Tema, propia: IdCancion, jefe = false) => ({
    viaja, paisaje: viaja ? otroPaisaje(null) : jefe ? guarida(tema) : paisajeDe(tema), cancion: elegirCancion(modoMusica, favoritas, propia, leerUltima()),
  })
  const palabras = escritura !== 'codigo'
  const cortar = palabras ? sacarPalabras : trocear
  if (partida.tipo === 'nivel') {
    const encontrado = buscarNivel(partida.id)
    if (!encontrado) return null
    const { nivel, mundo } = encontrado
    // En código completo solo cae el programa del nivel: es el juego de verdad.
    const codigo = cortar(nivel.lineas)
    const mezcla = palabras ? mezclarFaciles(codigo, Math.random, MEZCLA_FACILES.topeNivel) : codigo
    const megas = (MEGAS_DE_JEFE[nivel.id] ?? []).map((programa) => crearMega(programa, palabras))
    return { titulo: nivel.titulo, piezas: megas.length > 0 ? repartirMegas(mezcla, megas) : mezcla, ...ambientar(mundo.tema, CANCION_DE_NIVEL[nivel.id], nivel.jefe), modo: nivel.jefe ? 'jefe' : 'normal', lineas: nivel.lineas.map(([codigo]) => codigo) }
  }
  const todas = palabras ? sacarVocabulario() : trocear(MUNDOS.flatMap((mundo) => mundo.niveles).flatMap((nivel) => nivel.lineas))
  if (partida.tipo === 'dedos') return { titulo: 'Entrenamiento', piezas: crearEntrenamiento(todas, palabras ? soloLetras(teclas) : teclas, Math.random, palabras), ...ambientar('selva', 'dedos'), modo: 'normal', lineas: [] }
  const sueltas = crearSupervivencia(todas)
  const programas = barajar(TODOS_LOS_MEGAS)
  const megas = Array.from({ length: Math.floor(sueltas.length / MEGA.cada) }, (_, i) => crearMega(programas[i % programas.length], palabras))
  return { titulo: 'Supervivencia', piezas: repartirMegas(sueltas, megas), ...ambientar('tecno', 'supervivencia'), modo: 'supervivencia', lineas: [] }
}

export function premiar(partida: Partida, resumen: Resumen): Premio {
  const { xp, marcas } = leerProgreso()
  const { estrellas, puntos, ppm, precision, victoria } = resumen
  const clave = partida.tipo === 'nivel' ? partida.id : partida.tipo === 'supervivencia' ? SUPERVIVENCIA : null
  const cuenta = clave !== null && (victoria || partida.tipo === 'supervivencia')
  const record = cuenta && puntos > (marcas[clave]?.puntos ?? 0)
  if (cuenta) guardarMarca(clave, { estrellas, puntos, ppm, precision })
  sumarExperiencia(puntos)
  const [antes, ahora] = [calcularRango(xp).actual, calcularRango(leerProgreso().xp).actual]
  return { record, ascenso: ahora === antes ? null : ahora }
}
