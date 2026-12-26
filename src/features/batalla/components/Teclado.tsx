// Teclado español en pantalla: marca la tecla que toca y con qué dedo.
import { FILAS } from '../../../data/teclado'
import { buscarTecla, explicarTecla } from '../../../lib/teclas'
import './Teclado.css'

export function Teclado({ letra }: { letra: string | null }) {
  const pulsacion = letra ? buscarTecla(letra) : null
  return (
    <div className="teclado" aria-hidden="true">
      <p className="teclado-ayuda">
        {letra ? <><b className={pulsacion ? `dedo-${pulsacion.tecla.dedo}` : ''}>{letra === ' ' ? '␣' : letra}</b>{explicarTecla(letra)}</> : ' '}
      </p>
      <div className="teclado-filas">
        {FILAS.map((fila, i) => (
          <div key={i} className="teclado-fila">
            {i === 3 ? <span className={`tecla tecla-ancha ${pulsacion?.ayuda === 'mayus' ? 'tecla-ayuda' : ''}`}>⇧</span> : null}
            {fila.map((tecla) => (
              <span key={tecla.base}
                className={`tecla dedo-${tecla.dedo} ${tecla.base === ' ' ? 'tecla-espacio' : ''} ${pulsacion?.tecla === tecla ? 'tecla-activa' : ''}`}>
                {tecla.base}
              </span>
            ))}
            {i === 4 ? <span className={`tecla tecla-ancha ${pulsacion?.ayuda === 'altgr' ? 'tecla-ayuda' : ''}`}>AltGr</span> : null}
          </div>
        ))}
      </div>
    </div>
  )
}
