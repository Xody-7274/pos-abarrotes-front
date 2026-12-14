import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, OnInit, computed, effect, inject, signal, viewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { ApiService } from '../../core/api.service';
import { calcularTotales, importeLinea } from '../../core/dinero';
import { Categoria, Cliente, Empleado, MetodoPago, Producto, ResumenVenta } from '../../core/models';
import { PdfService } from '../../core/pdf.service';
import { ToastService } from '../../core/toast.service';
import { IconoComponent } from '../../shared/icono.component';
import { TicketComponent } from '../../shared/ticket.component';

interface LineaCarrito {
  producto: Producto;
  cantidad: number;
}

@Component({
  selector: 'app-punto-venta',
  imports: [CurrencyPipe, FormsModule, RouterLink, IconoComponent, TicketComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './punto-venta.component.html',
})
export class PuntoVentaComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly toast = inject(ToastService);
  private readonly pdf = inject(PdfService);

  protected readonly productos = signal<Producto[]>([]);
  protected readonly categorias = signal<Categoria[]>([]);
  protected readonly clientes = signal<Cliente[]>([]);
  protected readonly empleados = signal<Empleado[]>([]);
  protected readonly metodos = signal<MetodoPago[]>([]);
  protected readonly cargando = signal(true);
  protected readonly error = signal(false);

  protected readonly busqueda = signal('');
  protected readonly categoria = signal<number | null>(null);
  protected readonly carrito = signal<LineaCarrito[]>([]);

  protected idCliente: number | null = null;
  protected idEmpleado: number | null = null;
  protected idMetodoPago: number | null = null;

  protected readonly cobrando = signal(false);
  protected readonly resultado = signal<ResumenVenta | null>(null);

  protected readonly visibles = computed(() => {
    const q = normalizar(this.busqueda());
    const cat = this.categoria();
    return this.productos().filter(
      (p) =>
        (cat === null || p.categoria?.idCategoria === cat) &&
        (!q || normalizar(p.nombre).includes(q) || p.codigoBarras.includes(q)),
    );
  });

  protected readonly totales = computed(() =>
    calcularTotales(this.carrito().map((l) => ({ precio: l.producto.precioVenta, cantidad: l.cantidad }))),
  );

  protected readonly piezas = computed(() => this.carrito().reduce((s, l) => s + l.cantidad, 0));

  /** El carrito ya está en pantalla: la barra flotante de móvil sobra. */
  protected readonly carritoVisible = signal(false);
  private readonly carritoRef = viewChild<ElementRef<HTMLElement>>('carritoRef');

  constructor() {
    let observador: IntersectionObserver | undefined;
    effect(() => {
      const el = this.carritoRef()?.nativeElement;
      observador?.disconnect();
      if (!el || typeof IntersectionObserver === 'undefined') return;
      observador = new IntersectionObserver(([e]) => this.carritoVisible.set(e.isIntersecting), { threshold: 0.15 });
      observador.observe(el);
    });
    inject(DestroyRef).onDestroy(() => observador?.disconnect());
  }

  /** En pantallas angostas el carrito queda debajo del catálogo: desplaza hasta él. */
  protected irAlCarrito(evento: Event): void {
    evento.preventDefault();
    document.getElementById('venta-actual')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.cargando.set(true);
    this.error.set(false);
    forkJoin({
      productos: this.api.listar<Producto>('productos'),
      categorias: this.api.listar<Categoria>('categorias'),
      clientes: this.api.listar<Cliente>('clientes'),
      empleados: this.api.listar<Empleado>('empleados'),
      metodos: this.api.listar<MetodoPago>('metodos-pago'),
    }).subscribe({
      next: (r) => {
        this.productos.set([...r.productos].sort((a, b) => a.nombre.localeCompare(b.nombre)));
        this.categorias.set(r.categorias);
        this.clientes.set(r.clientes);
        this.empleados.set(r.empleados);
        this.metodos.set(r.metodos);
        this.idEmpleado ??= r.empleados[0]?.idEmpleado ?? null;
        this.idMetodoPago ??= r.metodos[0]?.idMetodoPago ?? null;
        this.cargando.set(false);
      },
      error: () => {
        this.cargando.set(false);
        this.error.set(true);
      },
    });
  }

  protected enCarrito(p: Producto): number {
    return this.carrito().find((l) => l.producto.idProducto === p.idProducto)?.cantidad ?? 0;
  }

  protected agregar(p: Producto): void {
    const actual = this.enCarrito(p);
    if (actual >= p.stockActual) {
      this.toast.info(`Solo hay ${p.stockActual} ${p.unidadMedida} de "${p.nombre}".`, 'Sin existencias suficientes');
      return;
    }
    this.cambiarCantidad(p, actual + 1);
  }

  protected cambiarCantidad(p: Producto, cantidad: number): void {
    const n = Math.max(0, Math.min(Math.floor(cantidad) || 0, p.stockActual));
    this.carrito.update((lista) => {
      const sin = lista.filter((l) => l.producto.idProducto !== p.idProducto);
      if (n === 0) return sin;
      const existente = lista.findIndex((l) => l.producto.idProducto === p.idProducto);
      const linea = { producto: p, cantidad: n };
      if (existente === -1) return [...lista, linea];
      return lista.map((l, i) => (i === existente ? linea : l));
    });
  }

  protected importe(l: LineaCarrito): number {
    return importeLinea(l.producto.precioVenta, l.cantidad);
  }

  /** Enter en el buscador: si coincide un código de barras exacto (o un solo producto), se agrega. */
  protected alPresionarEnter(): void {
    const q = this.busqueda().trim();
    const exacto = this.productos().find((p) => p.codigoBarras === q);
    const candidato = exacto ?? (this.visibles().length === 1 ? this.visibles()[0] : null);
    if (candidato) {
      this.agregar(candidato);
      this.busqueda.set('');
    }
  }

  protected vaciar(): void {
    this.carrito.set([]);
  }

  protected cobrar(): void {
    if (!this.carrito().length || !this.idEmpleado || !this.idMetodoPago) return;
    this.cobrando.set(true);
    this.api
      .registrarVenta({
        idCliente: this.idCliente,
        idEmpleado: this.idEmpleado,
        idMetodoPago: this.idMetodoPago,
        productos: this.carrito().map((l) => ({ idProducto: l.producto.idProducto!, cantidad: l.cantidad })),
      })
      .subscribe({
        next: (r) => {
          this.cobrando.set(false);
          this.resultado.set(r);
          this.carrito.set([]);
          this.actualizarExistencias();
        },
        error: () => {
          this.cobrando.set(false);
          this.actualizarExistencias();
        },
      });
  }

  protected nuevaVenta(): void {
    this.resultado.set(null);
    this.idCliente = null;
  }

  protected imprimir(): void {
    window.print();
  }

  protected descargarPdf(r: ResumenVenta): void {
    void this.pdf.descargarTicket(r.venta, r.detalles);
  }

  private actualizarExistencias(): void {
    this.api.listar<Producto>('productos').subscribe((lista) => {
      this.productos.set([...lista].sort((a, b) => a.nombre.localeCompare(b.nombre)));
      // Ajusta el carrito si el inventario cambió mientras tanto.
      this.carrito.update((c) =>
        c
          .map((l) => {
            const p = lista.find((x) => x.idProducto === l.producto.idProducto);
            return p ? { producto: p, cantidad: Math.min(l.cantidad, p.stockActual) } : null;
          })
          .filter((l): l is LineaCarrito => !!l && l.cantidad > 0),
      );
    });
  }
}

function normalizar(texto: string): string {
  return texto.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim();
}
