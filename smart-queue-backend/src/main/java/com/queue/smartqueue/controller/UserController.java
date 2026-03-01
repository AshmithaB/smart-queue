package com.queue.smartqueue.controller;

import com.queue.smartqueue.dto.response.QueueStatusResponse;
import com.queue.smartqueue.dto.response.TokenResponse;
import com.queue.smartqueue.entity.enums.TokenStatus;
import com.queue.smartqueue.security.UserDetailsImpl;
import com.queue.smartqueue.service.TokenService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/user")
@RequiredArgsConstructor
public class UserController {

    private final TokenService tokenService;

    @PostMapping("/tokens")
    public ResponseEntity<TokenResponse> createToken(@AuthenticationPrincipal UserDetailsImpl currentUser) {
        return ResponseEntity.ok(tokenService.createToken(currentUser.getId()));
    }

    @GetMapping("/tokens")
    public ResponseEntity<List<TokenResponse>> getUserTokens(@AuthenticationPrincipal UserDetailsImpl currentUser) {
        return ResponseEntity.ok(tokenService.getUserTokens(currentUser.getId()));
    }

    @GetMapping("/tokens/{tokenId}")
    public ResponseEntity<TokenResponse> getTokenById(@PathVariable Long tokenId) {
        return ResponseEntity.ok(tokenService.getTokenById(tokenId));
    }

    @PutMapping("/tokens/{tokenId}/cancel")
    public ResponseEntity<TokenResponse> cancelToken(
            @AuthenticationPrincipal UserDetailsImpl currentUser,
            @PathVariable Long tokenId) {
        return ResponseEntity.ok(tokenService.cancelToken(currentUser.getId(), tokenId));
    }

    @GetMapping("/queue-status")
    public ResponseEntity<QueueStatusResponse> getQueueStatus(@AuthenticationPrincipal UserDetailsImpl currentUser) {
        return ResponseEntity.ok(tokenService.getQueueStatus(currentUser.getId()));
    }

    // new endpoint to let ordinary users view the live pending queue
    @GetMapping("/tokens/queue")
    public ResponseEntity<List<TokenResponse>> getLiveQueue() {
        return ResponseEntity.ok(tokenService.getQueueByStatus(TokenStatus.PENDING));
    }
}