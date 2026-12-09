#include <Arduino.h>
#include <DHT.h>
#include "hardware/sensors.h"
#include "hardware/leds.h"
#include "config.h"

DHT dht(DHT_PIN, DHT_TYPE);

float temperature = NAN; // Valeur initiale de la température conseillée à NAN dans la documentation du DHT22
unsigned long lastDHTRead = 0;

float temperatureMin = 0;
float temperatureMax = 0;

bool lastMotionState = LOW;
bool motionEvent = false;

bool temperatureAlert = false;
bool temperatureAlertPending = false;

static void updateTemperatureAlert(float reading)
{
    bool limitsConfigured = temperatureMin != 0 || temperatureMax != 0;
    bool outsideLimits = reading < temperatureMin || reading > temperatureMax;

    if (limitsConfigured && outsideLimits && !temperatureAlert)
    {
        temperatureAlert = true;
        temperatureAlertPending = true;
        Serial.printf(
            "Alerte temperature: %.1f C (limites %.1f-%.1f C).\n",
            reading,
            temperatureMin,
            temperatureMax);
        startTemperatureAlert();
    }
    else if ((!limitsConfigured || !outsideLimits) && temperatureAlert)
    {
        temperatureAlert = false;
        Serial.printf(
            "Alerte temperature terminee: %.1f C (limites %.1f-%.1f C).\n",
            reading,
            temperatureMin,
            temperatureMax);
        stopTemperatureAlert();
    }
}

void sensorsInit()
{
    pinMode(DHT_PIN, INPUT);
    pinMode(PIR_PIN, INPUT);

    dht.begin();
    lastDHTRead = millis() - DHT_READ_INTERVAL;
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
        }
        else
        {
            temperature = reading;
            updateTemperatureAlert(temperature);
        }
    }

    // Détection de mouvement
    bool currentMotionState = digitalRead(PIR_PIN);

    if (currentMotionState == HIGH && lastMotionState == LOW && !isAlertBlinking())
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
    if (min > max)
    {
        Serial.printf(
            "Limites de temperature invalides: min %.1f > max %.1f.\n",
            min,
            max);
        return;
    }

    temperatureMin = min;
    temperatureMax = max;

    Serial.printf(
        "Limites de temperature configurees: %.1f-%.1f C.\n",
        temperatureMin,
        temperatureMax);

    if (!isnan(temperature))
    {
        updateTemperatureAlert(temperature);
    }
}

bool isTemperatureAlert()
{
    return temperatureAlert;
}

bool isTemperatureAlertPending()
{
    if (temperatureAlertPending)
    {
        temperatureAlertPending = false;
        return true;
    }

    return false;
}