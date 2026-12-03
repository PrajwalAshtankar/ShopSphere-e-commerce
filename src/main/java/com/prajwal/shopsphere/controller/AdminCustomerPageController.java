
package com.prajwal.shopsphere.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class AdminCustomerPageController {

    @GetMapping("/admin/customers")
    public String customersPage() {

        return "admin/customers";
    }
}
