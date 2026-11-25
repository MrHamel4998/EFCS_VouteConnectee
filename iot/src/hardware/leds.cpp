#include <Arduino.h>
#include "hardware/leds.h"
#include "config.h"

void ledsInit() {
    pinMode(PIN_LED_GREEN, OUTPUT);
    pinMode(PIN_LED_RED, OUTPUT);
    pinMode(PIN_LED_BLUE, OUTPUT);

    ledsAllOff();
}

void openLed(int pin) {
    digitalWrite(pin, HIGH);
}

void closeLed(int pin) {
    digitalWrite(pin, LOW);
}

void ledsAllOff() {
    closeLed(PIN_LED_GREEN);
    closeLed(PIN_LED_RED);
    closeLed(PIN_LED_BLUE);
}