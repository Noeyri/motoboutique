package com.motoboutique.reportes.service;

import com.motoboutique.inventario.repository.AlmacenRepository;
import com.motoboutique.reportes.dto.EstadisticasDto;
import com.motoboutique.reportes.repository.EstadisticasRepository;
import com.motoboutique.shared.exception.NegocioException;
import com.motoboutique.shared.exception.RecursoNoEncontradoException;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.DayOfWeek;
import java.time.Instant;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.ZoneId;
import java.time.temporal.ChronoUnit;
import java.time.temporal.TemporalAdjusters;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class EstadisticasService {

    private static final ZoneId ZONA =
            ZoneId.of("America/Lima");

    private static final BigDecimal CERO =
            BigDecimal.ZERO;

    private static final int LIMITE_PRODUCTOS = 10;

    private final EstadisticasRepository estadisticasRepository;
    private final AlmacenRepository almacenRepository;

    @Transactional(readOnly = true)
    public EstadisticasDto obtener(
            LocalDate desdeSolicitado,
            LocalDate hastaSolicitado,
            Long almacenId) {

        LocalDate hasta = hastaSolicitado == null
                ? LocalDate.now(ZONA)
                : hastaSolicitado;

        LocalDate desde = desdeSolicitado == null
                ? hasta.minusDays(29)
                : desdeSolicitado;

        validarRango(desde, hasta);
        validarAlmacen(almacenId);

        Instant inicio = desde
                .atStartOfDay(ZONA)
                .toInstant();

        Instant finExclusivo = hasta
                .plusDays(1)
                .atStartOfDay(ZONA)
                .toInstant();

        Map<LocalDate, SerieMutable> porDia = new TreeMap<>();

        for (LocalDate dia = desde;
             !dia.isAfter(hasta);
             dia = dia.plusDays(1)) {

            porDia.put(dia, new SerieMutable());
        }

        // Agrupar entradas y salidas.
        estadisticasRepository
                .movimientosPorDia(inicio, finExclusivo, almacenId)
                .forEach(fila -> {

                    SerieMutable serie = porDia.get(fila.getDia());

                    if (serie == null) {
                        return;
                    }

                    if (esEntrada(fila.getTipo())) {
                        serie.entradas =
                                serie.entradas.add(fila.getCantidad());

                    } else if (esSalida(fila.getTipo())) {
                        serie.salidas =
                                serie.salidas.add(fila.getCantidad());
                    }
                });

        // Obtener las ventas de mostrador.
        estadisticasRepository
                .ventasPorDia(inicio, finExclusivo, almacenId)
                .forEach(fila -> {

                    SerieMutable serie = porDia.get(fila.getDia());

                    if (serie != null) {
                        serie.unidadesVendidas =
                                serie.unidadesVendidas.add(fila.getUnidades());

                        serie.operacionesVenta +=
                                valorLong(fila.getOperaciones());
                    }
                });

        // Generar las tres series temporales.
        List<EstadisticasDto.PuntoSerie> diaria =
                convertirSerie(porDia);

        List<EstadisticasDto.PuntoSerie> semanal =
                agruparPorSemana(diaria);

        List<EstadisticasDto.PuntoSerie> mensual =
                agruparPorMes(diaria);

        // Calcular totales generales.
        BigDecimal entradas =
                sumar(diaria, EstadisticasDto.PuntoSerie::entradas);

        BigDecimal salidas =
                sumar(diaria, EstadisticasDto.PuntoSerie::salidas);

        BigDecimal unidadesVendidas =
                sumar(diaria, EstadisticasDto.PuntoSerie::unidadesVendidas);

        long operacionesVenta = diaria.stream()
                .mapToLong(
                        EstadisticasDto.PuntoSerie::operacionesVenta
                )
                .sum();

        BigDecimal totalMovimientos =
                entradas.add(salidas);

        EstadisticasDto.Resumen resumen =
                new EstadisticasDto.Resumen(
                        unidadesVendidas,
                        operacionesVenta,
                        entradas,
                        salidas,
                        porcentaje(entradas, totalMovimientos),
                        porcentaje(salidas, totalMovimientos)
                );

        // Obtener los diez productos más vendidos.
        List<EstadisticasDto.ProductoVendido> productos =
                estadisticasRepository.productosMasVendidos(
                                inicio,
                                finExclusivo,
                                almacenId,
                                LIMITE_PRODUCTOS
                        )
                        .stream()
                        .map(fila ->
                                new EstadisticasDto.ProductoVendido(
                                        fila.getProductoId(),
                                        fila.getCodigo(),
                                        fila.getProducto(),
                                        fila.getUnidadesVendidas(),
                                        valorLong(fila.getOperaciones()),
                                        porcentaje(
                                                fila.getUnidadesVendidas(),
                                                unidadesVendidas
                                        )
                                )
                        )
                        .toList();

        // Obtener distribución de las salidas.
        List<EstadisticasRepository.MotivoSalida> motivos =
                estadisticasRepository.salidasPorMotivo(
                        inicio,
                        finExclusivo,
                        almacenId
                );

        BigDecimal totalSalidasPorMotivo = motivos.stream()
                .map(EstadisticasRepository.MotivoSalida::getCantidad)
                .reduce(CERO, BigDecimal::add);

        List<EstadisticasDto.DistribucionSalida> distribucionSalidas =
                motivos.stream()
                        .map(fila ->
                                new EstadisticasDto.DistribucionSalida(
                                        fila.getMotivo(),
                                        fila.getCantidad(),
                                        valorLong(fila.getOperaciones()),
                                        porcentaje(
                                                fila.getCantidad(),
                                                totalSalidasPorMotivo
                                        )
                                )
                        )
                        .toList();

        // Estado actual del inventario.
        EstadisticasDto.EstadoInventario inventario =
                construirEstadoInventario(
                        estadisticasRepository.estadoInventario(almacenId)
                );

        return new EstadisticasDto(
                desde,
                hasta,
                almacenId,
                resumen,
                inventario,
                diaria,
                semanal,
                mensual,
                productos,
                distribucionSalidas
        );
    }

    private void validarRango(
            LocalDate desde,
            LocalDate hasta) {

        if (desde.isAfter(hasta)) {
            throw new NegocioException(
                    "La fecha inicial no puede ser posterior a la fecha final."
            );
        }

        long dias = ChronoUnit.DAYS.between(desde, hasta) + 1;

        if (dias > 366) {
            throw new NegocioException(
                    "El rango de estadísticas no puede superar los 366 días."
            );
        }
    }

    private void validarAlmacen(Long almacenId) {

        if (almacenId != null
                && almacenRepository
                .findByIdAndEliminadoFalse(almacenId)
                .isEmpty()) {

            throw RecursoNoEncontradoException.de(
                    "Almacén",
                    almacenId
            );
        }
    }

    private boolean esEntrada(String tipo) {

        return switch (tipo) {
            case "ENTRADA",
                 "TRANSFERENCIA_ENTRADA",
                 "AJUSTE_POSITIVO",
                 "RECEPCION" -> true;

            default -> false;
        };
    }

    private boolean esSalida(String tipo) {

        return switch (tipo) {
            case "SALIDA",
                 "TRANSFERENCIA_SALIDA",
                 "AJUSTE_NEGATIVO" -> true;

            default -> false;
        };
    }

    private List<EstadisticasDto.PuntoSerie> convertirSerie(
            Map<LocalDate, SerieMutable> origen) {

        List<EstadisticasDto.PuntoSerie> resultado =
                new ArrayList<>(origen.size());

        origen.forEach((fecha, serie) ->
                resultado.add(serie.toDto(fecha))
        );

        return List.copyOf(resultado);
    }

    private List<EstadisticasDto.PuntoSerie> agruparPorSemana(
            List<EstadisticasDto.PuntoSerie> diaria) {

        Map<LocalDate, SerieMutable> agrupada =
                new TreeMap<>();

        for (EstadisticasDto.PuntoSerie dia : diaria) {

            LocalDate lunes = dia.periodo().with(
                    TemporalAdjusters.previousOrSame(
                            DayOfWeek.MONDAY
                    )
            );

            agrupada.computeIfAbsent(
                    lunes,
                    clave -> new SerieMutable()
            ).acumular(dia);
        }

        return convertirSerie(agrupada);
    }

    private List<EstadisticasDto.PuntoSerie> agruparPorMes(
            List<EstadisticasDto.PuntoSerie> diaria) {

        Map<LocalDate, SerieMutable> agrupada =
                new TreeMap<>();

        for (EstadisticasDto.PuntoSerie dia : diaria) {

            LocalDate primerDia =
                    YearMonth.from(dia.periodo()).atDay(1);

            agrupada.computeIfAbsent(
                    primerDia,
                    clave -> new SerieMutable()
            ).acumular(dia);
        }

        return convertirSerie(agrupada);
    }

    private EstadisticasDto.EstadoInventario construirEstadoInventario(
            EstadisticasRepository.EstadoInventario fila) {

        long normal = fila == null
                ? 0
                : valorLong(fila.getStockNormal());

        long bajo = fila == null
                ? 0
                : valorLong(fila.getStockBajo());

        long agotados = fila == null
                ? 0
                : valorLong(fila.getAgotados());

        BigDecimal total = BigDecimal.valueOf(
                normal + bajo + agotados
        );

        return new EstadisticasDto.EstadoInventario(
                normal,
                bajo,
                agotados,
                porcentaje(BigDecimal.valueOf(normal), total),
                porcentaje(BigDecimal.valueOf(bajo), total),
                porcentaje(BigDecimal.valueOf(agotados), total)
        );
    }

    private BigDecimal porcentaje(
            BigDecimal parte,
            BigDecimal total) {

        if (parte == null
                || total == null
                || total.signum() == 0) {

            return BigDecimal.ZERO.setScale(
                    2,
                    RoundingMode.HALF_UP
            );
        }

        return parte.multiply(BigDecimal.valueOf(100))
                .divide(total, 2, RoundingMode.HALF_UP);
    }

    private BigDecimal sumar(
            List<EstadisticasDto.PuntoSerie> serie,
            java.util.function.Function<
                    EstadisticasDto.PuntoSerie,
                    BigDecimal
            > extractor) {

        return serie.stream()
                .map(extractor)
                .reduce(CERO, BigDecimal::add);
    }

    private long valorLong(Long valor) {
        return valor == null ? 0 : valor;
    }

    private static final class SerieMutable {

        private BigDecimal entradas = CERO;
        private BigDecimal salidas = CERO;
        private BigDecimal unidadesVendidas = CERO;
        private long operacionesVenta;

        private void acumular(
                EstadisticasDto.PuntoSerie serie) {

            entradas = entradas.add(serie.entradas());
            salidas = salidas.add(serie.salidas());

            unidadesVendidas =
                    unidadesVendidas.add(serie.unidadesVendidas());

            operacionesVenta += serie.operacionesVenta();
        }

        private EstadisticasDto.PuntoSerie toDto(
                LocalDate periodo) {

            return new EstadisticasDto.PuntoSerie(
                    periodo,
                    entradas,
                    salidas,
                    unidadesVendidas,
                    operacionesVenta
            );
        }
    }
}