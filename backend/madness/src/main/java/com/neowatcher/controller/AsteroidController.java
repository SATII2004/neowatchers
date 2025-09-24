package com.neowatcher.controller;

import com.neowatcher.dto.AsteroidDetailsDto;
import com.neowatcher.model.Asteroid;
import com.neowatcher.repository.AsteroidRepository;
import com.neowatcher.service.NasaApiService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@CrossOrigin(origins = "http://localhost:5173")
@RestController
@RequestMapping("/api")
public class AsteroidController {

    private final AsteroidRepository asteroidRepository;
    private final NasaApiService nasaApiService;

    public AsteroidController(AsteroidRepository asteroidRepository, NasaApiService nasaApiService) {
        this.asteroidRepository = asteroidRepository;
        this.nasaApiService = nasaApiService;
    }

    /**
     * UPDATED: This method now accepts a date parameter from the URL.
     * If no date is provided, it defaults to the current date.
     */
    @GetMapping("/asteroids")
    public List<Asteroid> getAllAsteroids(@RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        LocalDate queryDate = (date == null) ? LocalDate.now() : date;
        System.out.println("GET request for asteroids on date: " + queryDate);
        
        // Clear old data and fetch new data for the requested date.
        // In a production app, you'd manage this data more carefully.
        asteroidRepository.deleteAll();
        nasaApiService.fetchAndSaveAsteroids(queryDate);
        
        return asteroidRepository.findAll();
    }
    
    @GetMapping("/asteroids/{id}")
    public AsteroidDetailsDto getAsteroidById(@PathVariable Long id) {
        Asteroid asteroid = asteroidRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Asteroid not found with id: " + id));
        
        return nasaApiService.calculateImpactEnergy(asteroid);
    }
    
    @PostMapping("/asteroids/{id}/simulate")
    public double simulateAsteroidDeflection(@PathVariable Long id, @RequestBody double velocityChangeMs) {
        Asteroid asteroid = asteroidRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Asteroid not found with id: " + id));
        
        return nasaApiService.simulateDeflection(asteroid, velocityChangeMs);
    }
}