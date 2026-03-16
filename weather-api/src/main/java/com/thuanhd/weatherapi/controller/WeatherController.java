package com.thuanhd.weatherapi.controller;

import com.thuanhd.weatherapi.service.WeatherService;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/weather")
public class WeatherController {

    private final WeatherService weatherService;

    public WeatherController(WeatherService weatherService) {
        this.weatherService = weatherService;
    }

    // Endpoint: GET http://localhost:8080/api/weather?lat=21.0285&lon=105.8542
    @GetMapping(produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<String> getWeather(
            @RequestParam(defaultValue = "21.0285") double lat,
            @RequestParam(defaultValue = "105.8542") double lon) {

        String weatherData = weatherService.getWeatherData(lat, lon);
        return ResponseEntity.ok(weatherData);
    }
}