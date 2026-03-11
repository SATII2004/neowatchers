package com.neowatcher.controller;

import com.neowatcher.model.User;
import org.springframework.web.bind.annotation.*;
import java.util.ArrayList;
import java.util.List;

@CrossOrigin(origins = "http://localhost:5173")
@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private static List<User> users = new ArrayList<>();

    @PostMapping("/register")
    public String register(@RequestBody User user) {
        users.add(user);
        return "User registered successfully!";
    }

    @PostMapping("/login")
    public String login(@RequestBody User user) {
        return users.stream()
                .filter(u -> u.getUsername().equals(user.getUsername()) && u.getPassword().equals(user.getPassword()))
                .findFirst()
                .map(u -> "fake-jwt-token-for-now")
                .orElseThrow(() -> new RuntimeException("Invalid credentials"));
    }
}