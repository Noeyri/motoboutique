package com.motoboutique.reportes.repository;

import com.motoboutique.inventario.domain.MovimientoInventario;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

/**
 * Consultas de lectura agregadas para el panel estadístico.
 */
public interface EstadisticasRepository
        extends JpaRepository<MovimientoInventario, Long> {

    interface MovimientoDiario {
        LocalDate getDia();
        String getTipo();
        BigDecimal getCantidad();
    }

    interface VentaDiaria {
        LocalDate getDia();
        Long getOperaciones();
        BigDecimal getUnidades();
    }

    interface ProductoVendido {
        Long getProductoId();
        String getCodigo();
        String getProducto();
        BigDecimal getUnidadesVendidas();
        Long getOperaciones();
    }

    interface MotivoSalida {
        String getMotivo();
        BigDecimal getCantidad();
        Long getOperaciones();
    }

    interface EstadoInventario {
        Long getStockNormal();
        Long getStockBajo();
        Long getAgotados();
    }

    @Query(value = """
            select cast(m.fecha at time zone 'America/Lima' as date) as dia,
                   m.tipo as tipo,
                   sum(m.cantidad) as cantidad
            from movimientos_inventario m
            where m.eliminado = false
              and m.fecha >= :desde and m.fecha < :hasta
              and (:almacenId is null or m.almacen_id = :almacenId)
            group by cast(m.fecha at time zone 'America/Lima' as date), m.tipo
            order by dia, tipo
            """, nativeQuery = true)
    List<MovimientoDiario> movimientosPorDia(
            @Param("desde") Instant desde,
            @Param("hasta") Instant hasta,
            @Param("almacenId") Long almacenId);

    @Query(value = """
            select cast(m.fecha at time zone 'America/Lima' as date) as dia,
                   count(*) as operaciones,
                   coalesce(sum(m.cantidad), 0) as unidades
            from movimientos_inventario m
            where m.eliminado = false
              and m.tipo = 'SALIDA'
              and m.motivo like 'VENTA_MOSTRADOR%'
              and m.fecha >= :desde and m.fecha < :hasta
              and (:almacenId is null or m.almacen_id = :almacenId)
            group by cast(m.fecha at time zone 'America/Lima' as date)
            order by dia
            """, nativeQuery = true)
    List<VentaDiaria> ventasPorDia(
            @Param("desde") Instant desde,
            @Param("hasta") Instant hasta,
            @Param("almacenId") Long almacenId);

    @Query(value = """
            select p.id as "productoId",
                   p.codigo as codigo,
                   p.nombre as producto,
                   coalesce(sum(m.cantidad), 0) as "unidadesVendidas",
                   count(*) as operaciones
            from movimientos_inventario m
            join productos p on p.id = m.producto_id
            where m.eliminado = false
              and p.eliminado = false
              and m.tipo = 'SALIDA'
              and m.motivo like 'VENTA_MOSTRADOR%'
              and m.fecha >= :desde and m.fecha < :hasta
              and (:almacenId is null or m.almacen_id = :almacenId)
            group by p.id, p.codigo, p.nombre
            order by sum(m.cantidad) desc, count(*) desc, p.nombre asc
            limit :limite
            """, nativeQuery = true)
    List<ProductoVendido> productosMasVendidos(
            @Param("desde") Instant desde,
            @Param("hasta") Instant hasta,
            @Param("almacenId") Long almacenId,
            @Param("limite") int limite);

    @Query(value = """
            select case
                       when m.motivo is null or btrim(m.motivo) = ''
                           then 'SIN_MOTIVO'
                       else split_part(m.motivo, ':', 1)
                   end as motivo,
                   coalesce(sum(m.cantidad), 0) as cantidad,
                   count(*) as operaciones
            from movimientos_inventario m
            where m.eliminado = false
              and m.tipo = 'SALIDA'
              and m.fecha >= :desde and m.fecha < :hasta
              and (:almacenId is null or m.almacen_id = :almacenId)
            group by case
                         when m.motivo is null or btrim(m.motivo) = ''
                             then 'SIN_MOTIVO'
                         else split_part(m.motivo, ':', 1)
                     end
            order by sum(m.cantidad) desc, motivo asc
            """, nativeQuery = true)
    List<MotivoSalida> salidasPorMotivo(
            @Param("desde") Instant desde,
            @Param("hasta") Instant hasta,
            @Param("almacenId") Long almacenId);

    @Query(value = """
            select count(*) filter (
                       where coalesce(resumen.cantidad, 0) > p.stock_minimo
                   ) as "stockNormal",

                   count(*) filter (
                       where coalesce(resumen.cantidad, 0) > 0
                         and coalesce(resumen.cantidad, 0) <= p.stock_minimo
                   ) as "stockBajo",

                   count(*) filter (
                       where coalesce(resumen.cantidad, 0) <= 0
                   ) as agotados

            from productos p

            left join (
                select s.producto_id,
                       sum(s.cantidad) as cantidad
                from stock s
                where s.eliminado = false
                  and (:almacenId is null or s.almacen_id = :almacenId)
                group by s.producto_id
            ) resumen on resumen.producto_id = p.id

            where p.eliminado = false
              and p.activo = true
            """, nativeQuery = true)
    EstadoInventario estadoInventario(
            @Param("almacenId") Long almacenId);
}