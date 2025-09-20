package com.neowatcher.model;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;


@Entity
public class Asteroid 
{
	
	@Id
	@GeneratedValue(strategy=GenerationType.AUTO)
	private Long id;
	
	private String name;
	private double estimatedDiameterMeters;
	private double relativeVelocityKmph;
	private String closeApproachDate;
	private String missDistanceKilometers;
	private boolean isPotentiallyHazardous;
	
	
	public Asteroid()
	{
		
	}
	
	public Long getId() {
		return id;
	}
	
	public void setId(Long id)
	{
		this.id=id;
	}
	
	 public String getName() {
	        return name;
	    }

	    public void setName(String name) {
	        this.name = name;
	    }

	    public double getEstimatedDiameterMeters() {
	        return estimatedDiameterMeters;
	    }

	    public void setEstimatedDiameterMeters(double estimatedDiameterMeters) {
	        this.estimatedDiameterMeters = estimatedDiameterMeters;
	    }

	    public double getRelativeVelocityKmph() {
	        return relativeVelocityKmph;
	    }

	    public void setRelativeVelocityKmph(double relativeVelocityKmph) {
	        this.relativeVelocityKmph = relativeVelocityKmph;
	    }

	    public String getCloseApproachDate() {
	        return closeApproachDate;
	    }

	    public void setCloseApproachDate(String closeApproachDate) {
	        this.closeApproachDate = closeApproachDate;
	    }

	    public String getMissDistanceKilometers() {
	        return missDistanceKilometers;
	    }

	    public void setMissDistanceKilometers(String missDistanceKilometers) {
	        this.missDistanceKilometers = missDistanceKilometers;
	    }

	    public boolean isPotentiallyHazardous() {
	        return isPotentiallyHazardous;
	    }

	    public void setPotentiallyHazardous(boolean isPotentiallyHazardous) {
	        this.isPotentiallyHazardous = isPotentiallyHazardous;
	    }
	
	

}
