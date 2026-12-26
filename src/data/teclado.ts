// Teclado español: cada tecla con sus símbolos y el dedo que le toca.
export type Dedo = 'mi' | 'ai' | 'ci' | 'ii' | 'id' | 'cd' | 'ad' | 'md' | 'p'

export const DEDOS: Record<Dedo, string> = {
  mi: 'Meñique izquierdo', ai: 'Anular izquierdo', ci: 'Corazón izquierdo', ii: 'Índice izquierdo',
  id: 'Índice derecho', cd: 'Corazón derecho', ad: 'Anular derecho', md: 'Meñique derecho', p: 'Pulgar',
}

export interface Tecla { base: string; mayus?: string; altgr?: string; dedo: Dedo }

const t = (base: string, dedo: Dedo, mayus?: string, altgr?: string): Tecla => ({ base, dedo, mayus, altgr })

export const FILAS: readonly (readonly Tecla[])[] = [
  [t('º', 'mi', 'ª', '\\'), t('1', 'mi', '!', '|'), t('2', 'ai', '"', '@'), t('3', 'ci', '·', '#'), t('4', 'ii', '$'),
    t('5', 'ii', '%'), t('6', 'id', '&'), t('7', 'id', '/'), t('8', 'cd', '('), t('9', 'ad', ')'), t('0', 'md', '='),
    t("'", 'md', '?'), t('¡', 'md', '¿')],
  [t('q', 'mi'), t('w', 'ai'), t('e', 'ci'), t('r', 'ii'), t('t', 'ii'), t('y', 'id'), t('u', 'id'), t('i', 'cd'),
    t('o', 'ad'), t('p', 'md'), t('`', 'md', '^', '['), t('+', 'md', '*', ']')],
  [t('a', 'mi'), t('s', 'ai'), t('d', 'ci'), t('f', 'ii'), t('g', 'ii'), t('h', 'id'), t('j', 'id'), t('k', 'cd'),
    t('l', 'ad'), t('ñ', 'md'), t('´', 'md', '¨', '{'), t('ç', 'md', undefined, '}')],
  [t('<', 'mi', '>'), t('z', 'mi'), t('x', 'ai'), t('c', 'ci'), t('v', 'ii'), t('b', 'ii'), t('n', 'id'), t('m', 'id'),
    t(',', 'cd', ';'), t('.', 'ad', ':'), t('-', 'md', '_')],
  [t(' ', 'p')],
]
