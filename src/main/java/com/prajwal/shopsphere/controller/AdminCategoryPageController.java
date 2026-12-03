package com.prajwal.shopsphere.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class AdminCategoryPageController {

    @GetMapping("/admin/categories")
    public String categoriesPage() {
        return "admin/categories";
    }
}
