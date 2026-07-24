package com.em.em_backend.controller;

import com.em.em_backend.dto.DashboardActivityShowDTO;
import com.em.em_backend.model.User;
import com.em.em_backend.service.DashboardService;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final DashboardService dashboardService;

    public DashboardController(
            DashboardService dashboardService
    ) {
        this.dashboardService = dashboardService;
    }
    //for employees and managers
    @GetMapping("/me")
    public List<DashboardActivityShowDTO> showOwnDashboard(
            @AuthenticationPrincipal User currentUser
    ) {
        return dashboardService.showDashboardActivities(
                currentUser
        );
    }


    //for admin
    @GetMapping("/admins")
    public List<DashboardActivityShowDTO> showOrganizationDashboard() {
        return dashboardService
                .showAllDashboardActivitiesAdmin();
    }


}
