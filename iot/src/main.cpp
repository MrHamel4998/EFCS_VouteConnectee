#include <Arduino.h>

void setup() {
    ledsInit();
    servoInit();
    displayInit();
}

void loop() {
    updateServo();
}
