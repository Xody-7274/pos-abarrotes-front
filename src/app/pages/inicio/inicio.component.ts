import { UnidadPipe } from '../../shared/unidad.pipe';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { ApiService } from '../../core/api.service';
import { DetalleVenta, Producto, Venta } from '../../core/models';
import { IconoComponent } from '../../shared/icono.component';

interface Barra {
  etiqueta: string;
  valor: number;
  texto: string;
  porcentaje: number;
}

@Component({
  selector: 'app-inicio',
  imports: [CurrencyPipe, DatePipe, RouterLink, IconoComponent, UnidadPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './inicio.component.html',
})
export class InicioComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly moneda = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' });

  protected readonly cargando = signal(true);
  protected readonly error = signal(false);
  protected readonly ventas = signal<Venta[]>([]);
  protected readonly productos = signal<Producto[]>([]);
  protected readonly stockBajo = signal<Producto[]>([]);
  protected readonly detalles = signal<DetalleVenta[]>([]);

  protected readonly kpis = computed(() => {
    const v = this.ventas();
    const ingresos = v.reduce((s, x) => s + x.total, 0);
    const inventario = this.productos().reduce((s, p) => s + p.precioCompra * p.stockActual, 0);
    return {
      ventas: v.length,
      ingresos,
      promedio: v.length ? ingresos / v.length : 0,
      productos: this.productos().length,
      inventario,
      stockBajo: this.stockBajo().length,
    };
  });

  protected readonly ultimas = computed(() => [...this.ventas()].sort((a, b) => b.idVenta - a.idVenta).slice(0, 5));

  protected readonly topProductos = computed<Barra[]>(() => {
    const mapa = new Map<string, number>();
    for (const d of this.detalles()) mapa.set(d.producto.nombre, (mapa.get(d.producto.nombre) ?? 0) + d.cantidad);
    return barras([...mapa].sort((a, b) => b[1] - a[1]).slice(0, 5), (n) => `${n} ${n === 1 ? 'pza' : 'pzas'}`);
  });

  protected readonly porMetodo = computed<Barra[]>(() => {
    const mapa = new Map<string, number>();
    for (const v of this.ventas()) mapa.set(v.metodoPago.nombre, (mapa.get(v.metodoPago.nombre) ?? 0) + v.total);
    return barras([...mapa].sort((a, b) => b[1] - a[1]), (n) => this.moneda.format(n));
  });

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.cargando.set(true);
    this.error.set(false);
    forkJoin({
      ventas: this.api.listar<Venta>('ventas'),
      productos: this.api.listar<Producto>('productos'),
      stockBajo: this.api.stockBajo(),
      detalles: this.api.listar<DetalleVenta>('detalles-venta'),
    }).subscribe({
      next: (r) => {
        this.ventas.set(r.ventas);
        this.productos.set(r.productos);
        this.stockBajo.set(r.stockBajo);
        this.detalles.set(r.detalles);
        this.cargando.set(false);
      },
      error: () => {
        this.cargando.set(false);
        this.error.set(true);
      },
    });
  }
}

function barras(pares: [string, number][], formato: (n: number) => string): Barra[] {
  const max = Math.max(1, ...pares.map(([, n]) => n));
  return pares.map(([etiqueta, valor]) => ({ etiqueta, valor, texto: formato(valor), porcentaje: (valor / max) * 100 }));
}
