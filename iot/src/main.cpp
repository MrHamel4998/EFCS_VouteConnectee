#include <Arduino.h>

void setup() {
    ledsInit();
    servoInit();
}

void loop() {
    updateServo();
}
