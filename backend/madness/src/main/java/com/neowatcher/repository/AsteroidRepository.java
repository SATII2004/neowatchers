package com.neowatcher.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.neowatcher.model.Asteroid;


@Repository
public interface AsteroidRepository extends JpaRepository<Asteroid, Long> 
{
	

}
