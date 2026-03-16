// Đường dẫn file: src/main/java/com/thuanhd/weatherapi/service/WeatherService.java

package com.thuanhd.weatherapi.service;

import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

@Service
public class WeatherService {

    private final RestClient restClient;

    public WeatherService() {
        this.restClient = RestClient.create();
    }

    public String getWeatherData(double lat, double lon) {
        // Cập nhật URL: Thêm phần hourly và daily để có đủ dữ liệu vẽ biểu đồ và dự báo 7 ngày
        String url = String.format(
                "https://api.open-meteo.com/v1/forecast?latitude=%s&longitude=%s&current=temperature_2m,relative_humidity_2m,wind_speed_10m,precipitation,weather_code&hourly=temperature_2m,precipitation_probability,wind_speed_10m,uv_index,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset&temperature_unit=fahrenheit&wind_speed_unit=mph&timezone=Asia/Bangkok",
                lat, lon
        );

        return restClient.get()
                .uri(url)
                .retrieve()
                .body(String.class);
    }
}