package com.motoboutique.reportes.web;

import com.motoboutique.reportes.dto.EstadisticasDto;
import com.motoboutique.reportes.service.EstadisticasService;

import java.time.LocalDate;

import lombok.RequiredArgsConstructor;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/estadisticas")
@RequiredArgsConstructor
public class EstadisticasController {

    private final EstadisticasService service;

    @GetMapping
    @PreAuthorize("hasAuthority('REPORTE_VER') or hasRole('ADMIN')")
    public EstadisticasDto obtener(

            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate desde,

            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate hasta,

            @RequestParam(required = false)
            Long almacenId) {

        return service.obtener(
                desde,
                hasta,
                almacenId
        );
    }
}