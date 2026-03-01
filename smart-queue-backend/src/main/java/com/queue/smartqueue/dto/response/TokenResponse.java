package com.queue.smartqueue.dto.response;

import com.queue.smartqueue.entity.enums.TokenStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TokenResponse {
    private Long id;
    private Long tokenNumber;
    private TokenStatus status;
    private Long userId;
    private String username;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    // helper values computed at runtime
    private Integer position;
    private Long estimatedWaitingMinutes;
}