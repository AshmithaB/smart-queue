package com.queue.smartqueue.service.impl;

import com.queue.smartqueue.dto.request.LoginRequest;
import com.queue.smartqueue.dto.request.RegisterRequest;
import com.queue.smartqueue.dto.response.JwtResponse;
import com.queue.smartqueue.entity.User;
import com.queue.smartqueue.entity.enums.Role;
import com.queue.smartqueue.exception.DuplicateResourceException;
import com.queue.smartqueue.repository.UserRepository;
import com.queue.smartqueue.security.JwtUtils;
import com.queue.smartqueue.security.UserDetailsImpl;
import com.queue.smartqueue.service.AuthService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtUtils jwtUtils;

    @Override
    @Transactional
    public JwtResponse register(RegisterRequest request) {
        // Normalize/validate input
        String username = request.getUsername().trim();
        String ration = request.getRationCardNumber().trim().toUpperCase();

        // Check for existing username
        if (userRepository.existsByUsername(username)) {
            throw new DuplicateResourceException("Username already exists");
        }

        // Check for existing ration card number
        if (userRepository.existsByRationCardNumber(ration)) {
            throw new DuplicateResourceException("Ration card number already exists");
        }

        // Create new user (always USER role)
        User user = User.builder()
                .username(username)
                .password(passwordEncoder.encode(request.getPassword()))
                .rationCardNumber(ration)
                .role(Role.USER)
                .build();

        user = userRepository.save(user);

        // Authenticate and generate token
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getUsername(), request.getPassword()));

        SecurityContextHolder.getContext().setAuthentication(authentication);
        String jwt = jwtUtils.generateJwtToken(authentication);

        UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();

        return JwtResponse.builder()
                .token(jwt)
                .id(userDetails.getId())
                .username(userDetails.getUsername())
                .rationCardNumber(userDetails.getRationCardNumber())
                .role(user.getRole())
                .build();
    }

    @Override
    public JwtResponse login(LoginRequest request) {
        String username = request.getUsername().trim();
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(username, request.getPassword()));

        SecurityContextHolder.getContext().setAuthentication(authentication);
        String jwt = jwtUtils.generateJwtToken(authentication);

        UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();
        User user = userRepository.findByUsername(userDetails.getUsername())
                .orElseThrow(() -> new RuntimeException("User not found"));

        return JwtResponse.builder()
                .token(jwt)
                .id(userDetails.getId())
                .username(userDetails.getUsername())
                .rationCardNumber(userDetails.getRationCardNumber())
                .role(user.getRole())
                .build();
    }
}
