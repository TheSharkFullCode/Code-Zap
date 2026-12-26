// Pone en marcha la batalla: bucle de animación, teclado, sonido y pausa.
import { useCallback, useEffect, useRef, useState, type RefObject } from 'react'
import { DIFICULTADES } from '../../../data/ajustes'
import { HEROES } from '../../../data/heroes'
import type { IdCancion } from '../../../data/musica'
import type { Paisaje } from '../../../data/paisajes'
import { avanzar } from '../../../lib/motor/avanzar'
import { esMega } from '../../../lib/megas'
import { crearBatalla } from '../../../lib/motor/crear'
import { cargarSuper, soltar, teclear } from '../../../lib/motor/teclear'
import type { Batalla, ModoBatalla, Suceso } from '../../../lib/motor/tipos'
import { sonar } from '../../../services/audio/efectos'
import { pararMusica, pausarMusica } from '../../../services/audio/musica'
import { ponerCancion } from '../../../store/disco'
import { leerProgreso, sumarTeclas } from '../../../store/progreso'
import type { DatoTecla, Pieza, Resumen } from '../../../types/juego'
import { Calidad } from '../render/calidad'
import { leerColores } from '../render/colores'
import { Escena } from '../render/escena'
import { cargarRecursos } from '../render/recursos'
import { ALTO } from '../render/terreno'
import { crearVigia, sonarSucesos } from './sonidos'
import { hacerResumen, hacerVista, type Vista } from './vista'

interface Opciones { piezas: readonly Pieza[]; paisaje: Paisaje; viaja: boolean; cancion: IdCancion; modo: ModoBatalla; alTerminar: (resumen: Resumen) => void }
interface Partida { batalla: Batalla; escena: Escena | null; teclas: Record<string, DatoTecla> }

const REFRESCO_MS = 120
const PASO_MAXIMO = 0.05
const PAUSA_FINAL_MS = 2300
/** Con el superdisparo y al ganar, el tiempo se frena un instante. */
const CAMARA_LENTA = { ritmo: 0.3, dura: 0.38 } as const

function apuntarTeclas(teclas: Record<string, DatoTecla>, sucesos: readonly Suceso[]): void {
  for (const suceso of sucesos) {
    const letra = suceso.tipo === 'acierto' ? suceso.letra : suceso.tipo === 'fallo' ? suceso.esperada : null
    if (letra === null) continue
    teclas[letra] ??= { bien: 0, mal: 0 }
    teclas[letra][suceso.tipo === 'acierto' ? 'bien' : 'mal']++
  }
}

function sacarTeclas(partida: Partida): Partida['teclas'] {
  const { teclas } = partida
  partida.teclas = {}
  return teclas
}

/** Solo letras de verdad: AltGr llega como Ctrl+Alt en Windows, así que se deja pasar. */
const esLetra = (e: KeyboardEvent) => e.key.length === 1 && !e.metaKey && (e.ctrlKey === e.altKey || e.getModifierState('AltGraph'))

function ajustarLienzo(lienzo: HTMLCanvasElement, escena: Escena, baja: boolean): number {
  const nitidez = Math.min(devicePixelRatio || 1, baja ? 1 : 2)
  const [ancho, alto] = [Math.round(lienzo.clientWidth * nitidez), Math.round(lienzo.clientHeight * nitidez)]
  if (lienzo.width !== ancho || lienzo.height !== alto) {
    lienzo.width = ancho
    lienzo.height = alto
    if (alto > 0) escena.medir((ALTO * ancho) / alto)
  }
  return alto / ALTO
}

export function useBatalla(lienzoRef: RefObject<HTMLCanvasElement | null>, { piezas, paisaje, viaja, cancion, modo, alTerminar }: Opciones) {
  const [partida] = useState<Partida>(() => ({
    batalla: crearBatalla(piezas, DIFICULTADES[leerProgreso().dificultad], modo, Math.random, leerProgreso().escritura === 'palabras'), escena: null, teclas: {},
  }))
  const [vista, setVista] = useState<Vista>(() => hacerVista(partida.batalla))
  const [pausa, setPausa] = useState(false)
  const [lista, setLista] = useState(false)
  const pausaRef = useRef(false)
  const frenar = useRef(false)

  const cambiarPausa = useCallback((nueva: boolean) => {
    const enJuego = partida.batalla.fase === 'jugando' || partida.batalla.fase === 'cuenta'
    pausaRef.current = nueva && enJuego
    pausarMusica(pausaRef.current)
    setPausa(pausaRef.current)
  }, [partida])

  /** Apunta las teclas una sola vez, se termine la batalla o se salga a medias. */
  const guardarTeclas = useCallback(() => {
    sumarTeclas(sacarTeclas(partida))
  }, [partida])

  const procesar = useCallback((sucesos: readonly Suceso[]) => {
    if (sucesos.length === 0) return
    if (sucesos.some((s) => s.tipo === 'victoria' || s.tipo === 'super')) frenar.current = true
    apuntarTeclas(partida.teclas, sucesos)
    partida.escena?.manejar(sucesos, partida.batalla.combo)
    sonarSucesos(sucesos)
    setVista(hacerVista(partida.batalla))
  }, [partida])

  useEffect(() => {
    let viva = true
    const lienzo = lienzoRef.current
    if (lienzo) {
      void Promise.all([cargarRecursos(paisaje, piezas.some(esMega), leerProgreso().heroe, leerColores(lienzo).acento), document.fonts.load("700 25px 'JetBrains Mono'").catch(() => [])]).then(([recursos]) => {
        if (!viva) return
        partida.escena = new Escena(recursos, leerColores(lienzo), HEROES[leerProgreso().heroe], { tormenta: modo !== 'normal', viaja, duelo: modo === 'jefe', destellos: leerProgreso().destellos })
        setLista(true)
      })
    }
    return () => { viva = false }
  }, [partida, lienzoRef, piezas, paisaje, viaja, modo])

  useEffect(() => {
    const ctx = lienzoRef.current?.getContext('2d')
    if (!lista || !ctx) return
    const { batalla } = partida
    const vigilar = crearVigia()
    const calidad = new Calidad()
    let lento = 0
    let [cuadro, antes, refresco] = [0, performance.now(), 0]
    let final: ReturnType<typeof setTimeout> | null = null
    const girar = (ahora: number) => {
      const dt = Math.max(0, Math.min(PASO_MAXIMO, (ahora - antes) / 1000))
      if (!pausaRef.current && !calidad.baja) {
        calidad.medir(ahora - antes)
        if (calidad.baja) partida.escena?.aligerar()
      }
      antes = ahora
      const { escena } = partida
      if (escena) {
        if (!pausaRef.current) {
          lento = Math.max(0, lento - dt)
          const paso = lento > 0 ? dt * CAMARA_LENTA.ritmo : dt
          if (frenar.current) lento = CAMARA_LENTA.dura
          frenar.current = false
          procesar(avanzar(batalla, paso))
          escena.avanzar(paso, batalla)
          vigilar(batalla)
        }
        const escala = ajustarLienzo(ctx.canvas, escena, calidad.baja)
        ctx.setTransform(escala, 0, 0, escala, 0, 0)
        escena.pintar(ctx, batalla)
      }
      if (ahora - refresco > REFRESCO_MS && !pausaRef.current) {
        refresco = ahora
        setVista(hacerVista(batalla))
      }
      if (!final && (batalla.fase === 'victoria' || batalla.fase === 'derrota')) {
        pararMusica()
        final = setTimeout(() => {
          guardarTeclas()
          alTerminar(hacerResumen(batalla))
        }, PAUSA_FINAL_MS)
      }
      cuadro = requestAnimationFrame(girar)
    }
    ponerCancion(cancion)
    // Se ha podido pausar mientras cargaba.
    pausarMusica(pausaRef.current)
    if (modo === 'jefe') sonar('rugido')
    cuadro = requestAnimationFrame(girar)
    return () => {
      cancelAnimationFrame(cuadro)
      if (final) clearTimeout(final)
      pararMusica()
    }
  }, [lista, partida, lienzoRef, procesar, guardarTeclas, alTerminar, cancion, modo])

  useEffect(() => {
    const pulsar = (e: KeyboardEvent) => {
      if (e.key === 'Escape') return e.repeat ? undefined : cambiarPausa(!pausaRef.current)
      if (pausaRef.current) return
      if (e.key === 'Enter') { e.preventDefault(); procesar(cargarSuper(partida.batalla)) }
      else if (e.key === 'Backspace') { e.preventDefault(); soltar(partida.batalla) }
      else if (esLetra(e)) { e.preventDefault(); if (!e.repeat) procesar(teclear(partida.batalla, e.key)) }
    }
    const irse = () => cambiarPausa(true)
    window.addEventListener('keydown', pulsar)
    window.addEventListener('blur', irse)
    return () => {
      window.removeEventListener('keydown', pulsar)
      window.removeEventListener('blur', irse)
    }
  }, [partida, procesar, cambiarPausa])

  return { vista, pausa, lista, cambiarPausa, guardarTeclas }
}
