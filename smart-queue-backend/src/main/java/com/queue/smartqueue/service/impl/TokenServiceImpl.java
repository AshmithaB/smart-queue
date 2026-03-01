package com.queue.smartqueue.service.impl;

import com.queue.smartqueue.dto.response.QueueStatusResponse;
import com.queue.smartqueue.dto.response.TokenResponse;
import com.queue.smartqueue.entity.Token;
import com.queue.smartqueue.entity.User;
import com.queue.smartqueue.entity.enums.TokenStatus;
import com.queue.smartqueue.exception.InvalidTokenStateException;
import com.queue.smartqueue.exception.ResourceNotFoundException;
import com.queue.smartqueue.exception.UnauthorizedException;
import com.queue.smartqueue.repository.TokenRepository;
import com.queue.smartqueue.repository.UserRepository;
import com.queue.smartqueue.service.TokenService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.ConcurrentModificationException;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class TokenServiceImpl implements TokenService {

    private final TokenRepository tokenRepository;
    private final UserRepository userRepository;

    private static final String TOKEN_NOT_FOUND = "Token not found with id: ";
    private static final String USER_NOT_FOUND = "User not found with id: ";

    @Override
    @Transactional
    public TokenResponse createToken(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException(USER_NOT_FOUND + userId));

        // check if user is blacklisted due to no-shows
        if (user.getIsBlacklisted()) {
            throw new UnauthorizedException(
                    "Your account has been suspended due to " + user.getNoShowCount() + " no-shows. " +
                    "Please contact support to restore access.");
        }

        // try to allocate a unique token number; retry on duplicate key
        Token savedToken = null;
        int attempts = 0;
        while (savedToken == null) {
            attempts++;
            if (attempts > 5) {
                // safety break to avoid infinite loop
                throw new ConcurrentModificationException("Failed to generate unique token number after retries");
            }
            Long nextTokenNumber = tokenRepository.getMaxTokenNumber() + 1;
            Token token = Token.builder()
                    .tokenNumber(nextTokenNumber)
                    .status(TokenStatus.PENDING)
                    .user(user)
                    .build();
            try {
                savedToken = tokenRepository.save(token);
                log.info("Token created: {} for user: {}", savedToken.getTokenNumber(), user.getUsername());
            } catch (org.springframework.dao.DataIntegrityViolationException ex) {
                // token_number collision occurred, loop and try again
                log.warn("Token number conflict on {} (attempt {}), retrying", nextTokenNumber, attempts);
                // continue loop to recalc
            }
        }

        return mapToResponse(savedToken);
    }

    @Override
    @Transactional
    public TokenResponse cancelToken(Long userId, Long tokenId) {
        Token token = tokenRepository.findById(tokenId)
                .orElseThrow(() -> new ResourceNotFoundException(TOKEN_NOT_FOUND + tokenId));

        // Verify token belongs to user
        if (!token.getUser().getId().equals(userId)) {
            throw new InvalidTokenStateException("Token does not belong to this user");
        }

        // Check if token can be cancelled (only PENDING can be cancelled)
        if (token.getStatus() != TokenStatus.PENDING) {
            throw new InvalidTokenStateException(
                    String.format("Cannot cancel token in %s status. Only PENDING tokens can be cancelled",
                            token.getStatus()));
        }

        token.setStatus(TokenStatus.CANCELLED);
        Token updatedToken = tokenRepository.save(token);
        log.info("Token {} cancelled by user {}", tokenId, userId);

        return mapToResponse(updatedToken);
    }

    @Override
    @Transactional(readOnly = true)
    public List<TokenResponse> getUserTokens(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException(USER_NOT_FOUND + userId));

        // return latest tokens first
        return tokenRepository.findByUserOrderByTokenNumberDesc(user).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public TokenResponse getTokenById(Long tokenId) {
        Token token = tokenRepository.findById(tokenId)
                .orElseThrow(() -> new ResourceNotFoundException(TOKEN_NOT_FOUND + tokenId));
        return mapToResponse(token);
    }

    @Override
    @Transactional(readOnly = true)
    public List<TokenResponse> getAllTokens() {
        // sorted so newest tokens appear first in admin dashboard
        return tokenRepository.findAllByOrderByTokenNumberDesc().stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public TokenResponse serveNextToken() {
        // Use pessimistic locking to prevent concurrent serving
        List<Token> pendingTokens = tokenRepository.findOldestByStatusWithLock(TokenStatus.PENDING);

        if (pendingTokens.isEmpty()) {
            throw new ResourceNotFoundException("No pending tokens available");
        }

        Token tokenToServe = pendingTokens.get(0);

        // Double-check status and update atomically
        int updated = tokenRepository.updateTokenStatus(
                tokenToServe.getId(),
                TokenStatus.PENDING,
                TokenStatus.SERVING
        );

        if (updated == 0) {
            throw new ConcurrentModificationException("Token was modified by another transaction");
        }

        tokenToServe.setStatus(TokenStatus.SERVING);
        tokenToServe.setServingStartedAt(LocalDateTime.now());
        log.info("Token {} is now being served", tokenToServe.getTokenNumber());

        return mapToResponse(tokenToServe);
    }

    @Override
    @Transactional
    public TokenResponse completeCurrentToken(Long tokenId) {
        Token token = tokenRepository.findById(tokenId)
                .orElseThrow(() -> new ResourceNotFoundException(TOKEN_NOT_FOUND + tokenId));

        if (token.getStatus() != TokenStatus.SERVING) {
            throw new InvalidTokenStateException(
                    String.format("Cannot complete token in %s status. Only SERVING tokens can be completed",
                            token.getStatus()));
        }

        int updated = tokenRepository.updateTokenStatus(
                tokenId,
                TokenStatus.SERVING,
                TokenStatus.COMPLETED
        );

        if (updated == 0) {
            throw new ConcurrentModificationException("Token was modified by another transaction");
        }

        token.setStatus(TokenStatus.COMPLETED);
        token.setCompletedAt(LocalDateTime.now());
        log.info("Token {} completed", token.getTokenNumber());

        return mapToResponse(token);
    }

    @Override
    @Transactional(readOnly = true)
    public List<TokenResponse> getQueueByStatus(TokenStatus status) {
        // queue is shown newest-first, though pending tokens are typically oldest when serving
        return tokenRepository.findByStatusOrderByTokenNumberDesc(status).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public QueueStatusResponse getQueueStatus(Long userId) {
        Optional<Token> latestTokenOpt = tokenRepository.findFirstByUserIdOrderByCreatedAtDesc(userId);

        if (latestTokenOpt.isEmpty()) {
            return QueueStatusResponse.builder()
                    .message("No active token")
                    .build();
        }

        Token activeToken = latestTokenOpt.get();

        // If the latest token is completed or cancelled, it means the user has no active token in queue.
        // The prompt says "If user has: SERVING token -> position = 0, COMPLETED token -> position = 0, CANCELLED token -> position = 0"
        QueueStatusResponse response = QueueStatusResponse.builder()
                .tokenNumber(activeToken.getTokenNumber())
                .status(activeToken.getStatus().name())
                .build();

        if (activeToken.getStatus() == TokenStatus.PENDING) {
            Integer tokensAhead = tokenRepository.countTokensBefore(TokenStatus.PENDING, activeToken.getTokenNumber());
            int position = (tokensAhead != null ? tokensAhead : 0) + 1; // position is 1-indexed (tokensAhead + 1)
            Long avgServiceTime = tokenRepository.getAverageServiceTimeInMinutes();
            
            response.setPosition(position);
            response.setEstimatedWaitingMinutes((position - 1) * avgServiceTime);
        } else {
            response.setPosition(0);
            response.setEstimatedWaitingMinutes(0L);
        }

        return response;
    }

    private TokenResponse mapToResponse(Token token) {
        TokenResponse response = TokenResponse.builder()
                .id(token.getId())
                .tokenNumber(token.getTokenNumber())
                .status(token.getStatus())
                .userId(token.getUser().getId())
                .username(token.getUser().getUsername())
                .createdAt(token.getCreatedAt())
                .updatedAt(token.getUpdatedAt())
                .build();

        // add position/estimate for pending tokens;
        if (token.getStatus() == TokenStatus.PENDING) {
            Integer ahead = tokenRepository.countTokensBefore(TokenStatus.PENDING, token.getTokenNumber());
            int pos = (ahead != null ? ahead : 0) + 1;
            Long avg = tokenRepository.getAverageServiceTimeInMinutes();
            response.setPosition(pos);
            response.setEstimatedWaitingMinutes((pos - 1) * avg);
        }
        return response;
    }

    /**
     * Automatic job: every 60 seconds, find and cancel pending tokens
     * that were created more than 30 minutes ago.
     * Prevents queue deadlock when users don't show up.
     */
    @Scheduled(fixedDelay = 60000) // 60 seconds
    @Transactional
    public void expireStaleTokens() {
        // threshold: tokens older than 30 minutes
        LocalDateTime expireThreshold = LocalDateTime.now().minusMinutes(30);
        
        List<Token> staleTokens = tokenRepository
                .findByStatusAndCreatedAtBefore(TokenStatus.PENDING, expireThreshold);
        
        for (Token token : staleTokens) {
            token.setStatus(TokenStatus.CANCELLED);
            tokenRepository.save(token);
            // record a no-show for this user
            recordNoShow(token.getUser().getId());
            log.info("Token {} auto-cancelled after 30 minutes of inactivity", token.getTokenNumber());
        }
    }

    /**
     * When a user's token expires or they skip, increment no-show counter.
     * After 3 no-shows, blacklist the user.
     */
    private void recordNoShow(Long userId) {
        User user = userRepository.findById(userId).orElseThrow();
        user.setNoShowCount(user.getNoShowCount() + 1);
        
        if (user.getNoShowCount() >= 3) {
            user.setIsBlacklisted(true);
            log.warn("User {} blacklisted after {} no-shows", userId, user.getNoShowCount());
        }
        
        userRepository.save(user);
    }
}