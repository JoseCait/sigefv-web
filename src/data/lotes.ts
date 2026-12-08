import type { Lote } from '../lib/tipos'
import { sumarDias } from '../lib/fechas'

// [producto, código, días hasta vencer, días desde la recepción, cantidad inicial, cantidad actual, ubicación, sucursal]
type Fila = [number, string, number, number, number, number, string, string]
const FILAS: Fila[] = [
  [1, 'LE-2611A', -3, 14, 24, 24, 'Cámara fría C1', 's1'], [1, 'LE-2611B', 2, 9, 80, 60, 'Góndola L-02', 's1'], [1, 'LE-2612A', 9, 4, 120, 120, 'Cámara fría C1', 's1'],
  [2, 'LD-2611A', 4, 8, 48, 36, 'Góndola L-03', 's1'], [2, 'LD-2612A', 20, 3, 60, 48, 'Cámara fría C1', 's2'],
  [3, 'YN-2611A', 1, 12, 52, 40, 'Góndola Y-01', 's1'], [3, 'YN-2612A', 12, 5, 70, 70, 'Cámara fría C2', 's1'], [3, 'YN-2701A', 35, 2, 80, 80, 'Cámara fría C2', 's1'],
  [4, 'YF-2611A', 6, 10, 96, 90, 'Góndola Y-02', 's1'], [4, 'YF-2612A', 18, 4, 120, 120, 'Cámara fría C2', 's2'],
  [5, 'QF-2611A', 5, 7, 36, 30, 'Góndola Q-01', 's1'], [5, 'QF-2612A', 25, 3, 40, 40, 'Cámara fría C1', 's1'],
  [6, 'MA-2612A', 14, 6, 50, 50, 'Cámara fría C1', 's1'], [6, 'MA-2702A', 60, 2, 70, 70, 'Cámara fría C1', 's1'],
  [7, 'GV-2612A', 25, 20, 100, 100, 'Góndola G-04', 's1'], [7, 'GV-2704A', 120, 8, 200, 200, 'Depósito D-02', 's1'],
  [8, 'GI-2701A', 45, 15, 80, 80, 'Góndola G-04', 's1'], [8, 'GI-2706A', 150, 5, 120, 120, 'Depósito D-02', 's2'],
  [9, 'PF-2612A', 10, 25, 90, 70, 'Góndola G-07', 's1'], [9, 'PF-2703A', 70, 6, 140, 140, 'Depósito D-02', 's1'],
  [10, 'JN-2612A', 20, 30, 150, 120, 'Góndola B-02', 's1'], [10, 'JN-2702A', 90, 9, 200, 200, 'Depósito D-03', 's1'],
  [11, 'ND-2611A', 8, 40, 60, 48, 'Góndola B-02', 's1'], [11, 'ND-2703A', 100, 10, 180, 180, 'Depósito D-03', 's2'],
  [12, 'GC-2701A', 40, 12, 240, 200, 'Góndola B-05', 's1'], [12, 'GC-2705A', 180, 7, 300, 300, 'Depósito D-03', 's1'],
  [13, 'AT-2611A', 20, 50, 60, 54, 'Góndola C-01', 's1'], [13, 'AT-2808A', 300, 9, 120, 120, 'Depósito D-01', 's1'],
  [14, 'DA-2704A', 160, 18, 90, 90, 'Góndola C-02', 's1'],
  [15, 'CL-2612A', 25, 22, 70, 70, 'Góndola C-03', 's2'], [15, 'CL-2808A', 240, 11, 120, 120, 'Depósito D-01', 's1'],
  [16, 'AR-2803A', 400, 30, 300, 280, 'Depósito D-04', 's1'], [17, 'FS-2612A', 28, 35, 150, 130, 'Góndola E-02', 's1'], [17, 'FS-2807A', 500, 14, 200, 200, 'Depósito D-04', 's1'],
  [18, 'AV-2702A', 75, 21, 80, 70, 'Góndola E-05', 's1'], [18, 'AV-2808A', 300, 12, 90, 90, 'Depósito D-04', 's2'],
  [19, 'CM-2612A', 12, 33, 60, 52, 'Góndola E-03', 's1'], [19, 'CM-2806A', 200, 8, 100, 100, 'Depósito D-04', 's1'],
  [20, 'PM-2611A', 3, 5, 45, 38, 'Góndola P-01', 's1'], [20, 'PM-2612A', 6, 2, 50, 50, 'Góndola P-01', 's1'],
  [21, 'JC-2612A', 7, 9, 40, 34, 'Cámara fría C3', 's1'], [21, 'JC-2701X', 30, 3, 36, 36, 'Cámara fría C3', 's1'],
  [22, 'SP-2611A', -1, 16, 28, 18, 'Cámara fría C3', 's1'], [22, 'SP-2612A', 16, 4, 60, 60, 'Cámara fría C3', 's2'],
  [4, 'YF-2610X', -8, 38, 60, 0, 'Cámara fría C2', 's1'],
]

export const crearLotesIniciales = (hoy: string): Lote[] =>
  FILAS.map((f, i) => {
    const cod = f[1]
    const ilegible = cod === 'JC-2701X'
    const retirado = f[5] === 0
    return {
      id: `LT-${String(i + 1).padStart(3, '0')}`, codigo: cod, productoId: `P${String(f[0]).padStart(3, '0')}`, sucursalId: f[7],
      recepcion: sumarDias(hoy, -f[3]), vencimiento: sumarDias(hoy, f[2]), cantidadInicial: f[4], cantidad: f[5], ubicacion: f[6],
      bloqueado: retirado || ilegible, motivoBloqueo: ilegible ? 'Fecha de vencimiento ilegible: requiere revisión humana' : undefined,
      retirado, requiereRevision: ilegible,
    }
  })
