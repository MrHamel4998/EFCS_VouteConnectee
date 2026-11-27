#include <Arduino.h>
#include <TM1637Display.h>
#include "hardware/display.h"
#include "config.h"

TM1637Display display(CLK_PIN, DIO_PIN);

void displayInit()
{
    display.setBrightness(BRIGHTNESS);
    display.clear();
}

void updateDisplayCode(int code[], int currentDigit)
{
    uint8_t segments[4];

    for (int i = 0; i < 4; i++)
    {
        if (i <= currentDigit)
        {
            segments[i] = display.encodeDigit(code[i]);
        }
        else
        {
            segments[i] = SEG_G;
        }
    }

    display.setSegments(segments);
}

void displayClear()
{
    display.clear();
}

void displayShowBlank()
{
    uint8_t segments[4] = {SEG_G, SEG_G, SEG_G, SEG_G};
    display.setSegments(segments);
}