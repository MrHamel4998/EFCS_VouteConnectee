#pragma once

struct ButtonState
{
    bool pressed = false;
    unsigned long pressStart = 0;
};

extern bool buttonAPressed;
extern bool buttonBPressed;

void buttonsInit();
void buttonsUpdate();
bool isButtonPressed(int pin, ButtonState &button);