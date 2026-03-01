package com.queue.smartqueue.dto.response;

import com.queue.smartqueue.entity.enums.Role;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserResponse {
    private Long id;
    private String username;
    private String rationCardNumber;
    private Role role;
    private LocalDateTime createdAt;
}
