// Mapa: los 5 mundos con sus niveles, estrellas y candados.
import { Cielo } from '../../components/Cielo'
import { Estrellas } from '../../components/Estrellas'
import { Opciones } from '../../components/Opciones'
import { IMAGENES } from '../../data/imagenes'
import { MUNDOS } from '../../data/mundos'
import { estaAbierto, useProgreso } from '../../store/progreso'
import './Mapa.css'

export function MapaPage({ alElegir, alVolver }: { alElegir: (id: string) => void; alVolver: () => void }) {
  const { marcas } = useProgreso()
  return (
    <Cielo imagen={IMAGENES.mapa} tema="hielo">
      <main className="mapa">
        <div className="barra">
          <button className="boton" onClick={alVolver}>← Inicio</button>
          <h1>Elige tu misión</h1>
          <Opciones />
        </div>
        <div className="mapa-mundos">
          {MUNDOS.map((mundo, n) => (
            <section key={mundo.id} className="panel mundo" data-tema={mundo.tema}>
              <div className="mundo-icono" aria-hidden="true">{mundo.icono}</div>
              <h2>{n + 1}. {mundo.nombre}</h2>
              <p>{mundo.resumen}</p>
              <ol>
                {mundo.niveles.map((nivel) => {
                  const abierto = estaAbierto(nivel.id, marcas)
                  return (
                    <li key={nivel.id}>
                      <button className={`nivel ${nivel.jefe ? 'nivel-jefe' : ''}`} disabled={!abierto} onClick={() => alElegir(nivel.id)}>
                        <span>{nivel.titulo}</span>
                        {abierto ? <Estrellas ganadas={marcas[nivel.id]?.estrellas ?? 0} /> : <span aria-label="Cerrado">🔒</span>}
                      </button>
                    </li>
                  )
                })}
              </ol>
            </section>
          ))}
        </div>
      </main>
    </Cielo>
  )
}
