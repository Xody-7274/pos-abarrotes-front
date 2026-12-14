import { Routes } from '@angular/router';

const crud = () => import('./pages/crud/crud-page.component').then((m) => m.CrudPageComponent);

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'inicio' },
  {
    path: 'inicio',
    title: 'Inicio · La Esperanza',
    loadComponent: () => import('./pages/inicio/inicio.component').then((m) => m.InicioComponent),
  },
  {
    path: 'punto-de-venta',
    title: 'Punto de venta · La Esperanza',
    loadComponent: () => import('./pages/punto-venta/punto-venta.component').then((m) => m.PuntoVentaComponent),
  },
  {
    path: 'ventas',
    title: 'Ventas · La Esperanza',
    loadComponent: () => import('./pages/ventas/ventas.component').then((m) => m.VentasComponent),
  },
  { path: 'productos', title: 'Productos · La Esperanza', loadComponent: crud, data: { recurso: 'productos' } },
  { path: 'categorias', title: 'Categorías · La Esperanza', loadComponent: crud, data: { recurso: 'categorias' } },
  { path: 'proveedores', title: 'Proveedores · La Esperanza', loadComponent: crud, data: { recurso: 'proveedores' } },
  { path: 'clientes', title: 'Clientes · La Esperanza', loadComponent: crud, data: { recurso: 'clientes' } },
  { path: 'empleados', title: 'Empleados · La Esperanza', loadComponent: crud, data: { recurso: 'empleados' } },
  { path: 'metodos-pago', title: 'Métodos de pago · La Esperanza', loadComponent: crud, data: { recurso: 'metodos-pago' } },
  {
    path: 'archivos',
    title: 'Archivos · La Esperanza',
    loadComponent: () => import('./pages/archivos/archivos.component').then((m) => m.ArchivosComponent),
  },
  {
    path: 'correo',
    title: 'Enviar correo · La Esperanza',
    loadComponent: () => import('./pages/correo/correo.component').then((m) => m.CorreoComponent),
  },
  { path: '**', redirectTo: 'inicio' },
];
