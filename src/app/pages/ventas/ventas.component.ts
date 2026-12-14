import { CurrencyPipe, DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { DetalleVenta, Venta } from '../../core/models';
import { PdfService } from '../../core/pdf.service';
import { IconoComponent } from '../../shared/icono.component';
import { TicketComponent } from '../../shared/ticket.component';

@Component({
  selector: 'app-ventas',
  imports: [CurrencyPipe, DatePipe, RouterLink, IconoComponent, TicketComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './ventas.component.html',
  host: { '(document:keydown.escape)': 'cerrar()' },
})
export class VentasComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly pdf = inject(PdfService);

  protected readonly ventas = signal<Venta[]>([]);
  protected readonly cargando = signal(true);
  protected readonly error = signal(false);
  protected readonly busqueda = signal('');

  protected readonly seleccionada = signal<Venta | null>(null);
  protected readonly detalles = signal<DetalleVenta[]>([]);
  protected readonly cargandoDetalle = signal(false);

  protected readonly filtradas = computed(() => {
    const q = this.busqueda().toLowerCase().trim();
    if (!q) return this.ventas();
    return this.ventas().filter((v) =>
      [`#${v.idVenta}`, String(v.idVenta), v.cliente?.nombre, v.cliente?.apellido, v.empleado.nombre, v.metodoPago.nombre]
        .filter(Boolean)
        .some((t) => t!.toLowerCase().includes(q)),
    );
  });

  protected readonly resumen = computed(() => {
    const lista = this.filtradas();
    const total = lista.reduce((s, v) => s + v.total, 0);
    return { cantidad: lista.length, total, promedio: lista.length ? total / lista.length : 0 };
  });

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.cargando.set(true);
    this.error.set(false);
    this.api.listar<Venta>('ventas').subscribe({
      next: (v) => {
        this.ventas.set([...v].sort((a, b) => b.idVenta - a.idVenta));
        this.cargando.set(false);
      },
      error: () => {
        this.cargando.set(false);
        this.error.set(true);
      },
    });
  }

  protected ver(v: Venta): void {
    this.seleccionada.set(v);
    this.detalles.set([]);
    this.cargandoDetalle.set(true);
    this.api.detallesDeVenta(v.idVenta).subscribe({
      next: (d) => {
        this.detalles.set(d);
        this.cargandoDetalle.set(false);
      },
      error: () => this.cargandoDetalle.set(false),
    });
  }

  cerrar(): void {
    this.seleccionada.set(null);
  }

  protected imprimir(): void {
    window.print();
  }

  protected descargarTicket(v: Venta): void {
    void this.pdf.descargarTicket(v, this.detalles());
  }

  protected descargarReporte(): void {
    void this.pdf.descargarReporteVentas(this.filtradas(), this.busqueda());
  }
}
