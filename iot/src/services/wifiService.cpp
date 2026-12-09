#include <Arduino.h>
#include <WiFi.h>
#include <time.h>

#include "services/wifiService.h"
#include "secrets.h"

bool ntpStarted = false;

void wifiServiceInit()
{
    WiFi.begin(WIFI_SSID, WIFI_PASSWORD);

    Serial.print("Connexion au WiFi ...");
    while (!wifiServiceConnected())
    {
        delay(500);
        Serial.print(".");
    }
    Serial.println("Connexion au WiFi réussie.");
}

void wifiServiceUpdate()
{
    if (!wifiServiceConnected() || ntpStarted)
        return;

    initTime();
}

// Stratégie pour la synchronisation du temps (Même qu'au TP2):
// https://youtu.be/CZH4DJAtAVU?si=vRSGo8e
void initTime()
{
    configTzTime(
        TIME_ZONE,
        NTP_SERVER,
        "time.google.com"
    );

    ntpStarted = true;

    Serial.println("Synchronisation de l'heure effectuée.");
}

bool wifiServiceConnected()
{
    return WiFi.status() == WL_CONNECTED;
}

bool wifiServiceTimeReady()
{
    struct tm timeinfo;
    return getCurrentTime(&timeinfo);
}

bool getCurrentTime(struct tm *timeinfo)
{
    if (!wifiServiceTimeReady())
        return false;

    time_t now = time(nullptr);
    localtime_r(&now, timeinfo);

    return true;
}

String getCurrentTimestamp()
{
    if (!wifiServiceTimeReady())
        return "";

    time_t now = time(nullptr);

    struct tm timeinfo;
    gmtime_r(&now, &timeinfo);

    char buffer[25];

    strftime(
        buffer,
        sizeof(buffer),
        "%Y-%m-%dT%H:%M:%SZ",
        &timeinfo
    );

    return String(buffer);
}