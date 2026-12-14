import { Injectable, inject, signal } from '@angular/core';
import { timeout } from 'rxjs';
import { ApiService } from './api.service';

export type EstadoApi = 'verificando' | 'despertando' | 'en-linea' | 'sin-conexion';

/**
 * Verifica GET /api/estado. Render suspende el plan gratuito tras 15 min sin uso,
 * así que la primera respuesta puede tardar cerca de un minuto: lo avisamos.
 */
@Injectable({ providedIn: 'root' })
export class EstadoApiService {
  private readonly api = inject(ApiService);
  readonly estado = signal<EstadoApi>('verificando');

  verificar(): void {
    this.estado.set('verificando');
    const aviso = setTimeout(() => {
      if (this.estado() === 'verificando') this.estado.set('despertando');
    }, 3000);
    this.api
      .estado()
      .pipe(timeout(120_000))
      .subscribe({
        next: () => {
          clearTimeout(aviso);
          this.estado.set('en-linea');
        },
        error: () => {
          clearTimeout(aviso);
          this.estado.set('sin-conexion');
        },
      });
  }
}
