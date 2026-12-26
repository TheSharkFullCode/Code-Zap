// Rango del jugador, lo que falta para el siguiente y los días seguidos jugando.
import { calcularRango } from '../lib/rangos'
import { fechaLocal, rachaViva } from '../lib/racha'
import { useProgreso } from '../store/progreso'
import './BarraRango.css'

export function BarraRango() {
  const { xp, racha } = useProgreso()
  const { actual, siguiente, avance } = calcularRango(xp)
  const dias = rachaViva(racha, fechaLocal(new Date()))
  return (
    <div className="rango">
      <span className="rango-icono" aria-hidden="true">{actual.icono}</span>
      <div className="rango-datos">
        <p><b>{actual.nombre}</b>{dias > 0 ? <span>🔥 {dias} {dias === 1 ? 'día' : 'días seguidos'}</span> : null}</p>
        <div className="rango-barra"><i style={{ width: `${avance}%` }} /></div>
        <small>{siguiente ? `${(siguiente.desde - xp).toLocaleString('es')} puntos para ${siguiente.nombre} ${siguiente.icono}` : 'Has llegado al rango máximo'}</small>
      </div>
    </div>
  )
}
