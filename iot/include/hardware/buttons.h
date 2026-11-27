#pragma once

extern ButtonState buttonA;
extern ButtonState buttonB;

struct ButtonState
{
    bool pressed = false;
    unsigned long pressStart = 0;
};

void buttonsInit();
void buttonsUpdate();

bool isButtonPressed(int pin, ButtonState &button);