import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import writeExcelFile from 'write-excel-file/browser'

export function exportarPDF(titulo: string, cabeceras: string[], filas: (string | number)[][], nombre: string, subtitulo = '') {
  const doc = new jsPDF({ orientation: cabeceras.length > 6 ? 'landscape' : 'portrait' })
  doc.setFontSize(15); doc.setTextColor(234, 104, 12); doc.text(titulo, 14, 16)
  doc.setFontSize(9); doc.setTextColor(90); doc.text(subtitulo || `SIGEFV · datos ficticios · generado el ${new Date().toLocaleString('es-BO')}`, 14, 22)
  autoTable(doc, { head: [cabeceras], body: filas.map(f => f.map(String)), startY: 27, styles: { fontSize: 8 }, headStyles: { fillColor: [234, 104, 12] } })
  doc.save(`${nombre}.pdf`)
}
export async function exportarExcel(hoja: string, cabeceras: string[], filas: (string | number)[][], nombre: string) {
  const celda = (v: string | number) => (typeof v === 'number' ? { value: v, type: Number } : { value: String(v), type: String })
  const datos = [cabeceras.map(c => ({ value: c, type: String, fontWeight: 'bold' as const })), ...filas.map(f => f.map(celda))]
  await writeExcelFile(datos, { sheet: hoja.slice(0, 30) }).toFile(`${nombre}.xlsx`)
}
export function exportarActaPDF(datos: { acta: string; fecha: string; producto: string; lote: string; cantidad: number; motivo: string; responsable: string; evidencia: string; observaciones: string; sucursal: string }) {
  const doc = new jsPDF(); doc.setFontSize(18); doc.setTextColor(234, 104, 12); doc.text('ACTA DE RETIRO DE PRODUCTO', 14, 22)
  doc.setFontSize(10); doc.setTextColor(60)
  const l: [string, string][] = [['N° de acta', datos.acta], ['Fecha', datos.fecha], ['Sucursal', datos.sucursal], ['Producto', datos.producto], ['Lote', datos.lote], ['Cantidad retirada', String(datos.cantidad)], ['Motivo', datos.motivo], ['Responsable', datos.responsable], ['Evidencia (simulada)', datos.evidencia || '—'], ['Observaciones', datos.observaciones || '—']]
  l.forEach(([k, v], i) => { doc.setFont('helvetica', 'bold'); doc.text(k + ':', 14, 38 + i * 9); doc.setFont('helvetica', 'normal'); doc.text(doc.splitTextToSize(v, 120), 62, 38 + i * 9) })
  doc.line(24, 160, 90, 160); doc.line(120, 160, 186, 160); doc.text('Responsable', 40, 166); doc.text('Supervisor', 140, 166)
  doc.setFontSize(8); doc.text('Documento de demostración académica con datos ficticios.', 14, 280)
  doc.save(`${datos.acta}.pdf`)
}
