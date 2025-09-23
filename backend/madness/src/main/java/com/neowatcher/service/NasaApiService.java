package com.neowatcher.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.neowatcher.model.Asteroid;
import com.neowatcher.repository.AsteroidRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import com.neowatcher.dto.AsteroidDetailsDto;


import java.time.LocalDate;
import java.time.format.DateTimeFormatter;

@Service
public class NasaApiService 
{

    private final AsteroidRepository asteroidRepository;
    private final RestTemplate restTemplate;

    // @Value annotation injects a value from our application.properties file.
    @Value("${nasa.api.key}")
    private String apiKey;

    public NasaApiService(AsteroidRepository asteroidRepository) {
        this.asteroidRepository = asteroidRepository;
        this.restTemplate = new RestTemplate(); // Create a new RestTemplate instance
    }

    public void fetchAndSaveAsteroids() {
        System.out.println("Fetching asteroid data from NASA API...");

        // 1. Prepare the API URL
        String startDate = LocalDate.now().format(DateTimeFormatter.ISO_LOCAL_DATE);
        String apiUrl = "https://api.nasa.gov/neo/rest/v1/feed?start_date=" + startDate + "&api_key=" + apiKey;

        try {
            // 2. Call the API and get the response as a String
            String jsonResponse = restTemplate.getForObject(apiUrl, String.class);

            // 3. Parse the complex JSON response
            ObjectMapper objectMapper = new ObjectMapper();
            JsonNode root = objectMapper.readTree(jsonResponse);
            JsonNode neoDataForDate = root.path("near_earth_objects").path(startDate);

            System.out.println("Found " + neoDataForDate.size() + " asteroids for today. Processing...");

            // 4. Loop through each asteroid and save it
            for (JsonNode asteroidNode : neoDataForDate) {
                Asteroid asteroid = new Asteroid();

                asteroid.setName(asteroidNode.path("name").asText());
                asteroid.setPotentiallyHazardous(asteroidNode.path("is_potentially_hazardous_asteroid").asBoolean());

                // Navigating nested JSON objects
                double diameterMeters = asteroidNode.path("estimated_diameter").path("meters").path("estimated_diameter_max").asDouble();
                asteroid.setEstimatedDiameterMeters(diameterMeters);

                // The API gives many close approach data points, we'll take the first one
                JsonNode closeApproachData = asteroidNode.path("close_approach_data").get(0);
                asteroid.setCloseApproachDate(closeApproachData.path("close_approach_date").asText());

                double velocityKmph = closeApproachData.path("relative_velocity").path("kilometers_per_hour").asDouble();
                asteroid.setRelativeVelocityKmph(velocityKmph);

                String missDistanceKm = closeApproachData.path("miss_distance").path("kilometers").asText();
                asteroid.setMissDistanceKilometers(missDistanceKm);

                asteroidRepository.save(asteroid);
                System.out.println("Saved: " + asteroid.getName());
            }

            System.out.println("Finished processing asteroids.");

        } catch (Exception e) {
            // Basic error handling
            System.err.println("Error fetching or parsing NASA data: " + e.getMessage());
            e.printStackTrace();
        }
    }
    
 // Add this method inside your NasaApiService class

    public AsteroidDetailsDto calculateImpactEnergy(Asteroid asteroid) {
        // Estimate mass (m = volume * density)
        double radius = asteroid.getEstimatedDiameterMeters() / 2.0;
        double volume = (4.0/3.0) * Math.PI * Math.pow(radius, 3);
        double mass = volume * 2000; // mass in kg

        // Convert velocity from km/h to m/s
        double velocityMps = (asteroid.getRelativeVelocityKmph() * 1000) / 3600;

        // Kinetic Energy (E = 1/2 * m * v^2)
        double kineticEnergyJoules = 0.5 * mass * Math.pow(velocityMps, 2);

        // Convert Joules to Megatons of TNT (1 Megaton TNT = 4.184e15 Joules)
        double megatonsTNT = kineticEnergyJoules / 4.184e15;

        System.out.printf("Calculated Impact for %s: %.2f Megatons of TNT%n", asteroid.getName(), megatonsTNT);

        // Return the new DTO containing the asteroid and the calculated energy
        return new AsteroidDetailsDto(asteroid, megatonsTNT);
    }
    
    
    public double simulateDeflection(Asteroid asteroid, double velocityChangeMs) {
        // This is a highly simplified model for our simulation.
        // It assumes a linear relationship between velocity change and miss distance change.
        // The "timeFactor" represents how far in advance the push is applied.
        // A bigger number means a bigger effect. We'll just use a constant.

        double timeFactor = 1000000; // An arbitrary large number for dramatic effect
        double missDistanceChange = velocityChangeMs * timeFactor;

        double originalMissDistance = Double.parseDouble(asteroid.getMissDistanceKilometers());
        double newMissDistance = originalMissDistance + missDistanceChange;

        System.out.printf("Simulating deflection for %s. Velocity change: %.2f m/s. New miss distance: %.2f km%n", 
            asteroid.getName(), velocityChangeMs, newMissDistance);

        return newMissDistance;
    }
    
    
    
    
    
    
    
    
    
}