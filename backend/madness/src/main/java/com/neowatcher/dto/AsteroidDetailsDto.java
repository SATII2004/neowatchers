package com.neowatcher.dto;

import com.neowatcher.model.Asteroid;

public class AsteroidDetailsDto {

    private Asteroid asteroid;
    private double impactEnergyMegatons;

    // Constructor
    public AsteroidDetailsDto(Asteroid asteroid, double impactEnergyMegatons) {
        this.asteroid = asteroid;
        this.impactEnergyMegatons = impactEnergyMegatons;
    }

    // Getters and Setters
    public Asteroid getAsteroid() {
        return asteroid;
    }

    public void setAsteroid(Asteroid asteroid) {
        this.asteroid = asteroid;
    }

    public double getImpactEnergyMegatons() {
        return impactEnergyMegatons;
    }

    public void setImpactEnergyMegatons(double impactEnergyMegatons) {
        this.impactEnergyMegatons = impactEnergyMegatons;
    }
}