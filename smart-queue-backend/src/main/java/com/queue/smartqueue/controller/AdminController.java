package com.queue.smartqueue.controller;

import com.queue.smartqueue.dto.response.TokenResponse;
import com.queue.smartqueue.entity.enums.TokenStatus;
import com.queue.smartqueue.service.TokenService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/admin")
@RequiredArgsConstructor
public class AdminController {

    private final TokenService tokenService;

    @GetMapping("/tokens")
    public ResponseEntity<List<TokenResponse>> getAllTokens() {
        return ResponseEntity.ok(tokenService.getAllTokens());
    }

    @GetMapping("/tokens/queue")
    public ResponseEntity<List<TokenResponse>> getActiveQueue() {
        return ResponseEntity.ok(tokenService.getQueueByStatus(TokenStatus.PENDING));
    }

    @PostMapping("/tokens/serve-next")
    public ResponseEntity<TokenResponse> serveNextToken() {
        return ResponseEntity.ok(tokenService.serveNextToken());
    }

    @PutMapping("/tokens/{tokenId}/complete")
    public ResponseEntity<TokenResponse> completeToken(@PathVariable Long tokenId) {
        return ResponseEntity.ok(tokenService.completeCurrentToken(tokenId));
    }

    @GetMapping("/tokens/status/{status}")
    public ResponseEntity<List<TokenResponse>> getTokensByStatus(@PathVariable TokenStatus status) {
        return ResponseEntity.ok(tokenService.getQueueByStatus(status));
    }
}