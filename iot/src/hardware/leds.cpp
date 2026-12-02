#include <Arduino.h>
#include "hardware/leds.h"
#include "config.h"

void ledsInit() {
    pinMode(PIN_LED_GREEN, OUTPUT);
    pinMode(PIN_LED_RED, OUTPUT);
    pinMode(PIN_LED_BLUE, OUTPUT);

    ledsAllOff();
}

void turnOnLed(int pin) {
    digitalWrite(pin, HIGH);
}

void turnOffLed(int pin) {
    digitalWrite(pin, LOW);
}

void ledsAllOff() {
    turnOffLed(PIN_LED_GREEN);
    turnOffLed(PIN_LED_RED);
    turnOffLed(PIN_LED_BLUE);
}