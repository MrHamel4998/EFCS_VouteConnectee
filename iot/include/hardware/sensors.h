#pragma once

void sensorsInit();
void sensorsUpdate();

float getTemperature();
bool isTemperatureAlert();
bool isTemperatureAlertPending();

bool motionDetected();

void setTemperatureLimits(float min, float max);