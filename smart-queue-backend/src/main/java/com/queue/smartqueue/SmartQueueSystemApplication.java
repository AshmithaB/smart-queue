package com.queue.smartqueue;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class SmartQueueSystemApplication {

    public static void main(String[] args) {
        SpringApplication.run(SmartQueueSystemApplication.class, args);
    }

}
