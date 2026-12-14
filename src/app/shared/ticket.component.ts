import { CurrencyPipe, DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { DetalleVenta, Venta } from '../core/models';

/** Ticket de compra con el mismo contenido que el correo que envía el API. */
@Component({
  selector: 'app-ticket',
  imports: [CurrencyPipe, DatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="ticket">
      <div class="ticket-cabeza">
        <strong>Abarrotes La Esperanza</strong>
        <span>Folio #{{ venta().idVenta }}</span>
        <span>{{ venta().fechaVenta | date: 'dd/MM/yyyy HH:mm' }}</span>
      </div>
      <dl class="ticket-datos">
        <dt>Cliente</dt>
        <dd>{{ venta().cliente ? venta().cliente!.nombre + ' ' + (venta().cliente!.apellido ?? '') : 'Público general' }}</dd>
        <dt>Atendió</dt>
        <dd>{{ venta().empleado.nombre }} {{ venta().empleado.apellido }}</dd>
        <dt>Pago</dt>
        <dd>{{ venta().metodoPago.nombre }}</dd>
      </dl>
      <table class="ticket-lineas">
        <tbody>
          @for (d of detalles(); track d.idDetalle) {
            <tr>
              <td>
                {{ d.producto.nombre }}
                <small>{{ d.cantidad }} × {{ d.precioUnitario | currency }}</small>
              </td>
              <td class="num">{{ d.subtotal | currency }}</td>
            </tr>
          } @empty {
            <tr><td colspan="2" class="texto-tenue">Sin renglones registrados</td></tr>
          }
        </tbody>
      </table>
      <div class="ticket-totales">
        <div><span>Subtotal</span><span>{{ venta().subtotal | currency }}</span></div>
        <div><span>IVA (16%)</span><span>{{ venta().iva | currency }}</span></div>
        <div class="ticket-total"><span>Total</span><span>{{ venta().total | currency }}</span></div>
      </div>
      <p class="ticket-gracias">¡Gracias por su compra!</p>
    </div>
  `,
})
export class TicketComponent {
  readonly venta = input.required<Venta>();
  readonly detalles = input<DetalleVenta[]>([]);
}
