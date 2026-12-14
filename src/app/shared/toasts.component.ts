import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ToastService } from '../core/toast.service';
import { IconoComponent } from './icono.component';

@Component({
  selector: 'app-toasts',
  imports: [IconoComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="toasts" aria-live="polite">
      @for (t of servicio.toasts(); track t.id) {
        <div [class]="'toast toast-' + t.tipo" role="status">
          <app-icono [nombre]="t.tipo === 'exito' ? 'check' : t.tipo === 'error' ? 'alerta' : 'info'" [tamano]="20" />
          <div class="toast-texto">
            <strong>{{ t.titulo }}</strong>
            <span>{{ t.mensaje }}</span>
          </div>
          <button class="icon-btn" type="button" (click)="servicio.cerrar(t.id)" aria-label="Cerrar aviso">
            <app-icono nombre="cerrar" [tamano]="16" />
          </button>
        </div>
      }
    </div>
  `,
})
export class ToastsComponent {
  protected readonly servicio = inject(ToastService);
}
