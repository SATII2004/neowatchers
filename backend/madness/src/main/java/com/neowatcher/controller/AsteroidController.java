package com.neowatcher.controller;

import com.neowatcher.model.Asteroid;
import com.neowatcher.repository.AsteroidRepository;
import org.springframework.web.bind.annotation.CrossOrigin; // <-- IMPORT THIS
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import java.util.List;
import org.springframework.web.bind.annotation.PathVariable;
import com.neowatcher.dto.AsteroidDetailsDto;
import com.neowatcher.service.NasaApiService;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;



// ADD THIS ANNOTATION to allow requests from your React app
@CrossOrigin(origins = "http://localhost:5173")
@RestController
@RequestMapping("/api")
public class AsteroidController 
{

    private final AsteroidRepository asteroidRepository;
    private final NasaApiService nasaApiService; // <-- ADD THIS


    public AsteroidController(AsteroidRepository asteroidRepository, NasaApiService nasaApiService) {
        this.asteroidRepository = asteroidRepository;
        this.nasaApiService = nasaApiService; // <-- ADD THIS
    }

    @GetMapping("/asteroids")
    public List<Asteroid> getAllAsteroids() 
    {
        System.out.println("GET request received for all asteroids.");
        return asteroidRepository.findAll();
    }
    
    @GetMapping("/asteroids/{id}")
    public AsteroidDetailsDto getAsteroidById(@PathVariable Long id) {
        Asteroid asteroid = asteroidRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Asteroid not found with id: " + id));

        // Now we call the service to do the calculation and return the DTO
        return nasaApiService.calculateImpactEnergy(asteroid);
    }
    
    @PostMapping("/asteroids/{id}/simulate")
    public double simulateAsteroidDeflection(@PathVariable Long id, @RequestBody double velocityChangeMs) {
        Asteroid asteroid = asteroidRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Asteroid not found with id: " + id));

        return nasaApiService.simulateDeflection(asteroid, velocityChangeMs);
    }
    
    
}