// Portada: título, dificultad y las dos formas de jugar.
import { Cielo } from '../../components/Cielo'
import { Opciones } from '../../components/Opciones'
import { DIFICULTADES } from '../../data/ajustes'
import { IMAGENES } from '../../data/imagenes'
import { cambiarOpcion, ESTRELLAS_POSIBLES, totalEstrellas, useProgreso } from '../../store/progreso'
import type { IdDificultad } from '../../types/juego'
import { Piloto } from './Piloto'
import './Inicio.css'

export function InicioPage({ alJugar, alEntrenar }: { alJugar: () => void; alEntrenar: () => void }) {
  const { dificultad, marcas } = useProgreso()
  return (
    <Cielo imagen={IMAGENES.portada} tema="tecno">
      <main className="inicio">
        <div className="inicio-opciones"><Opciones /></div>
        <h1 className="inicio-titulo">Code Zap</h1>
        <p className="inicio-lema">Los cometas caen cargados de código. Escríbelo y destrúyelos antes de que arrasen la ciudad.</p>
        <fieldset className="inicio-dificultad">
          <legend>Velocidad de los cometas</legend>
          {(Object.keys(DIFICULTADES) as IdDificultad[]).map((id) => {
            const { nombre, icono, ppm } = DIFICULTADES[id]
            return (
              <button key={id} className="boton" aria-pressed={dificultad === id} onClick={() => cambiarOpcion({ dificultad: id })}>
                {icono} {nombre}<small>{ppm} palabras por minuto</small>
              </button>
            )
          })}
        </fieldset>
        <div className="inicio-botones">
          <button className="boton boton-principal" onClick={alJugar}>🚀 Jugar</button>
          <button className="boton" onClick={alEntrenar}>⌨️ Entrenar dedos</button>
        </div>
        <p className="inicio-estrellas">⭐ {totalEstrellas(marcas)} de {ESTRELLAS_POSIBLES}</p>
        <footer>Hecho por <b>Oscar Rodríguez</b></footer>
        <Piloto />
      </main>
    </Cielo>
  )
}
