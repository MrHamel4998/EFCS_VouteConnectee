#include <Arduino.h>
#include "hardware/buttons.h"
#include "hardware/display.h"
#include "hardware/leds.h"
#include "hardware/servo.h"

void setup() {
    buttonsInit();
    ledsInit();
    servoInit();
    displayInit();
}

void loop() {
    buttonsUpdate();
    servoUpdate();
}
