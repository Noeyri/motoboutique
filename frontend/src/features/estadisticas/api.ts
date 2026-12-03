import { apiFetch } from '../../api/client'

export interface ResumenEstadistico {
  unidadesVendidas: number
  operacionesVenta: number
  entradas: number
  salidas: number
  porcentajeEntradas: number
  porcentajeSalidas: number
}

export interface EstadoInventario {
  stockNormal: number
  stockBajo: number
  agotados: number
  porcentajeNormal: number
  porcentajeBajo: number
  porcentajeAgotado: number
}

export interface PuntoSerie {
  periodo: string
  entradas: number
  salidas: number
  unidadesVendidas: number
  operacionesVenta: number
}

export interface ProductoVendido {
  productoId: number
  codigo: string
  producto: string
  unidadesVendidas: number
  operaciones: number
  porcentajeDelTotal: number
}

export interface DistribucionSalida {
  motivo: string
  cantidad: number
  operaciones: number
  porcentaje: number
}

export interface Estadisticas {
  desde: string
  hasta: string
  almacenId: number | null
  resumen: ResumenEstadistico
  inventario: EstadoInventario
  serieDiaria: PuntoSerie[]
  serieSemanal: PuntoSerie[]
  serieMensual: PuntoSerie[]
  productosMasVendidos: ProductoVendido[]
  salidasPorMotivo: DistribucionSalida[]
}

export interface FiltrosEstadisticas {
  desde: string
  hasta: string
  almacenId?: number
}

function construirParametros(
  filtros: FiltrosEstadisticas
): string {
  const parametros = new URLSearchParams()

  parametros.set('desde', filtros.desde)
  parametros.set('hasta', filtros.hasta)

  if (filtros.almacenId !== undefined) {
    parametros.set('almacenId', String(filtros.almacenId))
  }

  return parametros.toString()
}

export const estadisticasApi = {
  obtener: (filtros: FiltrosEstadisticas) =>
    apiFetch<Estadisticas>(
      `/api/estadisticas?${construirParametros(filtros)}`
    ),
}