package com.prajwal.shopsphere.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class AdminOrderPageController {

    @GetMapping("/admin/orders")
    public String ordersPage() {
        return "admin/orders";
    }
}