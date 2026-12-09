#pragma once

void ledsInit();

void turnOnLed(int pin);
void turnOffLed(int pin);
void ledsAllOff();

void startTemperatureAlert();
void stopTemperatureAlert();
void startMotionAlert();
void ledsUpdate();

bool isMotionAlertActive();
bool isAlertBlinking();