package com.queue.smartqueue.repository;

import com.queue.smartqueue.entity.Token;
import com.queue.smartqueue.entity.User;
import com.queue.smartqueue.entity.enums.TokenStatus;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface TokenRepository extends JpaRepository<Token, Long> {

    // return tokens for a user sorted by token number descending (latest first)
    List<Token> findByUserOrderByTokenNumberDesc(User user);

    // return tokens with a given status sorted by token number descending
    List<Token> findByStatusOrderByTokenNumberDesc(TokenStatus status);

    Optional<Token> findByTokenNumber(Long tokenNumber);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT t FROM Token t WHERE t.status = :status ORDER BY t.createdAt ASC")
    List<Token> findOldestByStatusWithLock(@Param("status") TokenStatus status);

    @Query("SELECT COALESCE(MAX(t.tokenNumber), 0) FROM Token t")
    Long getMaxTokenNumber();

    @Modifying
    @Query("UPDATE Token t SET t.status = :newStatus WHERE t.id = :tokenId AND t.status = :currentStatus")
    int updateTokenStatus(@Param("tokenId") Long tokenId,
                          @Param("currentStatus") TokenStatus currentStatus,
                          @Param("newStatus") TokenStatus newStatus);

    @Query("SELECT COUNT(t) > 0 FROM Token t WHERE t.status = :status")
    boolean existsByStatus(@Param("status") TokenStatus status);

    @Query("SELECT COUNT(t) FROM Token t WHERE t.status = :status AND t.tokenNumber < :tokenNumber")
    Integer countTokensBefore(@Param("status") TokenStatus status, @Param("tokenNumber") Long tokenNumber);

    // compute average service duration (in minutes) over the most recent 20 completed tokens
    @Query(value = "SELECT COALESCE(AVG(TIMESTAMPDIFF(MINUTE, serving_started_at, completed_at)), 5) " +
            "FROM (SELECT serving_started_at, completed_at FROM tokens " +
            "WHERE status = 'COMPLETED' AND serving_started_at IS NOT NULL AND completed_at IS NOT NULL " +
            "ORDER BY completed_at DESC LIMIT 20) AS recent", 
            nativeQuery = true)
    Long getAverageServiceTimeInMinutes();

    Optional<Token> findFirstByUserIdAndStatusInOrderByCreatedAtDesc(Long userId, List<TokenStatus> statuses);

    /**
     * find all tokens sorted by token number descending (newest first)
     */
    List<Token> findAllByOrderByTokenNumberDesc();

    Optional<Token> findFirstByUserIdOrderByCreatedAtDesc(Long userId);

    // find pending tokens created before a given time (for auto-expiry)
    @Query("SELECT t FROM Token t WHERE t.status = :status AND t.createdAt < :createdBefore")
    List<Token> findByStatusAndCreatedAtBefore(@Param("status") TokenStatus status, 
                                                 @Param("createdBefore") LocalDateTime createdBefore);
}
