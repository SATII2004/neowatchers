package com.neowatcher.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.neowatcher.dto.AsteroidDetailsDto;
import com.neowatcher.model.Asteroid;
import com.neowatcher.repository.AsteroidRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;

@Service
public class NasaApiService {

    private final AsteroidRepository asteroidRepository;
    private final RestTemplate restTemplate;

    @Value("${nasa.api.key}")
    private String apiKey;

    public NasaApiService(AsteroidRepository asteroidRepository) {
        this.asteroidRepository = asteroidRepository;
        this.restTemplate = new RestTemplate();
    }

    /**
     * UPDATED: This method now accepts a 'date' parameter to fetch historical or future data.
     */
    public void fetchAndSaveAsteroids(LocalDate date) {
        System.out.println("Fetching asteroid data from NASA API for date: " + date);

        // 1. Prepare the API URL using the provided date
        String requestDate = date.format(DateTimeFormatter.ISO_LOCAL_DATE);
        String apiUrl = "https://api.nasa.gov/neo/rest/v1/feed?start_date=" + requestDate + "&end_date=" + requestDate + "&api_key=" + apiKey;

        try {
            // 2. Call the API
            String jsonResponse = restTemplate.getForObject(apiUrl, String.class);

            // 3. Parse the complex JSON response
            ObjectMapper objectMapper = new ObjectMapper();
            JsonNode root = objectMapper.readTree(jsonResponse);
            // Use the requestDate variable to find the correct data
            JsonNode neoDataForDate = root.path("near_earth_objects").path(requestDate);

            if (neoDataForDate.isMissingNode() || neoDataForDate.isEmpty()) {
                System.out.println("No asteroids found for " + requestDate);
                return;
            }

            System.out.println("Found " + neoDataForDate.size() + " asteroids for " + requestDate + ". Processing...");

            // 4. Loop through each asteroid and save it
            for (JsonNode asteroidNode : neoDataForDate) {
                Asteroid asteroid = new Asteroid();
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

                asteroidRepository.save(asteroid);
            }

            System.out.println("Finished processing asteroids for " + requestDate);

        } catch (Exception e) {
            System.err.println("Error fetching or parsing NASA data: " + e.getMessage());
            e.printStackTrace();
        }
    }
    
    public AsteroidDetailsDto calculateImpactEnergy(Asteroid asteroid) {
        double radius = asteroid.getEstimatedDiameterMeters() / 2.0;
        double volume = (4.0/3.0) * Math.PI * Math.pow(radius, 3);
        double mass = volume * 2000; // mass in kg
        double velocityMps = (asteroid.getRelativeVelocityKmph() * 1000) / 3600;
        double kineticEnergyJoules = 0.5 * mass * Math.pow(velocityMps, 2);
        double megatonsTNT = kineticEnergyJoules / 4.184e15;

        System.out.printf("Calculated Impact for %s: %.2f Megatons of TNT%n", asteroid.getName(), megatonsTNT);
        return new AsteroidDetailsDto(asteroid, megatonsTNT);
    }
    
    public double simulateDeflection(Asteroid asteroid, double velocityChangeMs) {
        double timeFactor = 1000000;
        double missDistanceChange = velocityChangeMs * timeFactor;
        double originalMissDistance = Double.parseDouble(asteroid.getMissDistanceKilometers());
        double newMissDistance = originalMissDistance + missDistanceChange;

        System.out.printf("Simulating deflection for %s. Velocity change: %.2f m/s. New miss distance: %.2f km%n", 
            asteroid.getName(), velocityChangeMs, newMissDistance);
        return newMissDistance;
    }
}