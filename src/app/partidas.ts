// Prepara cada tipo de partida y reparte los premios al terminar.
import { MEZCLA_FACILES } from '../data/ajustes'
import { CANCION_DE_NIVEL, type IdCancion } from '../data/musica'
import { guarida, otroPaisaje, paisajeDe, type Paisaje } from '../data/paisajes'
import { SUPERVIVENCIA } from '../data/modos'
import { buscarNivel, MUNDOS } from '../data/mundos'
import { crearEntrenamiento, crearSupervivencia, sacarVocabulario, soloLetras } from '../lib/entrenamiento'
import { elegirCancion } from '../lib/elegirCancion'
import { mezclarFaciles } from '../lib/faciles'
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
    return { titulo: nivel.titulo, piezas: mezclarFaciles(cortar(nivel.lineas), Math.random, MEZCLA_FACILES.topeNivel), ...ambientar(mundo.tema, CANCION_DE_NIVEL[nivel.id], nivel.jefe), modo: nivel.jefe ? 'jefe' : 'normal', lineas: nivel.lineas.map(([codigo]) => codigo) }
  }
  const todas = palabras ? sacarVocabulario() : trocear(MUNDOS.flatMap((mundo) => mundo.niveles).flatMap((nivel) => nivel.lineas))
  // El vocabulario ya trae las fáciles.
  const mezclar = (piezas: Pieza[]) => (palabras ? piezas : mezclarFaciles(piezas))
  if (partida.tipo === 'dedos') return { titulo: 'Entrenamiento', piezas: mezclar(crearEntrenamiento(todas, palabras ? soloLetras(teclas) : teclas, Math.random, palabras)), ...ambientar('selva', 'dedos'), modo: 'normal', lineas: [] }
  return { titulo: 'Supervivencia', piezas: mezclar(crearSupervivencia(todas)), ...ambientar('tecno', 'supervivencia'), modo: 'supervivencia', lineas: [] }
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
