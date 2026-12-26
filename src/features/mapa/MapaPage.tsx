// Mapa: los 5 planetas. Al elegir uno salen sus misiones.
import { useState, type CSSProperties } from 'react'
import { BarraRango } from '../../components/BarraRango'
import { Estrellas } from '../../components/Estrellas'
import { Opciones } from '../../components/Opciones'
import { IMAGENES, PLANETAS } from '../../data/imagenes'
import { MUNDOS } from '../../data/mundos'
import { estaAbierto, useProgreso } from '../../store/progreso'
import type { Mundo } from '../../types/juego'
import './Mapa.css'

interface Props { inicial: string; alElegir: (id: string) => void; alVolver: () => void }

export function MapaPage({ inicial, alElegir, alVolver }: Props) {
  const { marcas } = useProgreso()
  const [elegido, setElegido] = useState<Mundo>(() => MUNDOS.find((mundo) => mundo.id === inicial) ?? MUNDOS[0])
  const ganadas = (mundo: Mundo) => mundo.niveles.reduce((suma, nivel) => suma + (marcas[nivel.id]?.estrellas ?? 0), 0)
  return (
    <main className="mapa">
      <div className="barra">
        <button className="boton" onClick={alVolver}>← Inicio</button>
        <h1>Elige planeta</h1>
        <BarraRango />
        <Opciones />
      </div>
      <div className="mapa-cielo">
        <img className="mapa-fondo" src={IMAGENES.mapa} alt="" />
        {MUNDOS.map((mundo, n) => (
          <button key={mundo.id} className="planeta" data-tema={mundo.tema} aria-pressed={elegido.id === mundo.id} onClick={() => setElegido(mundo)}
            style={{ '--x': `${PLANETAS[mundo.tema].x}%`, '--y': `${PLANETAS[mundo.tema].y}%`, '--dibujo': `${(PLANETAS[mundo.tema].ancho / 16) * 100}%` } as CSSProperties}>
            <img className="planeta-cuerpo" src={PLANETAS[mundo.tema].imagen} alt="" />
            <span className="planeta-aro" aria-hidden="true" />
            <span className="planeta-nombre">{n + 1}. {mundo.nombre}<small>⭐ {ganadas(mundo)}/{mundo.niveles.length * 3}</small></span>
          </button>
        ))}
      </div>
      <section className="panel mundo" data-tema={elegido.tema} key={elegido.id}>
        <h2>{elegido.icono} {elegido.nombre} <small>{elegido.resumen}</small></h2>
        <ol>
          {elegido.niveles.map((nivel) => {
            const abierto = estaAbierto(nivel.id, marcas)
            return (
              <li key={nivel.id}>
                <button className={`nivel ${nivel.jefe ? 'nivel-jefe' : ''}`} disabled={!abierto} onClick={() => alElegir(nivel.id)}>
                  <span>{nivel.jefe ? '👹 ' : ''}{nivel.titulo}</span>
                  {abierto ? <Estrellas ganadas={marcas[nivel.id]?.estrellas ?? 0} /> : <span aria-label="Cerrado">🔒</span>}
                </button>
              </li>
            )
          })}
        </ol>
      </section>
    </main>
  )
}
