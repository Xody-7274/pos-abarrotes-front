import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ConfirmacionService } from '../core/confirmacion.service';
import { IconoComponent } from './icono.component';

@Component({
  selector: 'app-confirmacion',
  imports: [IconoComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(document:keydown.escape)': 'servicio.actual() && servicio.responder(false)' },
  template: `
    @if (servicio.actual(); as c) {
      <div class="modal-fondo" (click)="servicio.responder(false)">
        <div class="modal modal-chico" role="alertdialog" aria-modal="true" (click)="$event.stopPropagation()">
          <div class="confirmacion">
            <div class="confirmacion-icono" [class.peligro]="c.peligro">
              <app-icono [nombre]="c.peligro ? 'borrar' : 'info'" [tamano]="22" />
            </div>
            <h3>{{ c.titulo }}</h3>
            <p>{{ c.mensaje }}</p>
          </div>
          <div class="modal-pie">
            <button class="btn btn-secundario" type="button" (click)="servicio.responder(false)">Cancelar</button>
            <button class="btn" [class.btn-peligro]="c.peligro" type="button" (click)="servicio.responder(true)">{{ c.textoAceptar }}</button>
          </div>
        </div>
      </div>
    }
  `,
})
export class ConfirmacionComponent {
  protected readonly servicio = inject(ConfirmacionService);
}
