package com.localhub.user.service;

import com.localhub.common.ResourceNotFoundException;
import com.localhub.user.dto.UserResponse;
import com.localhub.user.entity.Role;
import com.localhub.user.entity.User;
import com.localhub.user.repository.RoleRepository;
import com.localhub.user.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Set;

@Service
public class UserService {

    private static final Set<String> SELF_ASSIGNABLE_ROLES = Set.of("CUSTOMER", "OWNER", "PROFESSIONAL");

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;

    public UserService(UserRepository userRepository, RoleRepository roleRepository) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
    }

    @Transactional(readOnly = true)
    public UserResponse getByEmail(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return UserResponse.from(user);
    }

    @Transactional
    public UserResponse addRole(String email, String roleName) {
        String normalized = roleName.trim().toUpperCase();
        if (!SELF_ASSIGNABLE_ROLES.contains(normalized)) {
            throw new IllegalArgumentException("Invalid role: " + roleName);
        }
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        Role role = roleRepository.findByName(normalized)
                .orElseThrow(() -> new ResourceNotFoundException("Role not found: " + normalized));
        user.getRoles().add(role);
        return UserResponse.from(userRepository.save(user));
    }
}

