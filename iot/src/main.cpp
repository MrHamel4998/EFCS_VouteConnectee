#include <Arduino.h>
#include "hardware/buttons.h"
#include "hardware/display.h"
#include "hardware/leds.h"
#include "hardware/servo.h"
#include "hardware/matrix.h"
#include "hardware/sensors.h"
#include "hardware/nfc.h"

void setup() {
    Serial.begin(9600);
    buttonsInit();
    ledsInit();
    servoInit();
    displayInit();
    matrixInit();
    sensorsInit();
    nfcInit();
}

void loop() {
    buttonsUpdate();
    servoUpdate();
    matrixUpdate();
    sensorsUpdate();
}
