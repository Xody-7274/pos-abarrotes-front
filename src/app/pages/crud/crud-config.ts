import { Recurso } from '../../core/api.service';

/* eslint-disable @typescript-eslint/no-explicit-any */
export type Registro = Record<string, any>;

export type TipoCampo = 'texto' | 'correo' | 'numero' | 'dinero' | 'fecha' | 'area' | 'seleccion';

export interface Campo {
  clave: string;
  etiqueta: string;
  tipo: TipoCampo;
  requerido?: boolean;
  max?: number;
  min?: number;
  porDefecto?: unknown;
  ayuda?: string;
  ancho?: 'completo';
  /** Para 'seleccion': catálogo del que salen las opciones y cómo se arma la relación {idX: n}. */
  origen?: { recurso: Recurso; id: string; texto: string };
}

export type TipoColumna = 'texto' | 'dinero' | 'fecha' | 'stock' | 'id';

export interface Columna {
  titulo: string;
  valor: (r: Registro) => unknown;
  tipo?: TipoColumna;
  secundaria?: (r: Registro) => unknown;
}

export interface ConfigCrud {
  recurso: Recurso;
  titulo: string;
  singular: string;
  /** Artículo para los mensajes: "la categoría", "el producto". */
  articulo: 'el' | 'la';
  descripcion: string;
  icono: string;
  id: string;
  campos: Campo[];
  columnas: Columna[];
  textoBusqueda: (r: Registro) => string;
}

const unir = (...v: unknown[]) => v.filter(Boolean).join(' ');

export const CONFIGS: Record<string, ConfigCrud> = {
  productos: {
    recurso: 'productos',
    titulo: 'Productos',
    singular: 'producto',
    articulo: 'el',
    descripcion: 'Inventario de la tienda con precios, existencias y proveedor.',
    icono: 'caja',
    id: 'idProducto',
    campos: [
      { clave: 'codigoBarras', etiqueta: 'Código de barras', tipo: 'texto', requerido: true, max: 20 },
      { clave: 'nombre', etiqueta: 'Nombre', tipo: 'texto', requerido: true, max: 100 },
      { clave: 'descripcion', etiqueta: 'Descripción', tipo: 'area', max: 200, ancho: 'completo' },
      { clave: 'categoria', etiqueta: 'Categoría', tipo: 'seleccion', requerido: true, origen: { recurso: 'categorias', id: 'idCategoria', texto: 'nombre' } },
      { clave: 'proveedor', etiqueta: 'Proveedor', tipo: 'seleccion', requerido: true, origen: { recurso: 'proveedores', id: 'idProveedor', texto: 'nombreEmpresa' } },
      { clave: 'precioCompra', etiqueta: 'Precio de compra', tipo: 'dinero', requerido: true, min: 0 },
      { clave: 'precioVenta', etiqueta: 'Precio de venta', tipo: 'dinero', requerido: true, min: 0 },
      { clave: 'stockActual', etiqueta: 'Existencias', tipo: 'numero', requerido: true, min: 0, porDefecto: 0 },
      { clave: 'stockMinimo', etiqueta: 'Stock mínimo', tipo: 'numero', requerido: true, min: 0, porDefecto: 5, ayuda: 'Debajo de este valor se marca como stock bajo.' },
      { clave: 'unidadMedida', etiqueta: 'Unidad de medida', tipo: 'texto', requerido: true, max: 20, porDefecto: 'pieza' },
    ],
    columnas: [
      { titulo: 'Producto', valor: (r) => r['nombre'], secundaria: (r) => r['codigoBarras'] },
      { titulo: 'Categoría', valor: (r) => r['categoria']?.nombre },
      { titulo: 'Proveedor', valor: (r) => r['proveedor']?.nombreEmpresa },
      { titulo: 'P. compra', valor: (r) => r['precioCompra'], tipo: 'dinero' },
      { titulo: 'P. venta', valor: (r) => r['precioVenta'], tipo: 'dinero' },
      { titulo: 'Existencias', valor: (r) => r['stockActual'], tipo: 'stock' },
    ],
    textoBusqueda: (r) => unir(r['nombre'], r['codigoBarras'], r['categoria']?.nombre, r['proveedor']?.nombreEmpresa),
  },

  categorias: {
    recurso: 'categorias',
    titulo: 'Categorías',
    singular: 'categoría',
    articulo: 'la',
    descripcion: 'Agrupan los productos del inventario.',
    icono: 'etiqueta',
    id: 'idCategoria',
    campos: [
      { clave: 'nombre', etiqueta: 'Nombre', tipo: 'texto', requerido: true, max: 50, ayuda: 'Debe ser único.' },
      { clave: 'descripcion', etiqueta: 'Descripción', tipo: 'area', max: 150, ancho: 'completo' },
    ],
    columnas: [
      { titulo: 'ID', valor: (r) => r['idCategoria'], tipo: 'id' },
      { titulo: 'Nombre', valor: (r) => r['nombre'] },
      { titulo: 'Descripción', valor: (r) => r['descripcion'] },
    ],
    textoBusqueda: (r) => unir(r['nombre'], r['descripcion']),
  },

  proveedores: {
    recurso: 'proveedores',
    titulo: 'Proveedores',
    singular: 'proveedor',
    articulo: 'el',
    descripcion: 'Empresas que surten los productos de la tienda.',
    icono: 'camion',
    id: 'idProveedor',
    campos: [
      { clave: 'nombreEmpresa', etiqueta: 'Empresa', tipo: 'texto', requerido: true, max: 100 },
      { clave: 'nombreContacto', etiqueta: 'Contacto', tipo: 'texto', max: 80 },
      { clave: 'telefono', etiqueta: 'Teléfono', tipo: 'texto', max: 15 },
      { clave: 'correo', etiqueta: 'Correo', tipo: 'correo', max: 100 },
      { clave: 'direccion', etiqueta: 'Dirección', tipo: 'area', max: 150, ancho: 'completo' },
    ],
    columnas: [
      { titulo: 'Empresa', valor: (r) => r['nombreEmpresa'], secundaria: (r) => r['direccion'] },
      { titulo: 'Contacto', valor: (r) => r['nombreContacto'] },
      { titulo: 'Teléfono', valor: (r) => r['telefono'] },
      { titulo: 'Correo', valor: (r) => r['correo'] },
    ],
    textoBusqueda: (r) => unir(r['nombreEmpresa'], r['nombreContacto'], r['correo'], r['telefono']),
  },

  clientes: {
    recurso: 'clientes',
    titulo: 'Clientes',
    singular: 'cliente',
    articulo: 'el',
    descripcion: 'Si el cliente tiene correo, recibe su ticket al registrar una venta.',
    icono: 'usuarios',
    id: 'idCliente',
    campos: [
      { clave: 'nombre', etiqueta: 'Nombre', tipo: 'texto', requerido: true, max: 50 },
      { clave: 'apellido', etiqueta: 'Apellido', tipo: 'texto', max: 50 },
      { clave: 'telefono', etiqueta: 'Teléfono', tipo: 'texto', max: 15 },
      { clave: 'correo', etiqueta: 'Correo', tipo: 'correo', max: 100, ayuda: 'Se usa para enviar el ticket de compra.' },
      { clave: 'direccion', etiqueta: 'Dirección', tipo: 'area', max: 150, ancho: 'completo' },
    ],
    columnas: [
      { titulo: 'Cliente', valor: (r) => unir(r['nombre'], r['apellido']), secundaria: (r) => r['direccion'] },
      { titulo: 'Teléfono', valor: (r) => r['telefono'] },
      { titulo: 'Correo', valor: (r) => r['correo'] },
    ],
    textoBusqueda: (r) => unir(r['nombre'], r['apellido'], r['correo'], r['telefono']),
  },

  empleados: {
    recurso: 'empleados',
    titulo: 'Empleados',
    singular: 'empleado',
    articulo: 'el',
    descripcion: 'Personal que atiende y registra las ventas.',
    icono: 'gafete',
    id: 'idEmpleado',
    campos: [
      { clave: 'nombre', etiqueta: 'Nombre', tipo: 'texto', requerido: true, max: 50 },
      { clave: 'apellido', etiqueta: 'Apellido', tipo: 'texto', requerido: true, max: 50 },
      { clave: 'puesto', etiqueta: 'Puesto', tipo: 'texto', requerido: true, max: 40 },
      { clave: 'telefono', etiqueta: 'Teléfono', tipo: 'texto', max: 15 },
      { clave: 'fechaContratacion', etiqueta: 'Fecha de contratación', tipo: 'fecha' },
      { clave: 'salario', etiqueta: 'Salario', tipo: 'dinero', min: 0 },
    ],
    columnas: [
      { titulo: 'Empleado', valor: (r) => unir(r['nombre'], r['apellido']), secundaria: (r) => r['telefono'] },
      { titulo: 'Puesto', valor: (r) => r['puesto'] },
      { titulo: 'Contratación', valor: (r) => r['fechaContratacion'], tipo: 'fecha' },
      { titulo: 'Salario', valor: (r) => r['salario'], tipo: 'dinero' },
    ],
    textoBusqueda: (r) => unir(r['nombre'], r['apellido'], r['puesto']),
  },

  'metodos-pago': {
    recurso: 'metodos-pago',
    titulo: 'Métodos de pago',
    singular: 'método de pago',
    articulo: 'el',
    descripcion: 'Formas de pago aceptadas en caja.',
    icono: 'tarjeta',
    id: 'idMetodoPago',
    campos: [
      { clave: 'nombre', etiqueta: 'Nombre', tipo: 'texto', requerido: true, max: 30, ayuda: 'Debe ser único.' },
      { clave: 'descripcion', etiqueta: 'Descripción', tipo: 'area', max: 150, ancho: 'completo' },
    ],
    columnas: [
      { titulo: 'ID', valor: (r) => r['idMetodoPago'], tipo: 'id' },
      { titulo: 'Nombre', valor: (r) => r['nombre'] },
      { titulo: 'Descripción', valor: (r) => r['descripcion'] },
    ],
    textoBusqueda: (r) => unir(r['nombre'], r['descripcion']),
  },
};
