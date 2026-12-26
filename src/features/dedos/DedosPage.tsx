// Entrenamiento de dedos: tus teclas flojas y un botón para practicarlas.
import { Cielo } from '../../components/Cielo'
import { FONDOS } from '../../data/imagenes'
import { PIEZAS_ENTRENAMIENTO } from '../../data/ajustes'
import { porcentajeFallo, soloLetras, teclasFlojas } from '../../lib/entrenamiento'
import { explicarTecla } from '../../lib/teclas'
import { useProgreso } from '../../store/progreso'
import './Dedos.css'

export function DedosPage({ alJugar, alVolver }: { alJugar: () => void; alVolver: () => void }) {
  const progreso = useProgreso()
  const teclas = progreso.escritura === 'palabras' ? soloLetras(progreso.teclas) : progreso.teclas
  const flojas = teclasFlojas(teclas)
  return (
    <Cielo imagen={FONDOS.tecno} tema="tecno">
      <main className="dedos">
        <div className="barra"><button className="boton" onClick={alVolver}>← Inicio</button></div>
        <section className="panel dedos-caja">
          <h1>⌨️ Entrenar dedos</h1>
          <p>Una batalla de {PIEZAS_ENTRENAMIENTO} cometas elegidos con las teclas que más fallas.</p>
          {flojas.length > 0 ? (
            <ul>
              {flojas.map((tecla) => (
                <li key={tecla}>
                  <kbd>{tecla === ' ' ? '␣' : tecla}</kbd>
                  <span>{explicarTecla(tecla)}</span>
                  <b>{Math.round(porcentajeFallo(teclas[tecla]) * 100)}% de fallos</b>
                </li>
              ))}
            </ul>
          ) : <p className="dedos-vacio">Todavía no hay teclas flojas apuntadas. Juega unas partidas y aparecerán aquí.</p>}
          <button className="boton boton-principal" autoFocus onClick={alJugar}>☄️ Entrenar ahora</button>
        </section>
      </main>
    </Cielo>
  )
}
