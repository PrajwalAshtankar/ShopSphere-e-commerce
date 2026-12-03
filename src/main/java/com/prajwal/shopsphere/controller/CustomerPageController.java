package com.prajwal.shopsphere.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@Controller
public class CustomerPageController {

    @GetMapping("/")
    public String homePage() {
        return "customer/home";
    }

    @GetMapping("/shop")
    public String shopPage() {
        return "customer/shop";
    }

    @GetMapping("/product/{id}")
    public String productDetailsPage(@PathVariable Long id) {
        return "customer/product-details";
    }
    @GetMapping("/cart")
    public String cartPage() {
        return "customer/cart";
    }
    @GetMapping("/my-orders")
    public String myOrdersPage() {
        return "customer/order-history";
    }
    @GetMapping("/my-orders/{orderId}")
    public String orderDetailsPage() {
        return "customer/order-details";
    }
    @GetMapping("/profile")
    public String profilePage() {
        return "customer/profile";
    }
    @GetMapping("/checkout")
    public String checkoutPage() {
        return "customer/checkout";
    }
}
