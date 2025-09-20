package com.neowatcher.controller;

import com.neowatcher.model.Asteroid;

import com.neowatcher.repository.AsteroidRepository;

import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import java.util.List;

@CrossOrigin(origins = "http://localhost:5173")
// @RestController tells Spring this class will handle web requests and send back JSON data.
@RestController
// @RequestMapping sets a base URL for all endpoints in this class.
// So, all our endpoints will start with /api
@RequestMapping("/api")
public class AsteroidController {

    private final AsteroidRepository asteroidRepository;

    // We inject the repository to get data from the database.
    public AsteroidController(AsteroidRepository asteroidRepository) {
        this.asteroidRepository = asteroidRepository;
    }

    // @GetMapping maps HTTP GET requests to this method.
    // The full URL will be /api/asteroids
    @GetMapping("/asteroids")
    public List<Asteroid> getAllAsteroids() {
        System.out.println("GET request received for all asteroids.");
        // We use the findAll() method that JpaRepository gives us for free.
        // This fetches all records from the asteroid table.
        return asteroidRepository.findAll();
    }
}