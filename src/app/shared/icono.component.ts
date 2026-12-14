import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/** Íconos de trazo (24×24) dibujados con paths; sin dependencias externas. */
const ICONOS: Record<string, string[]> = {
  inicio: ['M3 10.5 12 3l9 7.5', 'M5 9.5V21h14V9.5', 'M9.5 21v-6h5v6'],
  carrito: ['M3 3h2l2.4 12.2a2 2 0 0 0 2 1.6h8.2a2 2 0 0 0 2-1.6L21 7H6', 'M9 21a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z', 'M18 21a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z'],
  ticket: ['M6 2h12v20l-3-2-3 2-3-2-3 2V2Z', 'M9 7h6', 'M9 11h6', 'M9 15h4'],
  caja: ['M21 8 12 3 3 8v8l9 5 9-5V8Z', 'M3 8l9 5 9-5', 'M12 13v8'],
  etiqueta: ['M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8Z', 'M7.5 7.5h.01'],
  camion: ['M1 4h13v12H1z', 'M14 8h4l3 3v5h-7', 'M5.5 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z', 'M17.5 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z'],
  usuarios: ['M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2', 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z', 'M22 21v-2a4 4 0 0 0-3-3.87', 'M16 3.13a4 4 0 0 1 0 7.75'],
  gafete: ['M3 5h18v14H3z', 'M8 13a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z', 'M5.5 17a3 3 0 0 1 5 0', 'M14 10h4', 'M14 14h4'],
  tarjeta: ['M2 5h20v14H2z', 'M2 10h20', 'M6 15h4'],
  archivo: ['M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z', 'M14 2v6h6'],
  correo: ['M3 5h18v14H3z', 'm3 7 9 6 9-6'],
  mas: ['M12 5v14', 'M5 12h14'],
  menos: ['M5 12h14'],
  cerrar: ['M18 6 6 18', 'M6 6l12 12'],
  check: ['M20 6 9 17l-5-5'],
  editar: ['M12 20h9', 'M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z'],
  borrar: ['M3 6h18', 'M8 6V4h8v2', 'M19 6l-1 14H6L5 6', 'M10 11v6', 'M14 11v6'],
  buscar: ['M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16Z', 'm21 21-4.3-4.3'],
  descargar: ['M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4', 'M7 10l5 5 5-5', 'M12 15V3'],
  subir: ['M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4', 'M17 8l-5-5-5 5', 'M12 3v12'],
  alerta: ['M12 9v4', 'M12 17h.01', 'M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z'],
  menu: ['M4 6h16', 'M4 12h16', 'M4 18h16'],
  recargar: ['M21 12a9 9 0 1 1-2.6-6.4', 'M21 3v6h-6'],
  externo: ['M15 3h6v6', 'M10 14 21 3', 'M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6'],
  tienda: ['M3 9l1.5-5h15L21 9', 'M3 9h18', 'M5 9v12h14V9', 'M10 21v-6h4v6'],
  tendencia: ['M3 17l6-6 4 4 8-8', 'M15 7h6v6'],
  dinero: ['M12 2v20', 'M17 6H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6'],
  enviar: ['M22 2 11 13', 'M22 2 15 22l-4-9-9-4Z'],
  ver: ['M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z', 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z'],
  clip: ['m21 11-8.5 8.5a5 5 0 0 1-7-7L14 4a3.5 3.5 0 0 1 5 5l-8.5 8.5a2 2 0 0 1-3-3L15 7'],
  codigo: ['M3 5v14', 'M7 5v14', 'M11 5v14', 'M14 5v14', 'M18 5v14', 'M21 5v14'],
  info: ['M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Z', 'M12 16v-4', 'M12 8h.01'],
};

@Component({
  selector: 'app-icono',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'icono', '[style.width.px]': 'tamano()', '[style.height.px]': 'tamano()' },
  template: `
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      @for (d of trazos(); track $index) {
        <path [attr.d]="d" />
      }
    </svg>
  `,
  styles: `:host { display: inline-flex; flex-shrink: 0; } svg { width: 100%; height: 100%; }`,
})
export class IconoComponent {
  readonly nombre = input.required<string>();
  readonly tamano = input(18);
  protected readonly trazos = computed(() => ICONOS[this.nombre()] ?? ICONOS['info']);
}
