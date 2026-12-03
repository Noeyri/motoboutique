
import { useMemo, useState } from 'react'

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

import { Icon } from '../../components/Icon'

import {
  useAlmacenesEstadisticas,
  useEstadisticas,
} from './hooks'

import type {
  FiltrosEstadisticas,
  PuntoSerie,
} from './api'

import './estadisticas.css'

type Pestana = 'resumen' | 'ventas' | 'productos' | 'almacen'
type Periodo = 'diaria' | 'semanal' | 'mensual'

const COLORES = [
  'var(--link)',
  'var(--success)',
  'var(--warning)',
  'var(--danger)',
  'var(--accent)',
]

const TOOLTIP = {
  backgroundColor: 'var(--surface)',
  border: '1px solid var(--border)',
  borderRadius: '8px',
  color: 'var(--text)',
}

function formatoFecha(fecha: Date): string {
  const anio = fecha.getFullYear()
  const mes = String(fecha.getMonth() + 1).padStart(2, '0')
  const dia = String(fecha.getDate()).padStart(2, '0')

  return `${anio}-${mes}-${dia}`
}

function fechaPredeterminada(): string {
  const fecha = new Date()
  fecha.setDate(fecha.getDate() - 29)
  return formatoFecha(fecha)
}

function formatoNumero(valor: number | null | undefined): string {
  return new Intl.NumberFormat('es-PE', {
    maximumFractionDigits: 2,
  }).format(valor ?? 0)
}

function formatoPeriodo(fecha: string, periodo: Periodo): string {
  const valor = new Date(`${fecha}T12:00:00`)

  if (Number.isNaN(valor.getTime())) {
    return fecha
  }

  return new Intl.DateTimeFormat('es-PE', {
    day: periodo === 'mensual' ? undefined : '2-digit',
    month: 'short',
    year: periodo === 'mensual' ? '2-digit' : undefined,
  }).format(valor)
}

function formatoMotivo(motivo: string): string {
  return motivo
    .replace(/_/g, ' ')
    .toLowerCase()
    .replace(/\b\w/g, letra => letra.toUpperCase())
}

function EstadoVacio({ mensaje }: { mensaje: string }) {
  return (
    <div className="stats-state">
      <Icon name="chart" size={28} />
      <p className="stats-state__title">
        Sin información disponible
      </p>
      <p className="stats-state__description">
        {mensaje}
      </p>
    </div>
  )
}

function Indicador({
  titulo,
  valor,
  descripcion,
  icono,
  variante = '',
}: {
  titulo: string
  valor: string
  descripcion: string
  icono: string
  variante?: string
}) {
  return (
    <article className={`stats-kpi ${variante}`}>
      <div className="stats-kpi__top">
        <span className="stats-kpi__label">
          {titulo}
        </span>

        <span className="stats-kpi__icon">
          <Icon name={icono} size={19} />
        </span>
      </div>

      <strong className="stats-kpi__value">
        {valor}
      </strong>

      <span className="stats-kpi__description">
        {descripcion}
      </span>
    </article>
  )
}

function SelectorPeriodo({
  valor,
  cambiar,
}: {
  valor: Periodo
  cambiar: (periodo: Periodo) => void
}) {
  const opciones: Array<{
    valor: Periodo
    etiqueta: string
  }> = [
    { valor: 'diaria', etiqueta: 'Día' },
    { valor: 'semanal', etiqueta: 'Semana' },
    { valor: 'mensual', etiqueta: 'Mes' },
  ]

  return (
    <div className="stats-actions">
      {opciones.map(opcion => (
        <button
          key={opcion.valor}
          type="button"
          className="stats-action"
          aria-pressed={valor === opcion.valor}
          style={
            valor === opcion.valor
              ? {
                  borderColor: 'var(--link)',
                  color: 'var(--link)',
                }
              : undefined
          }
          onClick={() => cambiar(opcion.valor)}
        >
          {opcion.etiqueta}
        </button>
      ))}
    </div>
  )
}

function GraficoMovimientos({
  serie,
}: {
  serie: Array<PuntoSerie & { etiqueta: string }>
}) {
  if (serie.length === 0) {
    return (
      <EstadoVacio mensaje="No hay movimientos registrados para este período." />
    )
  }

  return (
    <div className="stats-chart stats-chart--large">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={serie}
          margin={{ top: 10, right: 10, left: -15, bottom: 5 }}
          barGap={5}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="var(--border)"
          />

          <XAxis
            dataKey="etiqueta"
            tick={{ fontSize: 10, fill: 'var(--text-secondary)' }}
            tickLine={false}
            axisLine={{ stroke: 'var(--border)' }}
          />

          <YAxis
            tick={{ fontSize: 10, fill: 'var(--text-secondary)' }}
            tickLine={false}
            axisLine={false}
          />

          <Tooltip contentStyle={TOOLTIP} />

          <Legend />

          <Bar
            dataKey="entradas"
            name="Entradas"
            fill="var(--success)"
            radius={[5, 5, 0, 0]}
          />

          <Bar
            dataKey="salidas"
            name="Salidas"
            fill="var(--accent)"
            radius={[5, 5, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

function GraficoVentas({
  serie,
}: {
  serie: Array<PuntoSerie & { etiqueta: string }>
}) {
  if (serie.length === 0) {
    return (
      <EstadoVacio mensaje="No se encontraron ventas en este período." />
    )
  }

  return (
    <div className="stats-chart stats-chart--large">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={serie}
          margin={{ top: 10, right: 15, left: -15, bottom: 5 }}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="var(--border)"
          />

          <XAxis
            dataKey="etiqueta"
            tick={{ fontSize: 10, fill: 'var(--text-secondary)' }}
            tickLine={false}
            axisLine={{ stroke: 'var(--border)' }}
          />

          <YAxis
            tick={{ fontSize: 10, fill: 'var(--text-secondary)' }}
            tickLine={false}
            axisLine={false}
          />

          <Tooltip contentStyle={TOOLTIP} />
          <Legend />

          <Line
            type="monotone"
            dataKey="unidadesVendidas"
            name="Unidades vendidas"
            stroke="var(--link)"
            strokeWidth={3}
            dot={{ r: 3 }}
            activeDot={{ r: 6 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}

function GraficoProductos({
  productos,
}: {
  productos: Array<{
    codigo: string
    producto: string
    unidadesVendidas: number
  }>
}) {
  if (productos.length === 0) {
    return (
      <EstadoVacio mensaje="No hay productos con ventas registradas." />
    )
  }

  return (
    <div className="stats-chart stats-chart--large">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={productos}
          layout="vertical"
          margin={{ top: 5, right: 25, left: 10, bottom: 5 }}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="var(--border)"
            horizontal={false}
          />

          <XAxis
            type="number"
            tick={{ fontSize: 10, fill: 'var(--text-secondary)' }}
            tickLine={false}
            axisLine={{ stroke: 'var(--border)' }}
          />

          <YAxis
            type="category"
            dataKey="producto"
            width={155}
            tick={{ fontSize: 9, fill: 'var(--text-secondary)' }}
            tickLine={false}
            axisLine={false}
          />

          <Tooltip contentStyle={TOOLTIP} />

          <Bar
            dataKey="unidadesVendidas"
            name="Unidades vendidas"
            fill="var(--link)"
            radius={[0, 6, 6, 0]}
            barSize={19}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

function GraficoDistribucion({
  datos,
  tipo,
}: {
  datos: Array<{
    nombre: string
    cantidad: number
  }>
  tipo: string
}) {
  const datosValidos = datos.filter(item => item.cantidad > 0)

  if (datosValidos.length === 0) {
    return (
      <EstadoVacio mensaje={`No hay datos para mostrar en ${tipo.toLowerCase()}.`} />
    )
  }

  return (
    <div className="stats-chart stats-chart--medium">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={datosValidos}
            dataKey="cantidad"
            nameKey="nombre"
            cx="50%"
            cy="50%"
            innerRadius={53}
            outerRadius={88}
            paddingAngle={3}
            label={({ percent }) =>
              `${((percent ?? 0) * 100).toFixed(1)}%`
            }
            labelLine={false}
          >
            {datosValidos.map((item, index) => (
              <Cell
                key={`${item.nombre}-${index}`}
                fill={COLORES[index % COLORES.length]}
              />
            ))}
          </Pie>

          <Tooltip contentStyle={TOOLTIP} />

          <Legend
            verticalAlign="bottom"
            height={36}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}

export function EstadisticasPage() {
  const [pestana, setPestana] = useState<Pestana>('resumen')
  const [periodo, setPeriodo] = useState<Periodo>('diaria')
  const [desde, setDesde] = useState(fechaPredeterminada)
  const [hasta, setHasta] = useState(() => formatoFecha(new Date()))
  const [almacenId, setAlmacenId] = useState('')

  const filtros = useMemo<FiltrosEstadisticas>(() => {
    const resultado: FiltrosEstadisticas = {
      desde,
      hasta,
    }

    if (almacenId !== '') {
      resultado.almacenId = Number(almacenId)
    }

    return resultado
  }, [desde, hasta, almacenId])

  const consulta = useEstadisticas(filtros)
  const almacenesConsulta = useAlmacenesEstadisticas()

  const datos = consulta.data
  const resumen = datos?.resumen
  const inventario = datos?.inventario

  const rangoValido =
    desde !== '' &&
    hasta !== '' &&
    desde <= hasta

  const serieFuente = useMemo(() => {
    if (!datos) return []

    if (periodo === 'semanal') return datos.serieSemanal
    if (periodo === 'mensual') return datos.serieMensual

    return datos.serieDiaria
  }, [datos, periodo])

  const serieGrafico = useMemo(
    () =>
      serieFuente.map(punto => ({
        ...punto,
        etiqueta: formatoPeriodo(punto.periodo, periodo),
      })),
    [serieFuente, periodo],
  )

  const productos = datos?.productosMasVendidos ?? []
  const motivos = datos?.salidasPorMotivo ?? []
  const almacenes = almacenesConsulta.data ?? []

  const totalProductos =
    (inventario?.stockNormal ?? 0) +
    (inventario?.stockBajo ?? 0) +
    (inventario?.agotados ?? 0)

  const estadoGrafico = [
    {
      nombre: 'Stock normal',
      cantidad: inventario?.stockNormal ?? 0,
    },
    {
      nombre: 'Stock bajo',
      cantidad: inventario?.stockBajo ?? 0,
    },
    {
      nombre: 'Agotados',
      cantidad: inventario?.agotados ?? 0,
    },
  ]

  const motivosGrafico = motivos.map(item => ({
    nombre: formatoMotivo(item.motivo),
    cantidad: item.cantidad,
  }))

  const productosGrafico = productos.map(item => ({
    codigo: item.codigo,
    producto: item.producto,
    unidadesVendidas: item.unidadesVendidas,
  }))

  const porcentajeVentas =
    resumen && resumen.salidas > 0
      ? (resumen.unidadesVendidas / resumen.salidas) * 100
      : 0

  const pestanas: Array<{
    id: Pestana
    titulo: string
  }> = [
    { id: 'resumen', titulo: 'Resumen' },
    { id: 'ventas', titulo: 'Ventas' },
    { id: 'productos', titulo: 'Productos' },
    { id: 'almacen', titulo: 'Movimientos de almacén' },
  ]

  return (
    <div className="stats-page">

      <section className="stats-header">
        <div className="stats-header__content">
          <span className="stats-eyebrow">
            MOTO BOUTIQUE / ANÁLISIS
          </span>

          <h2 className="stats-title">
            Centro de estadísticas
          </h2>

          <p className="stats-description">
            Analiza las ventas, el comportamiento de los productos
            y los movimientos del inventario.
          </p>
        </div>
      </section>

      {/* FILTROS */}

      <section className="stats-toolbar">
        <div className="stats-filters">

          <div className="stats-filter">
            <label htmlFor="stats-desde">Desde</label>

            <input
              id="stats-desde"
              type="date"
              value={desde}
              max={hasta || undefined}
              onChange={event => setDesde(event.target.value)}
            />
          </div>

          <div className="stats-filter">
            <label htmlFor="stats-hasta">Hasta</label>

            <input
              id="stats-hasta"
              type="date"
              value={hasta}
              min={desde || undefined}
              onChange={event => setHasta(event.target.value)}
            />
          </div>

          <div className="stats-filter">
            <label htmlFor="stats-almacen">Almacén</label>

            <select
              id="stats-almacen"
              value={almacenId}
              onChange={event => setAlmacenId(event.target.value)}
            >
              <option value="">Todos los almacenes</option>

              {almacenes.map(almacen => (
                <option key={almacen.id} value={almacen.id}>
                  {almacen.nombre}
                </option>
              ))}
            </select>
          </div>

        </div>

        <div className="stats-actions">
          <button
            type="button"
            className="stats-action"
            disabled={!rangoValido || consulta.isFetching}
            onClick={() => void consulta.refetch()}
          >
            <Icon name="chart" size={15} />

            {consulta.isFetching ? 'Actualizando...' : 'Actualizar'}
          </button>
        </div>
      </section>

      {/* NAVEGACIÓN INTERNA */}

      <nav
        className="stats-tabs"
        role="tablist"
        aria-label="Vistas de estadísticas"
      >
        {pestanas.map(tab => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={pestana === tab.id}
            className={
              pestana === tab.id
                ? 'stats-tab active'
                : 'stats-tab'
            }
            onClick={() => setPestana(tab.id)}
          >
            {tab.titulo}
          </button>
        ))}
      </nav>

      {/* VALIDACIONES */}

      {!rangoValido ? (
        <EstadoVacio
          mensaje="Selecciona un rango de fechas válido."
        />
      ) : consulta.isLoading ? (
        <div className="stats-grid">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              className="stats-panel stats-panel--third"
              key={index}
            >
              <div className="stats-skeleton stats-skeleton--value" />
              <div className="stats-skeleton stats-skeleton--chart" />
            </div>
          ))}
        </div>
      ) : consulta.isError ? (
        <div className="stats-panel">
          <div className="stats-state">
            <Icon name="file" size={30} />

            <p className="stats-state__title">
              No se pudieron cargar las estadísticas
            </p>

            <p className="stats-state__description">
              {consulta.error instanceof Error
                ? consulta.error.message
                : 'Ocurrió un error al consultar el servidor.'}
            </p>

            <button
              type="button"
              className="stats-action"
              onClick={() => void consulta.refetch()}
            >
              Reintentar
            </button>
          </div>
        </div>
      ) : datos ? (

        <>

          {/* RESUMEN */}

          {pestana === 'resumen' && (
            <>
              <section className="stats-kpis">
                <Indicador
                  titulo="Unidades vendidas"
                  valor={formatoNumero(resumen?.unidadesVendidas)}
                  descripcion={`${formatoNumero(resumen?.operacionesVenta)} registros de venta`}
                  icono="cart"
                  variante="stats-kpi--success"
                />

                <Indicador
                  titulo="Entradas de inventario"
                  valor={formatoNumero(resumen?.entradas)}
                  descripcion="Unidades ingresadas"
                  icono="plus"
                  variante="stats-kpi--success"
                />

                <Indicador
                  titulo="Salidas de inventario"
                  valor={formatoNumero(resumen?.salidas)}
                  descripcion="Unidades retiradas"
                  icono="move"
                  variante="stats-kpi--warning"
                />

                <Indicador
                  titulo="Productos evaluados"
                  valor={formatoNumero(totalProductos)}
                  descripcion={`${formatoNumero(inventario?.stockBajo)} con stock bajo`}
                  icono="box"
                />
              </section>

              <section className="stats-grid">

                <article className="stats-panel stats-panel--wide">
                  <div className="stats-panel__header">
                    <div className="stats-panel__heading">
                      <h3 className="stats-panel__title">
                        Actividad del inventario
                      </h3>

                      <p className="stats-panel__subtitle">
                        Comparación de entradas y salidas
                      </p>
                    </div>

                    <SelectorPeriodo
                      valor={periodo}
                      cambiar={setPeriodo}
                    />
                  </div>

                  <GraficoMovimientos serie={serieGrafico} />
                </article>

                <article className="stats-panel stats-panel--side">
                  <div className="stats-panel__header">
                    <div className="stats-panel__heading">
                      <h3 className="stats-panel__title">
                        Estado del inventario
                      </h3>

                      <p className="stats-panel__subtitle">
                        Distribución de productos activos
                      </p>
                    </div>
                  </div>

                  <GraficoDistribucion
                    datos={estadoGrafico}
                    tipo="estado del inventario"
                  />

                  <div className="stats-legend">
                    <span className="stats-legend__item">
                      <i
                        className="stats-legend__dot"
                        style={{ background: 'var(--success)' }}
                      />
                      Normal: {formatoNumero(inventario?.porcentajeNormal)}%
                    </span>

                    <span className="stats-legend__item">
                      <i
                        className="stats-legend__dot"
                        style={{ background: 'var(--warning)' }}
                      />
                      Bajo: {formatoNumero(inventario?.porcentajeBajo)}%
                    </span>

                    <span className="stats-legend__item">
                      <i
                        className="stats-legend__dot"
                        style={{ background: 'var(--danger)' }}
                      />
                      Agotado: {formatoNumero(inventario?.porcentajeAgotado)}%
                    </span>
                  </div>
                </article>

              </section>

              <section className="stats-grid">

                <article className="stats-panel stats-panel--half">
                  <div className="stats-panel__header">
                    <div className="stats-panel__heading">
                      <h3 className="stats-panel__title">
                        Productos más vendidos
                      </h3>

                      <p className="stats-panel__subtitle">
                        Los cinco productos principales
                      </p>
                    </div>
                  </div>

                  <GraficoProductos
                    productos={productosGrafico.slice(0, 5)}
                  />
                </article>

                <article className="stats-panel stats-panel--half">
                  <div className="stats-panel__header">
                    <div className="stats-panel__heading">
                      <h3 className="stats-panel__title">
                        Motivos de salida
                      </h3>

                      <p className="stats-panel__subtitle">
                        Distribución según el motivo registrado
                      </p>
                    </div>
                  </div>

                  <GraficoDistribucion
                    datos={motivosGrafico}
                    tipo="motivos de salida"
                  />
                </article>

              </section>
            </>
          )}

          {/* VENTAS */}

          {pestana === 'ventas' && (
            <>
              <section className="stats-kpis">
                <Indicador
                  titulo="Unidades vendidas"
                  valor={formatoNumero(resumen?.unidadesVendidas)}
                  descripcion="Total del período"
                  icono="cart"
                  variante="stats-kpi--success"
                />

                <Indicador
                  titulo="Registros de venta"
                  valor={formatoNumero(resumen?.operacionesVenta)}
                  descripcion="Movimientos registrados"
                  icono="file"
                />

                <Indicador
                  titulo="Participación en salidas"
                  valor={`${formatoNumero(porcentajeVentas)}%`}
                  descripcion="Unidades vendidas frente a las salidas"
                  icono="chart"
                />

                <Indicador
                  titulo="Productos vendidos"
                  valor={formatoNumero(productos.length)}
                  descripcion="Productos presentes en el ranking"
                  icono="box"
                />
              </section>

              <section className="stats-grid">

                <article className="stats-panel stats-panel--full">
                  <div className="stats-panel__header">
                    <div className="stats-panel__heading">
                      <h3 className="stats-panel__title">
                        Evolución de ventas
                      </h3>

                      <p className="stats-panel__subtitle">
                        Unidades vendidas por período
                      </p>
                    </div>

                    <SelectorPeriodo
                      valor={periodo}
                      cambiar={setPeriodo}
                    />
                  </div>

                  <GraficoVentas serie={serieGrafico} />
                </article>

                <article className="stats-panel stats-panel--full">
                  <div className="stats-panel__header">
                    <div className="stats-panel__heading">
                      <h3 className="stats-panel__title">
                        Ranking de productos vendidos
                      </h3>

                      <p className="stats-panel__subtitle">
                        Comparación de unidades por producto
                      </p>
                    </div>
                  </div>

                  <GraficoProductos productos={productosGrafico} />
                </article>

              </section>
            </>
          )}

          {/* PRODUCTOS */}

          {pestana === 'productos' && (
            <>
              <section className="stats-kpis">
                <Indicador
                  titulo="Stock normal"
                  valor={formatoNumero(inventario?.stockNormal)}
                  descripcion={`${formatoNumero(inventario?.porcentajeNormal)}% del inventario`}
                  icono="box"
                  variante="stats-kpi--success"
                />

                <Indicador
                  titulo="Stock bajo"
                  valor={formatoNumero(inventario?.stockBajo)}
                  descripcion={`${formatoNumero(inventario?.porcentajeBajo)}% del inventario`}
                  icono="box"
                  variante="stats-kpi--warning"
                />

                <Indicador
                  titulo="Productos agotados"
                  valor={formatoNumero(inventario?.agotados)}
                  descripcion={`${formatoNumero(inventario?.porcentajeAgotado)}% del inventario`}
                  icono="box"
                  variante="stats-kpi--danger"
                />

                <Indicador
                  titulo="Productos evaluados"
                  valor={formatoNumero(totalProductos)}
                  descripcion="Productos activos"
                  icono="chart"
                />
              </section>

              <section className="stats-grid">

                <article className="stats-panel stats-panel--wide">
                  <div className="stats-panel__header">
                    <div className="stats-panel__heading">
                      <h3 className="stats-panel__title">
                        Ranking de productos
                      </h3>

                      <p className="stats-panel__subtitle">
                        Ordenados por unidades vendidas
                      </p>
                    </div>
                  </div>

                  <GraficoProductos productos={productosGrafico} />
                </article>

                <article className="stats-panel stats-panel--side">
                  <div className="stats-panel__header">
                    <div className="stats-panel__heading">
                      <h3 className="stats-panel__title">
                        Distribución del stock
                      </h3>

                      <p className="stats-panel__subtitle">
                        Estado actual de los productos
                      </p>
                    </div>
                  </div>

                  <GraficoDistribucion
                    datos={estadoGrafico}
                    tipo="inventario"
                  />
                </article>

                <article className="stats-panel stats-panel--full">
                  <div className="stats-panel__header">
                    <div className="stats-panel__heading">
                      <h3 className="stats-panel__title">
                        Detalle de productos vendidos
                      </h3>

                      <p className="stats-panel__subtitle">
                        Participación de cada producto en las ventas
                      </p>
                    </div>
                  </div>

                  {productos.length === 0 ? (
                    <EstadoVacio
                      mensaje="No existen productos vendidos en este período."
                    />
                  ) : (
                    <div className="stats-table-wrap">
                      <table className="stats-table">
                        <thead>
                          <tr>
                            <th>Código</th>
                            <th>Producto</th>
                            <th className="numeric">Unidades</th>
                            <th className="numeric">Operaciones</th>
                            <th className="numeric">Participación</th>
                          </tr>
                        </thead>

                        <tbody>
                          {productos.map(producto => (
                            <tr key={producto.productoId}>
                              <td>{producto.codigo}</td>
                              <td>{producto.producto}</td>
                              <td className="numeric">
                                {formatoNumero(producto.unidadesVendidas)}
                              </td>
                              <td className="numeric">
                                {formatoNumero(producto.operaciones)}
                              </td>
                              <td className="numeric">
                                {formatoNumero(producto.porcentajeDelTotal)}%
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </article>

              </section>
            </>
          )}

          {/* MOVIMIENTOS DE ALMACÉN */}

          {pestana === 'almacen' && (
            <>
              <section className="stats-kpis">
                <Indicador
                  titulo="Total de entradas"
                  valor={formatoNumero(resumen?.entradas)}
                  descripcion={`${formatoNumero(resumen?.porcentajeEntradas)}% de los movimientos`}
                  icono="plus"
                  variante="stats-kpi--success"
                />

                <Indicador
                  titulo="Total de salidas"
                  valor={formatoNumero(resumen?.salidas)}
                  descripcion={`${formatoNumero(resumen?.porcentajeSalidas)}% de los movimientos`}
                  icono="move"
                  variante="stats-kpi--warning"
                />

                <Indicador
                  titulo="Unidades vendidas"
                  valor={formatoNumero(resumen?.unidadesVendidas)}
                  descripcion="Salidas registradas como venta"
                  icono="cart"
                />

                <Indicador
                  titulo="Motivos de salida"
                  valor={formatoNumero(motivos.length)}
                  descripcion="Tipos encontrados en el período"
                  icono="file"
                />
              </section>

              <section className="stats-grid">

                <article className="stats-panel stats-panel--full">
                  <div className="stats-panel__header">
                    <div className="stats-panel__heading">
                      <h3 className="stats-panel__title">
                        Comparación de movimientos
                      </h3>

                      <p className="stats-panel__subtitle">
                        Entradas y salidas por día, semana o mes
                      </p>
                    </div>

                    <SelectorPeriodo
                      valor={periodo}
                      cambiar={setPeriodo}
                    />
                  </div>

                  <GraficoMovimientos serie={serieGrafico} />
                </article>

                <article className="stats-panel stats-panel--half">
                  <div className="stats-panel__header">
                    <div className="stats-panel__heading">
                      <h3 className="stats-panel__title">
                        Porcentaje de movimientos
                      </h3>

                      <p className="stats-panel__subtitle">
                        Participación de entradas y salidas
                      </p>
                    </div>
                  </div>

                  <GraficoDistribucion
                    datos={[
                      {
                        nombre: 'Entradas',
                        cantidad: resumen?.entradas ?? 0,
                      },
                      {
                        nombre: 'Salidas',
                        cantidad: resumen?.salidas ?? 0,
                      },
                    ]}
                    tipo="movimientos"
                  />
                </article>

                <article className="stats-panel stats-panel--half">
                  <div className="stats-panel__header">
                    <div className="stats-panel__heading">
                      <h3 className="stats-panel__title">
                        Salidas por motivo
                      </h3>

                      <p className="stats-panel__subtitle">
                        Cantidades según el motivo registrado
                      </p>
                    </div>
                  </div>

                  <GraficoDistribucion
                    datos={motivosGrafico}
                    tipo="motivos de salida"
                  />
                </article>

              </section>
            </>
          )}

          <footer className="stats-footer">
            <span>
              Período consultado: {datos.desde} al {datos.hasta}
            </span>

            <span>
              Datos obtenidos del inventario de Moto Boutique
            </span>
          </footer>

        </>
      ) : (
        <EstadoVacio
          mensaje="No se encontraron datos para los filtros seleccionados."
        />
      )}

    </div>
  )
}
