// Gestos de Titán: de qué hoja sale cada dibujo, de dónde dispara mientras posa y cómo se mueve.
export type HojaPose = 'combate' | 'emociones' | 'armadura'
export interface Pose {
  hoja: HojaPose
  dibujo: number
  /** De dónde sale el rayo si disparas durante la pose, de 0 a 1. Sin arma, sale de los ojos. */
  boca: { x: number; y: number }
  /** salto: pega un bote. giro: da la vuelta en el aire. tiembla: de rabia. firme: se planta. */
  gesto: 'salto' | 'giro' | 'tiembla' | 'firme'
}

const p = (hoja: HojaPose, dibujo: number, x: number, y: number, gesto: Pose['gesto']): Pose => ({ hoja, dibujo, boca: { x, y }, gesto })

/** Al destruir un cometa sale una, sin repetir la anterior. */
export const POSES_EXITO: readonly Pose[] = [
  p('combate', 1, 0.97, 0.05, 'firme'),
  p('emociones', 3, 0.06, 0.02, 'salto'),
  p('armadura', 3, 0.095, 0.01, 'salto'),
  p('combate', 0, 0.97, 0.12, 'giro'),
  p('armadura', 1, 0.96, 0.24, 'firme'),
  p('emociones', 2, 0.62, 0.15, 'tiembla'),
  p('armadura', 2, 0.97, 0.66, 'salto'),
  p('combate', 3, 0.97, 0.09, 'giro'),
]
/** Al repetir la misma palabra: éxito enfurecido. */
export const POSES_FURIA: readonly Pose[] = [p('emociones', 2, 0.62, 0.15, 'tiembla'), p('emociones', 3, 0.06, 0.02, 'tiembla'), p('combate', 1, 0.97, 0.05, 'tiembla')]
/** Lo que hace cuando no estás escribiendo. */
export const POSES_ESPERA: readonly Pose[] = [p('combate', 0, 0.97, 0.12, 'firme'), p('armadura', 1, 0.96, 0.24, 'firme'), p('armadura', 0, 0.97, 0.7, 'firme')]
export const POSE_GOLPE = p('emociones', 0, 0.97, 0.12, 'tiembla')
export const POSE_HERIDO = p('emociones', 1, 0.9, 0.9, 'firme')
export const POSE_VICTORIA = p('emociones', 3, 0.06, 0.02, 'salto')
export const POSE_CARGA = p('combate', 2, 0.97, 0.75, 'tiembla')
export const POSE_SUPER = p('combate', 3, 0.97, 0.09, 'firme')
