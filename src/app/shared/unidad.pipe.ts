import { Pipe, PipeTransform } from '@angular/core';

/**
 * Muestra una cantidad con su unidad en singular o plural: 1 pieza, 60 piezas, 3 paquetes.
 * Las abreviaturas (kg, g, l, ml, pza) no se pluralizan.
 */
@Pipe({ name: 'unidad' })
export class UnidadPipe implements PipeTransform {
  transform(cantidad: number | null | undefined, unidad: string | null | undefined): string {
    const n = cantidad ?? 0;
    const u = (unidad ?? '').trim();
    if (!u) return `${n}`;
    return `${n} ${n === 1 ? u : pluralizar(u)}`;
  }
}

function pluralizar(unidad: string): string {
  if (unidad.length <= 3 || unidad.endsWith('.') || /s$/i.test(unidad)) return unidad;
  if (/[aeiouáéó]$/i.test(unidad)) return unidad + 's';
  if (/z$/i.test(unidad)) return unidad.slice(0, -1) + 'ces';
  return unidad + 'es';
}
