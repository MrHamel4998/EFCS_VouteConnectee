#include <Arduino.h>
#include "hardware/buttons.h"
#include "config.h"

/*
 * Structure réutilisé du TP2 (Sans la gestion des appuis longs)
*/
ButtonState buttonA;
ButtonState buttonB;

bool buttonAPressed = false;
bool buttonBPressed = false;

void buttonsInit()
{
    pinMode(BUTTON_A_PIN, INPUT_PULLUP);
    pinMode(BUTTON_B_PIN, INPUT_PULLUP);
}
 
void buttonsUpdate()
{
    buttonAPressed = isButtonPressed(BUTTON_A_PIN, buttonA);
    buttonBPressed = isButtonPressed(BUTTON_B_PIN, buttonB);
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
