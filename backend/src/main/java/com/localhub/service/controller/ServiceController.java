package com.localhub.service.controller;

import com.localhub.common.ApiResponse;
import com.localhub.service.entity.ServiceCategory;
import com.localhub.service.entity.ServiceItem;
import com.localhub.service.repository.ServiceCategoryRepository;
import com.localhub.service.repository.ServiceItemRepository;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/services")
public class ServiceController {

    private final ServiceCategoryRepository categoryRepository;
    private final ServiceItemRepository serviceItemRepository;

    public ServiceController(
            ServiceCategoryRepository categoryRepository,
            ServiceItemRepository serviceItemRepository
    ) {
        this.categoryRepository = categoryRepository;
        this.serviceItemRepository = serviceItemRepository;
    }

    @GetMapping("/categories")
    public ApiResponse<List<ServiceCategory>> getCategories() {
        return ApiResponse.ok("Service categories fetched", categoryRepository.findAllByOrderByNameAsc());
    }

    @GetMapping
    public ApiResponse<List<ServiceItem>> getServices(@RequestParam(required = false) Long categoryId) {
        List<ServiceItem> items = (categoryId != null)
                ? serviceItemRepository.findByCategoryIdOrderByNameAsc(categoryId)
                : serviceItemRepository.findAllByOrderByNameAsc();
        return ApiResponse.ok("Services fetched", items);
    }
}

