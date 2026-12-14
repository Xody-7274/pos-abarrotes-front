/** Redondeo a 2 decimales igual que el API (RoundingMode.HALF_UP), trabajando en centavos. */
export const TASA_IVA = 0.16;

export function aCentavos(valor: number): number {
  return Math.round(valor * 100);
}

export function importeLinea(precio: number, cantidad: number): number {
  return (aCentavos(precio) * cantidad) / 100;
}

export function calcularTotales(lineas: { precio: number; cantidad: number }[]): {
  subtotal: number;
  iva: number;
  total: number;
} {
  const subtotalCent = lineas.reduce((s, l) => s + aCentavos(l.precio) * l.cantidad, 0);
  const ivaCent = Math.round(subtotalCent * TASA_IVA);
  return { subtotal: subtotalCent / 100, iva: ivaCent / 100, total: (subtotalCent + ivaCent) / 100 };
}

export function tamanoLegible(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
