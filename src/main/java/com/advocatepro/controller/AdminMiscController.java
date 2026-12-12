package com.advocatepro.controller;

import com.advocatepro.service.DashboardService;
import com.advocatepro.service.SettingService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/admin")
public class AdminMiscController {
    private final DashboardService dashboard;
    private final SettingService settings;

    public AdminMiscController(DashboardService dashboard, SettingService settings) {
        this.dashboard = dashboard;
        this.settings = settings;
    }

    @GetMapping("/dashboard")
    @PreAuthorize(Roles.STAFF_ANY)
    public Map<String, Object> dashboard() { return dashboard.summary(); }

    @GetMapping("/settings")
    @PreAuthorize(Roles.STAFF_ANY)
    public Map<String, String> settings() { return settings.all(); }

    @PutMapping("/settings")
    @PreAuthorize(Roles.SUPER_ADMIN)
    public Map<String, String> updateSettings(@RequestBody Map<String, String> values) { return settings.update(values); }
}
