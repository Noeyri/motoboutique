
import type { ReactNode } from 'react'

export interface RutaNavegacion {
  label: string
  path: string
  permiso: string
  grupo?: string
  // false: la ruta existe pero no se lista en el menú.
  enMenu?: boolean
  elemento?: ReactNode
}

// Secciones ocultas por ahora:
// Aprobaciones, Transferencias, Conteo físico, Ajustes,
// Proveedores, Órdenes y Recepciones.

export const rutas: RutaNavegacion[] = [
  // ADMINISTRACIÓN
  {
    label: 'Resumen general',
    path: '/admin/dashboard',
    permiso: 'USUARIO_VER',
    grupo: 'ADMINISTRACIÓN',
  },
  {
    label: 'Usuarios',
    path: '/admin/usuarios',
    permiso: 'USUARIO_VER',
    grupo: 'ADMINISTRACIÓN',
  },
  {
    label: 'Roles y permisos',
    path: '/admin/roles',
    permiso: 'ROL_VER',
    grupo: 'ADMINISTRACIÓN',
  },
  {
    label: 'Configuración',
    path: '/admin/configuracion',
    permiso: 'CONFIG_VER',
    grupo: 'ADMINISTRACIÓN',
  },

  // ALMACÉN
  {
    label: 'Resumen de almacén',
    path: '/almacen/dashboard',
    permiso: 'INVENTARIO_VER',
    grupo: 'ALMACÉN',
  },
  {
    label: 'Movimientos',
    path: '/almacen/movimientos',
    permiso: 'INVENTARIO_VER',
    grupo: 'ALMACÉN',
  },
  {
    label: 'Entradas',
    path: '/almacen/entradas',
    permiso: 'INVENTARIO_EDITAR',
    grupo: 'ALMACÉN',
  },
  {
    label: 'Salidas',
    path: '/almacen/salidas',
    permiso: 'INVENTARIO_EDITAR',
    grupo: 'ALMACÉN',
  },

  // CATÁLOGO
  {
    label: 'Productos',
    path: '/catalogo/productos',
    permiso: 'PRODUCTO_VER',
    grupo: 'CATÁLOGO',
  },
  {
    label: 'Motocicletas',
    path: '/catalogo/motos',
    permiso: 'PRODUCTO_VER',
    grupo: 'CATÁLOGO',
  },
  {
    label: 'Importación',
    path: '/catalogo/importacion',
    permiso: 'IMPORTAR_CATALOGO',
    grupo: 'CATÁLOGO',
  },

  // FINANZAS
  {
    label: 'Resumen financiero',
    path: '/finanzas/dashboard',
    permiso: 'REPORTE_VER',
    grupo: 'FINANZAS',
  },
  {
    label: 'Estadísticas',
    path: '/finanzas/estadisticas',
    permiso: 'REPORTE_VER',
    grupo: 'FINANZAS',
  },
  {
    label: 'Valorización',
    path: '/finanzas/valorizacion',
    permiso: 'REPORTE_VER',
    grupo: 'FINANZAS',
  },
  {
    label: 'Kardex',
    path: '/finanzas/kardex',
    permiso: 'KARDEX_VER',
    grupo: 'FINANZAS',
  },
  {
    label: 'Reportes',
    path: '/finanzas/reportes',
    permiso: 'REPORTE_VER',
    grupo: 'FINANZAS',
  },

  // CONSULTA
  {
    label: 'Resumen de consulta',
    path: '/consulta/dashboard',
    permiso: 'PRODUCTO_VER',
    grupo: 'CONSULTA',
  },
  {
    label: 'Stock',
    path: '/consulta/stock',
    permiso: 'INVENTARIO_VER',
    grupo: 'CONSULTA',
  },

  // RUTAS INTERNAS NO VISIBLES EN EL MENÚ
  {
    label: 'Compatibilidades',
    path: '/consulta/compatibilidades',
    permiso: 'PRODUCTO_VER',
    grupo: 'CONSULTA',
    enMenu: false,
  },
  {
    label: 'Catálogo',
    path: '/consulta/catalogo',
    permiso: 'PRODUCTO_VER',
    grupo: 'CONSULTA',
    enMenu: false,
  },
]

export function rutasPermitidas(
  tienePermiso: (permiso: string) => boolean
) {
  return rutas.filter((ruta) => tienePermiso(ruta.permiso))
}
