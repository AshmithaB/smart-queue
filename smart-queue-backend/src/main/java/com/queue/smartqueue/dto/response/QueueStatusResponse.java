package com.queue.smartqueue.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class QueueStatusResponse {
    private Long tokenNumber;
    private String status;
    private Integer position;
    private Long estimatedWaitingMinutes;
    private String message;
}
