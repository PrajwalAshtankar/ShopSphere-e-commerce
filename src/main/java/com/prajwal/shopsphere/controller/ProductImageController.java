
package com.prajwal.shopsphere.controller;

import java.util.Map;

import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.prajwal.shopsphere.service.ProductImageStorageService;

@RestController
@RequestMapping("/api/products")
public class ProductImageController {

    private final ProductImageStorageService imageStorageService;

    public ProductImageController(
            ProductImageStorageService imageStorageService) {
        this.imageStorageService = imageStorageService;
    }

    @PostMapping(
            value = "/upload-image",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public ResponseEntity<Map<String, String>> uploadImage(
            @RequestPart("file") MultipartFile file) {

        return ResponseEntity.ok(
                imageStorageService.uploadImage(file)
        );
    }
}
