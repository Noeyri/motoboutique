import { useQuery } from '@tanstack/react-query'

import { inventarioApi } from '../inventario/api'
import { estadisticasApi } from './api'

import type { FiltrosEstadisticas } from './api'

export function useEstadisticas(
  filtros: FiltrosEstadisticas
) {
  return useQuery({
    queryKey: [
      'estadisticas',
      filtros.desde,
      filtros.hasta,
      filtros.almacenId ?? null,
    ],

    queryFn: () => estadisticasApi.obtener(filtros),

    enabled:
      Boolean(filtros.desde) &&
      Boolean(filtros.hasta) &&
      filtros.desde <= filtros.hasta,

    staleTime: 30 * 1000,

    retry: 1,
  })
}

export function useAlmacenesEstadisticas() {
  return useQuery({
    queryKey: ['estadisticas', 'almacenes'],

    queryFn: () => inventarioApi.almacenes(),

    staleTime: 5 * 60 * 1000,

    retry: 1,
  })
}