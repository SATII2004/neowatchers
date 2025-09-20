package com.neowatcher.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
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
}