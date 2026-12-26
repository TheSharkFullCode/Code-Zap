// Tres estrellas, con las ganadas encendidas.
export function Estrellas({ ganadas }: { ganadas: number }) {
  return (
    <span className="estrellas" role="img" aria-label={`${ganadas} de 3 estrellas`}>
      {[1, 2, 3].map((n) => (n <= ganadas ? '⭐' : <span key={n}>⭐</span>))}
    </span>
  )
}
