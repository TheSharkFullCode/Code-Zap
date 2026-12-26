// Decide qué pantalla se ve y pasa los datos de una a otra.
import { useCallback, useMemo, useState } from 'react'
import { buscarNivel, MUNDOS, siguienteNivel } from '../data/mundos'
import { BatallaPage } from '../features/batalla/BatallaPage'
import { InicioPage } from '../features/inicio/InicioPage'
import { MapaPage } from '../features/mapa/MapaPage'
import { MisionPage } from '../features/mapa/MisionPage'
import { DedosPage } from '../features/dedos/DedosPage'
import { ResultadoPage } from '../features/resultado/ResultadoPage'
import { crearEntrenamiento } from '../lib/entrenamiento'
import { trocear } from '../lib/trocear'
import { silenciarEfectos } from '../services/audio/efectos'
import { silenciarMusica } from '../services/audio/musica'
import { abrirAudio } from '../services/audio/contexto'
import { guardarMarca, leerProgreso } from '../store/progreso'
import type { Pieza, Resumen } from '../types/juego'

type Pantalla =
  | { ver: 'inicio' | 'mapa' | 'dedos' }
  | { ver: 'mision'; id: string }
  | { ver: 'batalla'; id: string | null; piezas: readonly Pieza[] }
  | { ver: 'resultado'; id: string | null; resumen: Resumen }

function prepararSonido(): void {
  const { musica, efectos } = leerProgreso()
  abrirAudio()
  silenciarMusica(!musica)
  silenciarEfectos(!efectos)
}

export function App() {
  const [pantalla, setPantalla] = useState<Pantalla>({ ver: 'inicio' })
  const id = 'id' in pantalla ? pantalla.id : null
  const actual = useMemo(() => (id ? buscarNivel(id) : null), [id])
  const irAlMapa = () => setPantalla({ ver: 'mapa' })

  const jugar = (nivel: string | null) => {
    prepararSonido()
    const todas = trocear(MUNDOS.flatMap((mundo) => mundo.niveles).flatMap((n) => n.lineas))
    const encontrado = nivel ? buscarNivel(nivel) : null
    const piezas = encontrado ? trocear(encontrado.nivel.lineas) : crearEntrenamiento(todas, leerProgreso().teclas)
    setPantalla({ ver: 'batalla', id: nivel, piezas })
  }

  const terminar = useCallback((resumen: Resumen) => {
    if (id && resumen.victoria) {
      const { estrellas, puntos, ppm, precision } = resumen
      guardarMarca(id, { estrellas, puntos, ppm, precision })
    }
    setPantalla({ ver: 'resultado', id, resumen })
  }, [id])

  const pintar = () => {
    switch (pantalla.ver) {
      case 'inicio': return <InicioPage alJugar={irAlMapa} alEntrenar={() => setPantalla({ ver: 'dedos' })} />
      case 'mapa': return <MapaPage alElegir={(nivel) => setPantalla({ ver: 'mision', id: nivel })} alVolver={() => setPantalla({ ver: 'inicio' })} />
      case 'dedos': return <DedosPage alJugar={() => jugar(null)} alVolver={() => setPantalla({ ver: 'inicio' })} />
      case 'mision': return actual ? <MisionPage {...actual} alJugar={() => jugar(actual.nivel.id)} alVolver={irAlMapa} /> : null
      case 'batalla': return (
        <BatallaPage titulo={actual?.nivel.titulo ?? 'Entrenamiento'} piezas={pantalla.piezas}
          tema={actual?.mundo.tema ?? 'tecno'} jefe={Boolean(actual?.nivel.jefe)} alTerminar={terminar}
          alSalir={id ? irAlMapa : () => setPantalla({ ver: 'dedos' })} />
      )
      case 'resultado': {
        const siguiente = id && pantalla.resumen.victoria ? siguienteNivel(id) : null
        return (
          <ResultadoPage resumen={pantalla.resumen} nivel={actual?.nivel ?? null} alRepetir={() => jugar(id)}
            alSeguir={siguiente ? () => setPantalla({ ver: 'mision', id: siguiente }) : null}
            alSalir={id ? irAlMapa : () => setPantalla({ ver: 'dedos' })} />
        )
      }
    }
  }
  return <div data-tema={actual?.mundo.tema ?? 'hielo'} className="app">{pintar()}</div>
}
