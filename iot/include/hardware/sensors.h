#pragma once

void sensorsInit();
void sensorsUpdate();

float getTemperature();
bool motionDetected();

void setTemperatureLimits(float min, float max);