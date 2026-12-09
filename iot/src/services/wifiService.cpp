#include <Arduino.h>
#include <WiFi.h>

#include "services/wifiService.h"
#include "secrets.h"

void wifiServiceInit()
{
    WiFi.begin(WIFI_SSID, WIFI_PASSWORD);

    Serial.print("Connexion au WiFi ...");
    while (WiFi.status() != WL_CONNECTED)
    {
        delay(500);
        Serial.print(".");
    }
    Serial.println("Connexion au WiFi réussie.");
}

bool wifiServiceConnected()
{
    return WiFi.status() == WL_CONNECTED;
}