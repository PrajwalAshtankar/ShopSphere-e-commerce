package com.prajwal.shopsphere.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class AdminProductPageController {

    @GetMapping("/admin/products")
    public String productsPage() {

        return "admin/products";
    }
}
