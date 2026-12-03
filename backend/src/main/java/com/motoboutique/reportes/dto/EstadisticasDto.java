package com.motoboutique.reportes.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

/**
 * Datos agregados que consume el panel de estadísticas.
 * Las cantidades corresponden a unidades de inventario,
 * no a importes monetarios.
 */
public record EstadisticasDto(
        LocalDate desde,
        LocalDate hasta,
        Long almacenId,
        Resumen resumen,
        EstadoInventario inventario,
        List<PuntoSerie> serieDiaria,
        List<PuntoSerie> serieSemanal,
        List<PuntoSerie> serieMensual,
        List<ProductoVendido> productosMasVendidos,
        List<DistribucionSalida> salidasPorMotivo) {

    public record Resumen(
            BigDecimal unidadesVendidas,
            long operacionesVenta,
            BigDecimal entradas,
            BigDecimal salidas,
            BigDecimal porcentajeEntradas,
            BigDecimal porcentajeSalidas) {
    }

    public record PuntoSerie(
            LocalDate periodo,
            BigDecimal entradas,
            BigDecimal salidas,
            BigDecimal unidadesVendidas,
            long operacionesVenta) {
    }

    public record ProductoVendido(
            Long productoId,
            String codigo,
            String producto,
            BigDecimal unidadesVendidas,
            long operaciones,
            BigDecimal porcentajeDelTotal) {
    }

    public record DistribucionSalida(
            String motivo,
            BigDecimal cantidad,
            long operaciones,
            BigDecimal porcentaje) {
    }

    public record EstadoInventario(
            long stockNormal,
            long stockBajo,
            long agotados,
            BigDecimal porcentajeNormal,
            BigDecimal porcentajeBajo,
            BigDecimal porcentajeAgotado) {
    }
}