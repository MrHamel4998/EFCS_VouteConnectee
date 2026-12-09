#include <Arduino.h>

#include "hardware/buttons.h"
#include "hardware/display.h"
#include "hardware/leds.h"
#include "hardware/servo.h"
#include "hardware/matrix.h"
#include "hardware/sensors.h"
#include "hardware/nfc.h"

#include "stateMachine.h"
#include "services/wifiService.h"
#include "services/firestoreService.h"
#include "services/firebaseService.h"

void setup() {
    Serial.begin(9600);

    buttonsInit();
    ledsInit();
    servoInit();
    displayInit();
    matrixInit();
    sensorsInit();
    nfcInit();

    stateMachineInit();

    wifiServiceInit();
    firebaseServiceInit();
    firestoreServiceInit();
}

void loop() {
    wifiServiceUpdate();

    buttonsUpdate();
    servoUpdate();
    matrixUpdate();
    sensorsUpdate();
    ledsUpdate();

    stateMachineUpdate();
    firestoreServiceUpdate(isReadyForFirebase());
}
