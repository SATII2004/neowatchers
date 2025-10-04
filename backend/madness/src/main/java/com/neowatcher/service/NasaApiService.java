package com.neowatcher.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.neowatcher.dto.AsteroidDetailsDto;
import com.neowatcher.model.Asteroid;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
public class NasaApiService {

    private final RestTemplate restTemplate;
    // This list will act as our in-memory "database"
    private final List<Asteroid> inMemoryAsteroids = new ArrayList<>();

    @Value("${nasa.api.key}")
    private String apiKey;

    public NasaApiService() {
        this.restTemplate = new RestTemplate();
    }

    public void fetchAndSaveAsteroids(LocalDate date) {
        System.out.println("Fetching asteroid data into memory for date: " + date);
        String requestDate = date.format(DateTimeFormatter.ISO_LOCAL_DATE);
        String apiUrl = "https://api.nasa.gov/neo/rest/v1/feed?start_date=" + requestDate + "&end_date=" + requestDate + "&api_key=" + apiKey;

        try {
            String jsonResponse = restTemplate.getForObject(apiUrl, String.class);
            ObjectMapper objectMapper = new ObjectMapper();
            JsonNode root = objectMapper.readTree(jsonResponse);
            JsonNode neoDataForDate = root.path("near_earth_objects").path(requestDate);

            // Clear the old in-memory data before adding new data
            this.inMemoryAsteroids.clear();

            if (neoDataForDate.isMissingNode() || neoDataForDate.isEmpty()) {
                System.out.println("No asteroids found for " + requestDate);
                return;
            }

            for (JsonNode asteroidNode : neoDataForDate) {
                Asteroid asteroid = new Asteroid();
                // Get the ID from NASA's API and set it
                asteroid.setId(asteroidNode.path("id").asText());
                asteroid.setName(asteroidNode.path("name").asText());
                asteroid.setPotentiallyHazardous(asteroidNode.path("is_potentially_hazardous_asteroid").asBoolean());

                double diameterMeters = asteroidNode.path("estimated_diameter").path("meters").path("estimated_diameter_max").asDouble();
                asteroid.setEstimatedDiameterMeters(diameterMeters);

                JsonNode closeApproachData = asteroidNode.path("close_approach_data").get(0);
                asteroid.setCloseApproachDate(closeApproachData.path("close_approach_date").asText());

                double velocityKmph = closeApproachData.path("relative_velocity").path("kilometers_per_hour").asDouble();
                asteroid.setRelativeVelocityKmph(velocityKmph);

                String missDistanceKm = closeApproachData.path("miss_distance").path("kilometers").asText();
                asteroid.setMissDistanceKilometers(missDistanceKm);
                
                // Add the new asteroid to our in-memory list
                this.inMemoryAsteroids.add(asteroid);
            }
            System.out.println("Loaded " + this.inMemoryAsteroids.size() + " asteroids into memory.");

        } catch (Exception e) {
            System.err.println("Error fetching or parsing NASA data: " + e.getMessage());
        }
    }

    // New method to get all asteroids from the in-memory list
    public List<Asteroid> getAllAsteroids() {
        return this.inMemoryAsteroids;
    }

    // New method to find a specific asteroid by its ID from the in-memory list
    public Optional<Asteroid> findById(String id) {
        return this.inMemoryAsteroids.stream()
                .filter(asteroid -> asteroid.getId().equals(id))
                .findFirst();
    }

    // This calculation method remains the same
    public AsteroidDetailsDto calculateImpactEnergy(Asteroid asteroid) {
        double radius = asteroid.getEstimatedDiameterMeters() / 2.0;
        double volume = (4.0/3.0) * Math.PI * Math.pow(radius, 3);
        double mass = volume * 2000;
        double velocityMps = (asteroid.getRelativeVelocityKmph() * 1000) / 3600;
        double kineticEnergyJoules = 0.5 * mass * Math.pow(velocityMps, 2);
        double megatonsTNT = kineticEnergyJoules / 4.184e15;
        return new AsteroidDetailsDto(asteroid, megatonsTNT);
    }
    
    // This simulation method remains the same
    public double simulateDeflection(Asteroid asteroid, double velocityChangeMs) {
        double timeFactor = 1000000;
        double missDistanceChange = velocityChangeMs * timeFactor;
        double originalMissDistance = Double.parseDouble(asteroid.getMissDistanceKilometers());
        double newMissDistance = originalMissDistance + missDistanceChange;
        return newMissDistance;
    }
}