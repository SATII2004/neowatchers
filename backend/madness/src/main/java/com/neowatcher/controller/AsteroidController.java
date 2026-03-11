package com.neowatcher.controller;

import com.neowatcher.dto.AsteroidDetailsDto;
import com.neowatcher.model.Asteroid;
import com.neowatcher.service.NasaApiService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@CrossOrigin(origins = "http://localhost:5173")
@RestController
@RequestMapping("/api")
public class AsteroidController {

    private final NasaApiService nasaApiService;

    // Fixed: Removed AsteroidRepository from constructor
    public AsteroidController(NasaApiService nasaApiService) {
        this.nasaApiService = nasaApiService;
    }

    @GetMapping("/asteroids")
    public List<Asteroid> getAllAsteroids(@RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        LocalDate queryDate = (date == null) ? LocalDate.now() : date;
        System.out.println("GET request for asteroids on date: " + queryDate);
        
        // We call the service to fetch data into the in-memory list
        nasaApiService.fetchAndSaveAsteroids(queryDate);
        
        // Return the list directly from the service
        return nasaApiService.getAllAsteroids();
    }
    
    @GetMapping("/asteroids/{id}")
    public AsteroidDetailsDto getAsteroidById(@PathVariable String id) { // Changed id to String
        Asteroid asteroid = nasaApiService.findById(id)
            .orElseThrow(() -> new RuntimeException("Asteroid not found with id: " + id));
        
        return nasaApiService.calculateImpactEnergy(asteroid);
    }
    
    @PostMapping("/asteroids/{id}/simulate")
    public double simulateAsteroidDeflection(@PathVariable String id, @RequestBody double velocityChangeMs) { // Changed id to String
        Asteroid asteroid = nasaApiService.findById(id)
            .orElseThrow(() -> new RuntimeException("Asteroid not found with id: " + id));
        
        return nasaApiService.simulateDeflection(asteroid, velocityChangeMs);
    }
}