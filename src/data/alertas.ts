import type { Alerta } from '../lib/tipos'

/**
 * Las alertas no se escriben a mano: el motor de reglas (lib/reglas.ts) las genera a partir
 * de las fechas de vencimiento y los umbrales configurados. Este arreglo parte vacío.
 */
export const ALERTAS_INICIALES: Alerta[] = []
