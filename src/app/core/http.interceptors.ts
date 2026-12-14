import { HttpContextToken, HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, finalize, throwError } from 'rxjs';
import { CargaService } from './carga.service';
import { ToastService } from './toast.service';

/** Marca una petición para que sus errores no muestren aviso (p. ej. la verificación de estado). */
export const SILENCIOSO = new HttpContextToken<boolean>(() => false);

/** Cuenta las peticiones en curso para mostrar la barra de progreso global. */
export const cargaInterceptor: HttpInterceptorFn = (req, next) => {
  const carga = inject(CargaService);
  carga.iniciar();
  return next(req).pipe(finalize(() => carga.terminar()));
};

/** Convierte los errores del API (RespuestaError) en avisos legibles. */
export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const toast = inject(ToastService);
  return next(req).pipe(
    catchError((err: unknown) => {
      if (err instanceof HttpErrorResponse && !req.context.get(SILENCIOSO)) {
        toast.error(mensajeDeError(err), titulo(err.status));
      }
      return throwError(() => err);
    }),
  );
};

export function mensajeDeError(err: HttpErrorResponse): string {
  const cuerpo = err.error;
  if (cuerpo && typeof cuerpo === 'object' && 'mensaje' in cuerpo && cuerpo.mensaje) {
    return String(cuerpo.mensaje);
  }
  switch (err.status) {
    case 0:
      return 'No se pudo conectar con el API. Revisa tu conexión o espera a que el servidor despierte.';
    case 403:
      return 'El API rechazó la petición (CORS): agrega este dominio a CORS_ORIGINS en el API.';
    case 404:
      return 'No se encontró el recurso solicitado.';
    case 409:
      return 'El registro está duplicado o tiene información relacionada.';
    case 413:
      return 'El archivo supera el tamaño máximo permitido (5 MB).';
    default:
      return `Error inesperado del servidor (${err.status}).`;
  }
}

function titulo(status: number): string {
  if (status === 0) return 'Sin conexión';
  if (status === 400) return 'Datos inválidos';
  if (status === 403) return 'Acceso denegado';
  if (status === 404) return 'No encontrado';
  if (status === 409) return 'Conflicto';
  if (status === 413) return 'Archivo muy grande';
  return 'Error';
}
