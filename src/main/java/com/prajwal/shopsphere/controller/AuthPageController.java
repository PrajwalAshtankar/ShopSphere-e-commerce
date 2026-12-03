
package com.prajwal.shopsphere.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class AuthPageController {

    @GetMapping("/login")
    public String loginPage() {
        return "customer/login";
    }

    @GetMapping("/register")
    public String registerPage() {
        return "customer/register";
    }
}
