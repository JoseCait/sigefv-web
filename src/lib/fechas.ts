const pad = (n: number) => String(n).padStart(2, '0')
export const aISO = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
export const deISO = (s: string) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d) }
export const sumarDias = (s: string, n: number) => { const d = deISO(s); d.setDate(d.getDate() + n); return aISO(d) }
export const difDias = (a: string, b: string) => Math.round((deISO(a).getTime() - deISO(b).getTime()) / 864e5)
export const hoyReal = () => aISO(new Date())
export const hoyConOffset = (offset: number) => sumarDias(hoyReal(), offset)
export const fmtFecha = (s?: string) => (s ? s.split('-').reverse().join('/') : '—')
export const fmtFechaHora = (iso: string) => { const d = new Date(iso); return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}` }
export const MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre']
export const textoDias = (d: number) => (d < 0 ? `Venció hace ${-d} d` : d === 0 ? 'Vence hoy' : `${d} d`)
