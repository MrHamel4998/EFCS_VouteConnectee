#include <Arduino.h>
#include "hardware/leds.h"
#include "config.h"

const unsigned long BLINK_INTERVAL = 500;
const int ALERT_BLINK_COUNT = 10;

bool motionAlertActive = false;
bool alertBlinkActive = false;
bool redLedRequested = false;

bool redLedState = false;
int completedAlertBlinks = 0;

unsigned long lastBlinkTime = 0;

static void startAlertBlink()
{
    if (alertBlinkActive)
    {
        return;
    }

    alertBlinkActive = true;
    completedAlertBlinks = 0;
    redLedState = true;
    lastBlinkTime = millis();

    digitalWrite(PIN_LED_RED, HIGH);
}

void ledsInit()
{
    pinMode(PIN_LED_GREEN, OUTPUT);
    pinMode(PIN_LED_RED, OUTPUT);
    pinMode(PIN_LED_BLUE, OUTPUT);

    ledsAllOff();
}

void turnOnLed(int pin)
{
    if (pin == PIN_LED_RED)
    {
        redLedRequested = true;

        if (!alertBlinkActive)
        {
            digitalWrite(pin, HIGH);
        }

        return;
    }

    digitalWrite(pin, HIGH);
}

void turnOffLed(int pin)
{
    if (pin == PIN_LED_RED)
    {
        redLedRequested = false;

        if (!alertBlinkActive)
        {
            digitalWrite(pin, LOW);
        }

        return;
    }

    digitalWrite(pin, LOW);
}

void ledsAllOff()
{
    turnOffLed(PIN_LED_GREEN);
    turnOffLed(PIN_LED_RED);
    turnOffLed(PIN_LED_BLUE);
}

void startTemperatureAlert()
{
    startAlertBlink();
}

void startMotionAlert()
{
    motionAlertActive = true;
    startAlertBlink();
}

bool isMotionAlertActive()
{
    return motionAlertActive;
}

void ledsUpdate()
{
    if (!alertBlinkActive)
    {
        return;
    }

    if (millis() - lastBlinkTime < BLINK_INTERVAL)
    {
        return;
    }

    lastBlinkTime = millis();

    if (redLedState)
    {
        redLedState = false;
        digitalWrite(PIN_LED_RED, LOW);
        completedAlertBlinks++;

        if (completedAlertBlinks >= ALERT_BLINK_COUNT)
        {
            alertBlinkActive = false;
            motionAlertActive = false;
            digitalWrite(PIN_LED_RED, redLedRequested ? HIGH : LOW);
        }
    }
    else
    {
        redLedState = true;
        digitalWrite(PIN_LED_RED, HIGH);
    }
}