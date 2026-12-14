import { Injectable, signal } from '@angular/core';

export interface Confirmacion {
  titulo: string;
  mensaje: string;
  textoAceptar: string;
  peligro: boolean;
  resolver: (valor: boolean) => void;
}

/** Diálogo de confirmación con promesa: `if (await confirmar.preguntar(...))`. */
@Injectable({ providedIn: 'root' })
export class ConfirmacionService {
  readonly actual = signal<Confirmacion | null>(null);

  preguntar(titulo: string, mensaje: string, opciones: { textoAceptar?: string; peligro?: boolean } = {}): Promise<boolean> {
    return new Promise((resolver) => {
      this.actual.set({
        titulo,
        mensaje,
        textoAceptar: opciones.textoAceptar ?? 'Aceptar',
        peligro: opciones.peligro ?? false,
        resolver,
      });
    });
  }

  responder(valor: boolean): void {
    this.actual()?.resolver(valor);
    this.actual.set(null);
  }
}
