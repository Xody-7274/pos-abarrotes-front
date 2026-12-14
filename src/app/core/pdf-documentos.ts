import type { jsPDF } from 'jspdf';
import { DetalleVenta, Venta } from './models';

/**
 * Construcción de los documentos PDF del sistema (ticket de venta y reporte de ventas).
 * Se genera en el navegador con jsPDF; la librería se carga de forma diferida (dynamic import)
 * para no aumentar el peso inicial de la aplicación.
 */

type Color = [number, number, number];
const VERDE: Color = [20, 83, 45]; // #14532d, igual que la barra del sistema
const VERDE_CLARO: Color = [236, 244, 239];
const GRIS: Color = [90, 90, 90];

const moneda = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' });
const fechaHora = new Intl.DateTimeFormat('es-MX', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
});

const dinero = (n: number): string => moneda.format(n);
const fecha = (iso: string): string => fechaHora.format(new Date(iso)).replace(',', '');

function nombreCliente(v: Venta): string {
  return v.cliente ? `${v.cliente.nombre} ${v.cliente.apellido ?? ''}`.trim() : 'Público general';
}

async function cargarLibrerias() {
  const [{ jsPDF }, { autoTable }] = await Promise.all([import('jspdf'), import('jspdf-autotable')]);
  return { jsPDF, autoTable };
}

/** Alinea a la derecha los encabezados y pies de las columnas numéricas (autoTable solo alinea el cuerpo). */
function alinearNumericas(columnas: number[]) {
  return (datos: { section: string; column: { index: number }; cell: { styles: { halign: string } } }) => {
    if (datos.section !== 'body' && columnas.includes(datos.column.index)) datos.cell.styles.halign = 'right';
  };
}

function yFinal(doc: jsPDF): number {
  return (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY;
}

function numerarPaginas(doc: jsPDF): void {
  const total = doc.getNumberOfPages();
  const ancho = doc.internal.pageSize.getWidth();
  const alto = doc.internal.pageSize.getHeight();
  doc.setFontSize(8);
  doc.setTextColor(...GRIS);
  for (let i = 1; i <= total; i++) {
    doc.setPage(i);
    doc.text(`Página ${i} de ${total}`, ancho / 2, alto - 8, { align: 'center' });
  }
}

/** Ticket (comprobante) de una venta, con el mismo contenido que el correo que envía el API. */
export async function crearTicketPdf(venta: Venta, detalles: DetalleVenta[]): Promise<jsPDF> {
  const { jsPDF, autoTable } = await cargarLibrerias();
  const doc = new jsPDF({ unit: 'mm', format: 'a5' });
  const ancho = doc.internal.pageSize.getWidth();
  const margen = 14;
  const derecha = ancho - margen;

  doc.setFillColor(...VERDE);
  doc.rect(0, 0, ancho, 26, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(17);
  doc.text('Abarrotes La Esperanza', ancho / 2, 12, { align: 'center' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text('Comprobante de venta', ancho / 2, 19, { align: 'center' });

  doc.setTextColor(30, 30, 30);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text(`Folio #${venta.idVenta}`, margen, 36);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(fecha(venta.fechaVenta), derecha, 36, { align: 'right' });

  const datos: [string, string][] = [
    ['Cliente', nombreCliente(venta)],
    ['Atendió', `${venta.empleado.nombre} ${venta.empleado.apellido ?? ''}`.trim()],
    ['Método de pago', venta.metodoPago.nombre],
  ];
  let y = 44;
  for (const [etiqueta, valor] of datos) {
    doc.setTextColor(...GRIS);
    doc.text(etiqueta, margen, y);
    doc.setTextColor(30, 30, 30);
    doc.text(valor, derecha, y, { align: 'right' });
    y += 6;
  }

  autoTable(doc, {
    startY: y + 2,
    margin: { left: margen, right: margen },
    head: [['Producto', 'Cant.', 'P. unit.', 'Importe']],
    body: detalles.length
      ? detalles.map((d) => [d.producto.nombre, String(d.cantidad), dinero(d.precioUnitario), dinero(d.subtotal)])
      : [[{ content: 'Sin renglones registrados', colSpan: 4, styles: { halign: 'center' } }]],
    theme: 'striped',
    headStyles: { fillColor: VERDE, textColor: 255, fontSize: 9 },
    alternateRowStyles: { fillColor: VERDE_CLARO },
    styles: { fontSize: 9, cellPadding: 2 },
    columnStyles: { 1: { halign: 'center' }, 2: { halign: 'right' }, 3: { halign: 'right' } },
    didParseCell: (d) => {
      if (d.section === 'head' && d.column.index === 1) d.cell.styles.halign = 'center';
      else alinearNumericas([2, 3])(d);
    },
  });

  y = yFinal(doc) + 8;
  const fila = (etiqueta: string, valor: string, negrita = false) => {
    doc.setFont('helvetica', negrita ? 'bold' : 'normal');
    doc.setFontSize(negrita ? 13 : 10);
    doc.setTextColor(30, 30, 30);
    doc.text(etiqueta, derecha - 55, y);
    doc.text(valor, derecha, y, { align: 'right' });
    y += negrita ? 8 : 6;
  };
  fila('Subtotal', dinero(venta.subtotal));
  fila('IVA (16%)', dinero(venta.iva));
  doc.setDrawColor(...VERDE);
  doc.line(derecha - 55, y - 3, derecha, y - 3);
  y += 2;
  fila('Total', dinero(venta.total), true);

  doc.setFont('helvetica', 'italic');
  doc.setFontSize(10);
  doc.setTextColor(...GRIS);
  doc.text('¡Gracias por su compra!', ancho / 2, y + 10, { align: 'center' });

  return doc;
}

/** Reporte de ventas (una fila por venta) con totales; `criterio` describe el filtro aplicado. */
export async function crearReporteVentasPdf(ventas: Venta[], criterio = ''): Promise<jsPDF> {
  const { jsPDF, autoTable } = await cargarLibrerias();
  const doc = new jsPDF({ unit: 'mm', format: 'letter' });
  const ancho = doc.internal.pageSize.getWidth();
  const margen = 14;

  doc.setFillColor(...VERDE);
  doc.rect(0, 0, ancho, 24, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text('Abarrotes La Esperanza', margen, 11);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.text('Reporte de ventas', margen, 18);
  doc.setFontSize(9);
  doc.text(`Generado: ${fecha(new Date().toISOString())}`, ancho - margen, 11, { align: 'right' });

  const total = ventas.reduce((s, v) => s + v.total, 0);
  const subtotal = ventas.reduce((s, v) => s + v.subtotal, 0);
  const iva = ventas.reduce((s, v) => s + v.iva, 0);

  doc.setTextColor(30, 30, 30);
  doc.setFontSize(10);
  doc.text(`Ventas incluidas: ${ventas.length}`, margen, 33);
  doc.text(`Importe total: ${dinero(total)}`, margen + 60, 33);
  doc.text(`Ticket promedio: ${dinero(ventas.length ? total / ventas.length : 0)}`, margen + 125, 33);
  if (criterio.trim()) {
    doc.setTextColor(...GRIS);
    doc.text(`Filtro aplicado: "${criterio.trim()}"`, margen, 39);
  }

  autoTable(doc, {
    startY: criterio.trim() ? 44 : 38,
    margin: { left: margen, right: margen, bottom: 16 },
    head: [['Folio', 'Fecha', 'Cliente', 'Atendió', 'Pago', 'Subtotal', 'IVA', 'Total']],
    body: ventas.map((v) => [
      `#${v.idVenta}`,
      fecha(v.fechaVenta),
      nombreCliente(v),
      `${v.empleado.nombre} ${v.empleado.apellido ?? ''}`.trim(),
      v.metodoPago.nombre,
      dinero(v.subtotal),
      dinero(v.iva),
      dinero(v.total),
    ]),
    foot: [['', '', '', '', 'Totales', dinero(subtotal), dinero(iva), dinero(total)]],
    showFoot: 'lastPage',
    theme: 'striped',
    headStyles: { fillColor: VERDE, textColor: 255 },
    footStyles: { fillColor: VERDE_CLARO, textColor: 30, fontStyle: 'bold' },
    alternateRowStyles: { fillColor: [247, 250, 248] },
    styles: { fontSize: 8, cellPadding: 1.8 },
    columnStyles: { 0: { cellWidth: 14 }, 5: { halign: 'right' }, 6: { halign: 'right' }, 7: { halign: 'right' } },
    didParseCell: alinearNumericas([5, 6, 7]),
  });

  numerarPaginas(doc);
  return doc;
}
