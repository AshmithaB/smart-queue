package com.queue.smartqueue.service;

import com.queue.smartqueue.dto.request.LoginRequest;
import com.queue.smartqueue.dto.request.RegisterRequest;
import com.queue.smartqueue.dto.response.JwtResponse;

public interface AuthService {
    JwtResponse register(RegisterRequest request);
    JwtResponse login(LoginRequest request);
}