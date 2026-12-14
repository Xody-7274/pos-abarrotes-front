import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { environment } from '../../environments/environment';
import { CargaService } from '../core/carga.service';
import { EstadoApiService } from '../core/estado-api.service';
import { ConfirmacionComponent } from '../shared/confirmacion.component';
import { IconoComponent } from '../shared/icono.component';
import { ToastsComponent } from '../shared/toasts.component';

interface ItemMenu {
  ruta: string;
  texto: string;
  icono: string;
}

@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, IconoComponent, ToastsComponent, ConfirmacionComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './shell.component.html',
})
export class ShellComponent implements OnInit {
  protected readonly carga = inject(CargaService);
  protected readonly estadoApi = inject(EstadoApiService);
  protected readonly menuAbierto = signal(false);
  protected readonly swagger = `${environment.apiPublica}/swagger-ui.html`;

  protected readonly menu: { titulo: string; items: ItemMenu[] }[] = [
    {
      titulo: 'Operación',
      items: [
        { ruta: '/inicio', texto: 'Inicio', icono: 'inicio' },
        { ruta: '/punto-de-venta', texto: 'Punto de venta', icono: 'carrito' },
        { ruta: '/ventas', texto: 'Ventas', icono: 'ticket' },
      ],
    },
    {
      titulo: 'Catálogos',
      items: [
        { ruta: '/productos', texto: 'Productos', icono: 'caja' },
        { ruta: '/categorias', texto: 'Categorías', icono: 'etiqueta' },
        { ruta: '/proveedores', texto: 'Proveedores', icono: 'camion' },
        { ruta: '/clientes', texto: 'Clientes', icono: 'usuarios' },
        { ruta: '/empleados', texto: 'Empleados', icono: 'gafete' },
        { ruta: '/metodos-pago', texto: 'Métodos de pago', icono: 'tarjeta' },
      ],
    },
    {
      titulo: 'Herramientas',
      items: [
        { ruta: '/archivos', texto: 'Archivos', icono: 'archivo' },
        { ruta: '/correo', texto: 'Enviar correo', icono: 'correo' },
      ],
    },
  ];

  ngOnInit(): void {
    this.estadoApi.verificar();
  }
}
