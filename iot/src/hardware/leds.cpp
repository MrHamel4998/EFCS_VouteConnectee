#include <Arduino.h>
#include "hardware/leds.h"
#include "config.h"

const unsigned long BLINK_INTERVAL = 500;
const int MOTION_BLINK_COUNT = 10;

bool temperatureAlertActive = false;
bool motionAlertActive = false;
bool alertBlinkActive = false;
bool redLedRequested = false;

bool redLedState = false;
int completedMotionBlinks = 0;

unsigned long lastBlinkTime = 0;

static void beginAlertBlink()
{
    if (alertBlinkActive)
    {
        return;
    }

    alertBlinkActive = true;
    redLedState = true;
    lastBlinkTime = millis();

    digitalWrite(PIN_LED_RED, HIGH);
}

static void finishAlertBlink()
{
    alertBlinkActive = false;
    redLedState = false;
    digitalWrite(PIN_LED_RED, redLedRequested ? HIGH : LOW);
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
    temperatureAlertActive = true;
    beginAlertBlink();
}

void stopTemperatureAlert()
{
    temperatureAlertActive = false;

    if (!motionAlertActive)
    {
        finishAlertBlink();
    }
}

void startMotionAlert()
{
    if (alertBlinkActive)
    {
        return;
    }

    motionAlertActive = true;
    completedMotionBlinks = 0;
    beginAlertBlink();
}

bool isMotionAlertActive()
{
    return motionAlertActive;
}

bool isAlertBlinking()
{
    return alertBlinkActive;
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

        if (motionAlertActive)
        {
            completedMotionBlinks++;

            if (completedMotionBlinks >= MOTION_BLINK_COUNT)
            {
                motionAlertActive = false;
            }
        }

        if (!temperatureAlertActive && !motionAlertActive)
        {
            finishAlertBlink();
        }
    }
    else
    {
        redLedState = true;
        digitalWrite(PIN_LED_RED, HIGH);
    }
}