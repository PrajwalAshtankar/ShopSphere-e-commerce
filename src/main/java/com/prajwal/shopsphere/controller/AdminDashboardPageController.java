package com.prajwal.shopsphere.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class AdminDashboardPageController {

    @GetMapping("/admin/dashboard")
    public String dashboard() {

        return "admin/dashboard";
    }
}
