import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/api.service';
import { ConfirmacionService } from '../../core/confirmacion.service';
import { tamanoLegible } from '../../core/dinero';
import { ArchivoInfo, Producto } from '../../core/models';
import { ToastService } from '../../core/toast.service';
import { IconoComponent } from '../../shared/icono.component';

const MAXIMO = 5 * 1024 * 1024;

@Component({
  selector: 'app-archivos',
  imports: [DatePipe, FormsModule, IconoComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './archivos.component.html',
})
export class ArchivosComponent implements OnInit {
  protected readonly api = inject(ApiService);
  private readonly toast = inject(ToastService);
  private readonly confirmacion = inject(ConfirmacionService);

  protected readonly archivos = signal<ArchivoInfo[]>([]);
  protected readonly productos = signal<Producto[]>([]);
  protected readonly cargando = signal(true);
  protected readonly filtroProducto = signal<number | null>(null);

  protected readonly seleccionado = signal<File | null>(null);
  protected idProductoSubida: number | null = null;
  protected readonly arrastrando = signal(false);
  protected readonly subiendo = signal(false);

  protected readonly nombreProducto = computed(() => {
    const mapa = new Map(this.productos().map((p) => [p.idProducto, p.nombre]));
    return (id?: number | null) => (id ? (mapa.get(id) ?? `Producto #${id}`) : null);
  });

  protected readonly tamano = tamanoLegible;

  ngOnInit(): void {
    this.api.listar<Producto>('productos').subscribe((p) => this.productos.set(p));
    this.cargar();
  }

  cargar(): void {
    this.cargando.set(true);
    this.api.archivos(this.filtroProducto()).subscribe({
      next: (a) => {
        this.archivos.set([...a].sort((x, y) => y.idArchivo - x.idArchivo));
        this.cargando.set(false);
      },
      error: () => this.cargando.set(false),
    });
  }

  protected filtrar(id: number | null): void {
    this.filtroProducto.set(id);
    this.cargar();
  }

  protected alSoltar(evento: DragEvent): void {
    evento.preventDefault();
    this.arrastrando.set(false);
    const archivo = evento.dataTransfer?.files?.[0];
    if (archivo) this.elegir(archivo);
  }

  protected alElegir(evento: Event): void {
    const entrada = evento.target as HTMLInputElement;
    const archivo = entrada.files?.[0];
    if (archivo) this.elegir(archivo);
    entrada.value = '';
  }

  private elegir(archivo: File): void {
    if (archivo.size > MAXIMO) {
      this.toast.error(`"${archivo.name}" pesa ${tamanoLegible(archivo.size)}; el máximo es 5 MB.`, 'Archivo muy grande');
      return;
    }
    this.seleccionado.set(archivo);
  }

  protected subir(): void {
    const archivo = this.seleccionado();
    if (!archivo) return;
    this.subiendo.set(true);
    this.api.subirArchivo(archivo, this.idProductoSubida).subscribe({
      next: (info) => {
        this.subiendo.set(false);
        this.seleccionado.set(null);
        this.toast.exito(`"${info.nombreOriginal}" se subió correctamente.`, 'Archivo guardado');
        this.cargar();
      },
      error: () => this.subiendo.set(false),
    });
  }

  protected async eliminar(a: ArchivoInfo): Promise<void> {
    const ok = await this.confirmacion.preguntar('Eliminar archivo', `¿Eliminar "${a.nombreOriginal}"?`, {
      textoAceptar: 'Eliminar',
      peligro: true,
    });
    if (!ok) return;
    this.api.eliminarArchivo(a.idArchivo).subscribe(() => {
      this.toast.exito('Archivo eliminado.');
      this.archivos.update((l) => l.filter((x) => x.idArchivo !== a.idArchivo));
    });
  }

  protected extension(nombre: string): string {
    const partes = nombre.split('.');
    return partes.length > 1 ? partes.pop()!.slice(0, 4).toUpperCase() : 'ARCH';
  }
}
