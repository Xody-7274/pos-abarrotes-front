import { Injectable, signal } from '@angular/core';

export type TipoToast = 'exito' | 'error' | 'info';

export interface Toast {
  id: number;
  tipo: TipoToast;
  titulo: string;
  mensaje: string;
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  readonly toasts = signal<Toast[]>([]);
  private siguiente = 1;

  exito(mensaje: string, titulo = 'Listo'): void {
    this.mostrar('exito', titulo, mensaje);
  }

  error(mensaje: string, titulo = 'Error'): void {
    this.mostrar('error', titulo, mensaje, 7000);
  }

  info(mensaje: string, titulo = 'Aviso'): void {
    this.mostrar('info', titulo, mensaje);
  }

  cerrar(id: number): void {
    this.toasts.update((lista) => lista.filter((t) => t.id !== id));
  }

  private mostrar(tipo: TipoToast, titulo: string, mensaje: string, duracion = 4500): void {
    const id = this.siguiente++;
    this.toasts.update((lista) => [...lista.slice(-3), { id, tipo, titulo, mensaje }]);
    setTimeout(() => this.cerrar(id), duracion);
  }
}
