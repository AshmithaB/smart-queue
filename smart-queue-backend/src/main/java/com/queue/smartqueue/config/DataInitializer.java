package com.queue.smartqueue.config;

import com.queue.smartqueue.entity.User;
import com.queue.smartqueue.entity.enums.Role;
import com.queue.smartqueue.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        // Create default admin if not exists
        if (userRepository.countByRole(Role.ADMIN) == 0) {
            User admin = User.builder()
                    .username("admin")
                    .password(passwordEncoder.encode("Admin@123"))
                    .role(Role.ADMIN)
                    .rationCardNumber("ADMIN001")
                    .build();

            userRepository.save(admin);
            log.info("Default admin user created successfully - Username: admin, Password: Admin@123");
        }
    }
}
