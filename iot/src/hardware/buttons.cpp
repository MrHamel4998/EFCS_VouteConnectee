#include <Arduino.h>
#include "hardware/buttons.h"
#include "config.h"

/*
 * Structure réutilisé du TP2 (Sans la gestion des appuis longs)
*/
ButtonState buttonA;
ButtonState buttonB;

void buttonsInit()
{
    pinMode(PIN_BUTTON_A, INPUT_PULLUP);
    pinMode(PIN_BUTTON_B, INPUT_PULLUP);
}

void buttonsUpdate()
{
    getButtonPressType(PIN_BUTTON_A, buttonA);
    getButtonPressType(PIN_BUTTON_B, buttonB);
}

bool isButtonPressed(int pin, ButtonState &button)
{
    if (digitalRead(pin) == LOW)
    {
        if (!button.pressed)
        {
            button.pressed = true;
            button.pressStart = millis();
        }
    }
    else if (button.pressed)
    {
        button.pressed = false;

        if (millis() - button.pressStart >= BUTTON_DEBOUNCE_TIME)
        {
            return true;
        }
    }

    return false;
}