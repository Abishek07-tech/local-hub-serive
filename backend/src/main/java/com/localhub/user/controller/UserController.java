package com.localhub.user.controller;

import com.localhub.common.ApiResponse;
import com.localhub.user.dto.UserResponse;
import com.localhub.user.service.UserService;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/me")
    public ApiResponse<UserResponse> getCurrentUser(Authentication authentication) {
        return ApiResponse.ok("User profile fetched", userService.getByEmail(authentication.getName()));
    }

    @PostMapping("/me/roles")
    public ApiResponse<UserResponse> addRole(
            Authentication authentication,
            @RequestBody Map<String, String> body
    ) {
        String role = body.getOrDefault("role", "");
        return ApiResponse.ok("Role added", userService.addRole(authentication.getName(), role));
    }
}

