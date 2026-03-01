package com.queue.smartqueue.service;

import com.queue.smartqueue.dto.response.QueueStatusResponse;
import com.queue.smartqueue.dto.response.TokenResponse;
import com.queue.smartqueue.entity.enums.TokenStatus;

import java.util.List;

public interface TokenService {
    TokenResponse createToken(Long userId);
    TokenResponse cancelToken(Long userId, Long tokenId);
    List<TokenResponse> getUserTokens(Long userId);
    TokenResponse getTokenById(Long tokenId);
    List<TokenResponse> getAllTokens();
    TokenResponse serveNextToken();
    TokenResponse completeCurrentToken(Long tokenId);
    List<TokenResponse> getQueueByStatus(TokenStatus status);
    QueueStatusResponse getQueueStatus(Long userId);
}