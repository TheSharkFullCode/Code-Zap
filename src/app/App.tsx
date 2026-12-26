// Decide qué pantalla se ve y pasa los datos de una a otra.
import { useCallback, useEffect, useMemo, useState } from 'react'
import { buscarNivel, siguienteNivel } from '../data/mundos'
import { BatallaPage } from '../features/batalla/BatallaPage'
import { DedosPage } from '../features/dedos/DedosPage'
import { InicioPage } from '../features/inicio/InicioPage'
import { MapaPage } from '../features/mapa/MapaPage'
import { MisionPage } from '../features/mapa/MisionPage'
import { MusicaPage } from '../features/musica/MusicaPage'
import { ResultadoPage } from '../features/resultado/ResultadoPage'
import { abrirAudio } from '../services/audio/contexto'
import { silenciarEfectos } from '../services/audio/efectos'
import { pausarMusica, silenciarMusica } from '../services/audio/musica'
import { ponerMenu } from '../store/disco'
import { leerProgreso } from '../store/progreso'
import type { Resumen } from '../types/juego'
import { montar, premiar, type Montaje, type Partida, type Premio } from './partidas'

type Pantalla =
  | { ver: 'inicio' | 'mapa' | 'dedos' | 'musica' }
  | { ver: 'mision'; id: string }
  | { ver: 'batalla'; partida: Partida; montaje: Montaje }
  | { ver: 'resultado'; partida: Partida; resumen: Resumen; premio: Premio }

function prepararSonido(): void {
  const { musica, efectos } = leerProgreso()
  abrirAudio()
  silenciarMusica(!musica)
  silenciarEfectos(!efectos)
}

/** Música de los menús. El navegador solo la deja sonar después del primer clic o tecla. */
function useMusicaDeMenu(activa: boolean): void {
  useEffect(() => {
    if (!activa) return
    const esperar = new AbortController()
    const empezar = () => {
      esperar.abort()
      prepararSonido()
      ponerMenu()
    }
    const alOcultar = () => pausarMusica(document.hidden)
    document.addEventListener('visibilitychange', alOcultar)
    if (navigator.userActivation?.hasBeenActive) empezar()
    else for (const gesto of ['pointerdown', 'keydown']) window.addEventListener(gesto, empezar, { signal: esperar.signal })
    return () => {
      esperar.abort()
      document.removeEventListener('visibilitychange', alOcultar)
    }
  }, [activa])
}

const nivelDe = (pantalla: Pantalla): string | null => {
  if (pantalla.ver === 'mision') return pantalla.id
  return 'partida' in pantalla && pantalla.partida.tipo === 'nivel' ? pantalla.partida.id : null
}

export function App() {
  const [pantalla, setPantalla] = useState<Pantalla>({ ver: 'inicio' })
  const [mundo, setMundo] = useState('basico')
  const id = nivelDe(pantalla)
  const actual = useMemo(() => (id ? buscarNivel(id) : null), [id])
  const partida = 'partida' in pantalla ? pantalla.partida : null
  useMusicaDeMenu(pantalla.ver !== 'batalla')

  const irAlInicio = () => setPantalla({ ver: 'inicio' })
  const abrirMision = (nivel: string) => {
    setMundo(buscarNivel(nivel)?.mundo.id ?? mundo)
    setPantalla({ ver: 'mision', id: nivel })
  }
  const jugar = (nueva: Partida) => {
    const montaje = montar(nueva)
    if (!montaje) return
    prepararSonido()
    setPantalla({ ver: 'batalla', partida: nueva, montaje })
  }
  const salir = () => setPantalla({ ver: partida?.tipo === 'nivel' ? 'mapa' : partida?.tipo === 'dedos' ? 'dedos' : 'inicio' })
  const terminar = useCallback((resumen: Resumen) => {
    if (partida) setPantalla({ ver: 'resultado', partida, resumen, premio: premiar(partida, resumen) })
  }, [partida])

  const pintar = () => {
    switch (pantalla.ver) {
      case 'inicio': return (
        <InicioPage alJugar={() => setPantalla({ ver: 'mapa' })} alSobrevivir={() => jugar({ tipo: 'supervivencia' })}
          alEntrenar={() => setPantalla({ ver: 'dedos' })} alElegirMusica={() => setPantalla({ ver: 'musica' })} />
      )
      case 'mapa': return <MapaPage inicial={mundo} alElegir={abrirMision} alVolver={irAlInicio} />
      case 'musica': return <MusicaPage alVolver={() => { ponerMenu(); irAlInicio() }} />
      case 'dedos': return <DedosPage alJugar={() => jugar({ tipo: 'dedos' })} alVolver={irAlInicio} />
      case 'mision': return actual ? (
        <MisionPage {...actual} alJugar={() => jugar({ tipo: 'nivel', id: actual.nivel.id })} alRecordar={() => jugar({ tipo: 'nivel', id: actual.nivel.id, memoria: true })} alVolver={() => setPantalla({ ver: 'mapa' })} />
      ) : null
      case 'batalla': return <BatallaPage {...pantalla.montaje} alTerminar={terminar} alSalir={salir} />
      case 'resultado': {
        const siguiente = id && pantalla.resumen.victoria ? siguienteNivel(id) : null
        return (
          <ResultadoPage resumen={pantalla.resumen} nivel={actual?.nivel ?? null} supervivencia={pantalla.partida.tipo === 'supervivencia'}
            memoria={pantalla.partida.tipo === 'nivel' && pantalla.partida.memoria === true} alRecordar={id ? () => jugar({ tipo: 'nivel', id, memoria: true }) : null}
            {...pantalla.premio} alRepetir={() => jugar(pantalla.partida)} alSeguir={siguiente ? () => abrirMision(siguiente) : null} alSalir={salir} />
        )
      }
    }
  }
  const tema = pantalla.ver === 'batalla' ? pantalla.montaje.paisaje.tema : actual?.mundo.tema ?? 'hielo'
  return <div data-tema={tema} className="app">{pintar()}</div>
}
