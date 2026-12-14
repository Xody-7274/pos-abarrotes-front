import { UnidadPipe } from '../../shared/unidad.pipe';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, ValidatorFn, Validators } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { ApiService } from '../../core/api.service';
import { ConfirmacionService } from '../../core/confirmacion.service';
import { ToastService } from '../../core/toast.service';
import { IconoComponent } from '../../shared/icono.component';
import { CONFIGS, Campo, ConfigCrud, Registro } from './crud-config';

/** Pantalla de catálogo reutilizable: tabla con búsqueda + formulario modal de alta/edición. */
@Component({
  selector: 'app-crud-page',
  imports: [ReactiveFormsModule, CurrencyPipe, DatePipe, IconoComponent, UnidadPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './crud-page.component.html',
  host: { '(document:keydown.escape)': 'cerrar()' },
})
export class CrudPageComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly toast = inject(ToastService);
  private readonly confirmacion = inject(ConfirmacionService);

  /** Viene de la propiedad data.recurso de la ruta. */
  readonly recurso = input.required<string>();
  protected readonly cfg = computed<ConfigCrud>(() => CONFIGS[this.recurso()]);

  protected readonly filas = signal<Registro[]>([]);
  protected readonly cargando = signal(true);
  protected readonly error = signal(false);
  protected readonly busqueda = signal('');
  protected readonly opciones = signal<Record<string, Registro[]>>({});

  protected readonly modalAbierto = signal(false);
  protected readonly editandoId = signal<number | null>(null);
  protected readonly guardando = signal(false);
  protected form = new FormGroup<Record<string, FormControl>>({});

  protected readonly filtradas = computed(() => {
    const q = normalizar(this.busqueda());
    const cfg = this.cfg();
    return q ? this.filas().filter((f) => normalizar(cfg.textoBusqueda(f)).includes(q)) : this.filas();
  });

  ngOnInit(): void {
    this.cargar();
    this.cargarOpciones();
  }

  cargar(): void {
    this.cargando.set(true);
    this.error.set(false);
    this.api.listar<Registro>(this.cfg().recurso).subscribe({
      next: (datos) => {
        this.filas.set(datos);
        this.cargando.set(false);
      },
      error: () => {
        this.cargando.set(false);
        this.error.set(true);
      },
    });
  }

  private cargarOpciones(): void {
    const selecciones = this.cfg().campos.filter((c) => c.origen);
    if (!selecciones.length) return;
    forkJoin(Object.fromEntries(selecciones.map((c) => [c.clave, this.api.listar<Registro>(c.origen!.recurso)]))).subscribe(
      (res) => this.opciones.set(res),
    );
  }

  protected idDe(fila: Registro): number {
    return fila[this.cfg().id];
  }

  protected nuevo(): void {
    this.form = this.crearFormulario(null);
    this.editandoId.set(null);
    this.modalAbierto.set(true);
  }

  protected editar(fila: Registro): void {
    this.form = this.crearFormulario(fila);
    this.editandoId.set(this.idDe(fila));
    this.modalAbierto.set(true);
  }

  cerrar(): void {
    if (!this.guardando()) this.modalAbierto.set(false);
  }

  protected guardar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const cfg = this.cfg();
    const cuerpo = this.armarCuerpo();
    const id = this.editandoId();
    const peticion = id === null ? this.api.crear<Registro>(cfg.recurso, cuerpo) : this.api.actualizar<Registro>(cfg.recurso, id, cuerpo);
    this.guardando.set(true);
    peticion.subscribe({
      next: () => {
        this.guardando.set(false);
        this.modalAbierto.set(false);
        const o = cfg.articulo === 'la' ? 'a' : 'o';
        this.toast.exito(`${capitalizar(cfg.singular)} ${id === null ? 'registrad' + o : 'actualizad' + o} correctamente.`);
        this.cargar();
      },
      error: () => this.guardando.set(false),
    });
  }

  protected async eliminar(fila: Registro): Promise<void> {
    const cfg = this.cfg();
    const nombre = cfg.columnas[0].tipo === 'id' ? cfg.columnas[1].valor(fila) : cfg.columnas[0].valor(fila);
    const ok = await this.confirmacion.preguntar(
      `Eliminar ${cfg.singular}`,
      `¿Seguro que deseas eliminar "${nombre}"? Esta acción no se puede deshacer.`,
      { textoAceptar: 'Eliminar', peligro: true },
    );
    if (!ok) return;
    this.api.eliminar(cfg.recurso, this.idDe(fila)).subscribe(() => {
      this.toast.exito(`Se eliminó ${cfg.articulo} ${cfg.singular}.`);
      this.filas.update((lista) => lista.filter((f) => this.idDe(f) !== this.idDe(fila)));
    });
  }

  protected control(clave: string): FormControl {
    return this.form.controls[clave];
  }

  protected invalido(clave: string): boolean {
    const c = this.control(clave);
    return c.invalid && (c.touched || c.dirty);
  }

  protected errorDe(campo: Campo): string {
    const e = this.control(campo.clave).errors ?? {};
    if (e['required']) return 'Este campo es obligatorio.';
    if (e['maxlength']) return `Máximo ${campo.max} caracteres.`;
    if (e['email']) return 'El correo no tiene un formato válido.';
    if (e['min']) return 'No puede ser negativo.';
    return 'Valor inválido.';
  }

  protected opcionesDe(campo: Campo): Registro[] {
    return this.opciones()[campo.clave] ?? [];
  }

  protected esStockBajo(fila: Registro): boolean {
    return fila['stockActual'] <= fila['stockMinimo'];
  }

  private crearFormulario(fila: Registro | null): FormGroup<Record<string, FormControl>> {
    const controles: Record<string, FormControl> = {};
    for (const campo of this.cfg().campos) {
      const validadores: ValidatorFn[] = [];
      if (campo.requerido) validadores.push(Validators.required);
      if (campo.max) validadores.push(Validators.maxLength(campo.max));
      if (campo.min !== undefined) validadores.push(Validators.min(campo.min));
      if (campo.tipo === 'correo') validadores.push(Validators.email);
      let valor: unknown = fila ? fila[campo.clave] : (campo.porDefecto ?? null);
      if (campo.origen && valor && typeof valor === 'object') valor = (valor as Registro)[campo.origen.id];
      controles[campo.clave] = new FormControl(valor ?? null, validadores);
    }
    return new FormGroup(controles);
  }

  /** Convierte los valores del formulario al JSON que espera la entidad del API. */
  private armarCuerpo(): Registro {
    const valores = this.form.getRawValue();
    const cuerpo: Registro = {};
    for (const campo of this.cfg().campos) {
      let v = valores[campo.clave];
      if (typeof v === 'string') v = v.trim();
      if (v === '' || v === undefined) v = null;
      if (campo.origen) {
        cuerpo[campo.clave] = v === null ? null : { [campo.origen.id]: Number(v) };
      } else if ((campo.tipo === 'numero' || campo.tipo === 'dinero') && v !== null) {
        cuerpo[campo.clave] = Number(v);
      } else {
        cuerpo[campo.clave] = v;
      }
    }
    return cuerpo;
  }
}

function normalizar(texto: string): string {
  return texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .trim();
}

function capitalizar(texto: string): string {
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}
