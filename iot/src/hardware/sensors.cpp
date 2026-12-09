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

            // Vérification des limites de température
            bool limitsConfigured = temperatureMin != 0 || temperatureMax != 0;
            bool outsideLimits = temperature < temperatureMin || temperature > temperatureMax;

            if (limitsConfigured && outsideLimits && !temperatureAlert)
            {
                temperatureAlert = true;
                temperatureAlertPending = true;
                startTemperatureAlert();
            }
            else if ((!limitsConfigured || !outsideLimits) && temperatureAlert)
            {
                temperatureAlert = false;
                stopTemperatureAlert();
            }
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
    temperatureMin = min;
    temperatureMax = max;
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