#pragma once

#include <Arduino.h>

void firestoreServiceInit();
void firestoreServiceUpdate(bool isReady);

void readSafeConfiguration();
void validateBadge(String uid);

void logEvent(String type, String badgeUid = "");
void saveTemperatureMeasurement();