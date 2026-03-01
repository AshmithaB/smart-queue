package com.queue.smartqueue.repository;

import com.queue.smartqueue.entity.User;
import com.queue.smartqueue.entity.enums.Role;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByUsername(String username);
    Optional<User> findByRationCardNumber(String rationCardNumber);
    Boolean existsByUsername(String username);
    Boolean existsByRationCardNumber(String rationCardNumber);
    long countByRole(Role role);
}
