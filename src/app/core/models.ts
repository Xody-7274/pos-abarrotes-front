/** Tipos que reflejan las entidades y DTOs del API (paquete com.ipn.mx.posabarrotes). */

export interface Categoria {
  idCategoria?: number;
  nombre: string;
  descripcion?: string | null;
}

export interface Proveedor {
  idProveedor?: number;
  nombreEmpresa: string;
  nombreContacto?: string | null;
  telefono?: string | null;
  correo?: string | null;
  direccion?: string | null;
}

export interface Producto {
  idProducto?: number;
  codigoBarras: string;
  nombre: string;
  descripcion?: string | null;
  precioCompra: number;
  precioVenta: number;
  unidadMedida: string;
  stockActual: number;
  stockMinimo: number;
  categoria: Categoria;
  proveedor: Proveedor;
}

export interface Cliente {
  idCliente?: number;
  nombre: string;
  apellido?: string | null;
  telefono?: string | null;
  correo?: string | null;
  direccion?: string | null;
}

export interface Empleado {
  idEmpleado?: number;
  nombre: string;
  apellido: string;
  puesto: string;
  telefono?: string | null;
  fechaContratacion?: string | null;
  salario?: number | null;
}

export interface MetodoPago {
  idMetodoPago?: number;
  nombre: string;
  descripcion?: string | null;
}

export interface Venta {
  idVenta: number;
  fechaVenta: string;
  cliente?: Cliente | null;
  empleado: Empleado;
  metodoPago: MetodoPago;
  subtotal: number;
  iva: number;
  total: number;
}

export interface DetalleVenta {
  idDetalle: number;
  venta: Venta;
  producto: Producto;
  cantidad: number;
  precioUnitario: number;
  subtotal: number;
}

export interface ItemVentaRequest {
  idProducto: number;
  cantidad: number;
}

export interface RegistroVentaRequest {
  idCliente: number | null;
  idEmpleado: number;
  idMetodoPago: number;
  productos: ItemVentaRequest[];
}

export interface ResumenVenta {
  venta: Venta;
  detalles: DetalleVenta[];
  correoEnviado: boolean;
  mensajeCorreo?: string | null;
}

export interface ArchivoInfo {
  idArchivo: number;
  nombreOriginal: string;
  tipoContenido?: string | null;
  tamanoBytes: number;
  fechaSubida: string;
  idProducto?: number | null;
}

export interface RespuestaCorreo {
  estado: string;
  mensaje: string;
  destinatario: string;
  adjunto?: string | null;
}

export interface RespuestaError {
  estado: string;
  mensaje: string;
}
