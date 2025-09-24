package com.neowatcher;

import java.time.LocalDate;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import com.neowatcher.service.NasaApiService;

@SpringBootApplication
public class MadnessApplication {

    public static void main(String[] args) {
        SpringApplication.run(MadnessApplication.class, args);
    }

    @Bean
    public CommandLineRunner run(NasaApiService nasaApiService) {
        return (args) -> {
            System.out.println("Project is working !!!!!");
            // FIXED: Pass the current date to load today's data on startup.
            nasaApiService.fetchAndSaveAsteroids(LocalDate.now());
        };
    }
}