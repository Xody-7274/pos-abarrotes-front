import { HttpClient, HttpContext } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { SILENCIOSO } from './http.interceptors';
import {
  ArchivoInfo,
  DetalleVenta,
  Producto,
  RegistroVentaRequest,
  RespuestaCorreo,
  ResumenVenta,
} from './models';

/** Recursos con CRUD completo en el API (ruta después de /api/). */
export type Recurso =
  | 'categorias'
  | 'proveedores'
  | 'productos'
  | 'clientes'
  | 'empleados'
  | 'metodos-pago'
  | 'ventas'
  | 'detalles-venta';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);

  url(ruta: string): string {
    return `${environment.apiUrl}/api/${ruta}`;
  }

  // ---- CRUD genérico ----
  listar<T>(recurso: Recurso): Observable<T[]> {
    return this.http.get<T[]>(this.url(recurso));
  }

  obtener<T>(recurso: Recurso, id: number): Observable<T> {
    return this.http.get<T>(this.url(`${recurso}/${id}`));
  }

  crear<T>(recurso: Recurso, cuerpo: unknown): Observable<T> {
    return this.http.post<T>(this.url(recurso), cuerpo);
  }

  actualizar<T>(recurso: Recurso, id: number, cuerpo: unknown): Observable<T> {
    return this.http.put<T>(this.url(`${recurso}/${id}`), cuerpo);
  }

  eliminar(recurso: Recurso, id: number): Observable<void> {
    return this.http.delete<void>(this.url(`${recurso}/${id}`));
  }

  // ---- Endpoints especiales ----
  estado(): Observable<{ estado: string; servicio: string }> {
    return this.http.get<{ estado: string; servicio: string }>(this.url('estado'), {
      context: new HttpContext().set(SILENCIOSO, true),
    });
  }

  stockBajo(): Observable<Producto[]> {
    return this.http.get<Producto[]>(this.url('productos/stock-bajo'));
  }

  detallesDeVenta(idVenta: number): Observable<DetalleVenta[]> {
    return this.http.get<DetalleVenta[]>(this.url(`detalles-venta/venta/${idVenta}`));
  }

  registrarVenta(solicitud: RegistroVentaRequest): Observable<ResumenVenta> {
    return this.http.post<ResumenVenta>(this.url('ventas/registrar'), solicitud);
  }

  // ---- Archivos ----
  archivos(idProducto?: number | null): Observable<ArchivoInfo[]> {
    const params: Record<string, number> = idProducto ? { idProducto } : {};
    return this.http.get<ArchivoInfo[]>(this.url('archivos'), { params });
  }

  subirArchivo(archivo: File, idProducto?: number | null): Observable<ArchivoInfo> {
    const datos = new FormData();
    datos.append('archivo', archivo);
    if (idProducto) datos.append('idProducto', String(idProducto));
    return this.http.post<ArchivoInfo>(this.url('archivos'), datos);
  }

  eliminarArchivo(id: number): Observable<void> {
    return this.http.delete<void>(this.url(`archivos/${id}`));
  }

  /** Enlace directo de descarga (el navegador lo guarda con su nombre original). */
  urlDescarga(id: number): string {
    return this.url(`archivos/${id}/descargar`);
  }

  // ---- Correo ----
  enviarCorreo(destinatario: string, asunto: string, mensaje: string, archivo?: File | null): Observable<RespuestaCorreo> {
    const datos = new FormData();
    datos.append('destinatario', destinatario);
    datos.append('asunto', asunto);
    datos.append('mensaje', mensaje);
    if (archivo) datos.append('archivo', archivo);
    return this.http.post<RespuestaCorreo>(this.url('correos/enviar'), datos);
  }
}
