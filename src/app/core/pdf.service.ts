import { Injectable, inject } from '@angular/core';
import { DetalleVenta, Venta } from './models';
import { ToastService } from './toast.service';

/** Genera y descarga los documentos PDF del sistema (ver pdf-documentos.ts). */
@Injectable({ providedIn: 'root' })
export class PdfService {
  private readonly toast = inject(ToastService);

  async descargarTicket(venta: Venta, detalles: DetalleVenta[]): Promise<void> {
    await this.generar(async () => {
      const { crearTicketPdf } = await import('./pdf-documentos');
      const doc = await crearTicketPdf(venta, detalles);
      doc.save(`ticket-venta-${venta.idVenta}.pdf`);
    });
  }

  async descargarReporteVentas(ventas: Venta[], criterio = ''): Promise<void> {
    await this.generar(async () => {
      const { crearReporteVentasPdf } = await import('./pdf-documentos');
      const doc = await crearReporteVentasPdf(ventas, criterio);
      const dia = new Date().toISOString().slice(0, 10);
      doc.save(`reporte-ventas-${dia}.pdf`);
    });
  }

  private async generar(accion: () => Promise<void>): Promise<void> {
    try {
      await accion();
    } catch (e) {
      console.error(e);
      this.toast.error('No se pudo generar el PDF. Intenta de nuevo.', 'Error');
    }
  }
}
