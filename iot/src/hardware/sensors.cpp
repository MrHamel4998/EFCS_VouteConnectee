#include <Arduino.h>
#include <DHT.h>
#include "hardware/sensors.h"
#include "config.h"

DHT dht(DHT_PIN, DHT_TYPE);

float temperature = 0.0;
unsigned long lastDHTRead = 0;

float temperatureMin = 0;
float temperatureMax = 0;

bool lastMotionState = LOW;
bool motionEvent = false;

void sensorsInit() {
    pinMode(DHT_PIN, INPUT);
    pinMode(PIR_PIN, INPUT);

    dht.begin();
}

void sensorsUpdate()
{
    // Température
    if (millis() - lastDHTRead >= DHT_READ_INTERVAL)
    {
        lastDHTRead = millis();

        float reading = dht.readTemperature();

        if (isnan(reading))
        {
            Serial.println("Erreur de lecture du DHT22 !");
        } else
        {
            temperature = reading;
        }
    }

    // Détection de mouvement
    bool currentMotionState = digitalRead(PIR_PIN);

    if (currentMotionState == HIGH && lastMotionState == LOW)
    {
        motionEvent = true;
    }

    lastMotionState = currentMotionState;
}

float getTemperature()
{
    return temperature;
}

bool motionDetected()
{
    if (motionEvent)
    {
        motionEvent = false;
        return true;
    }

    return false;
}

void setTemperatureLimits(float min, float max)
{
    temperatureMin = min;
    temperatureMax = max;
}