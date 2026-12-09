#pragma once

// Stratégie pour la synchronisation du temps (Même qu'au TP2):
// https://youtu.be/CZH4DJAtAVU?si=vRSGo8e
#define NTP_SERVER "pool.ntp.org"
#define TIME_ZONE "EST5EDT,M3.2.0/2,M11.1.0/2" // Eastern Time (US & Canada)

void wifiServiceInit();
void wifiServiceUpdate();

void initTime();
bool wifiServiceConnected();
bool wifiServiceTimeReady();

bool getCurrentTime(struct tm *timeinfo);
String getCurrentTimestamp();