package com.prajwal.shopsphere.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import com.prajwal.shopsphere.dto.AdminDashboardResponse;
import com.prajwal.shopsphere.service.AdminDashboardService;

@RestController
@RequestMapping("/api/admin/dashboard")
public class AdminDashboardController {

    private final AdminDashboardService dashboardService;

    public AdminDashboardController(
            AdminDashboardService dashboardService) {

        this.dashboardService = dashboardService;
    }

    @GetMapping("/statistics")
    public ResponseEntity<AdminDashboardResponse> getStatistics() {

        return ResponseEntity.ok(
                dashboardService.getDashboardStatistics()
        );
    }
}

