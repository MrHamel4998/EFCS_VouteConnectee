#include <Arduino.h>
#include <Adafruit_GFX.h>
#include <Adafruit_NeoMatrix.h>
#include <Adafruit_NeoPixel.h>
#include "hardware/matrix.h"
#include "config.h"

Adafruit_NeoMatrix matrix(
    8, 8, MATRIX_PIN,
    NEO_MATRIX_TOP + NEO_MATRIX_LEFT + NEO_MATRIX_ROWS +
        NEO_MATRIX_PROGRESSIVE,
    NEO_GRB + NEO_KHZ800);

unsigned long lastBlink = 0;
int completedBlinks = 0;
bool blinking = false;
bool blinkOn = false;

uint16_t blinkColor;

void matrixInit()
{
    matrix.begin();
    matrix.setBrightness(MATRIX_BRIGHTNESS);
    matrix.clear();
    matrix.show();
}

void matrixSetColor(uint8_t r, uint8_t g, uint8_t b)
{
    blinking = false;
    matrix.fillScreen(matrix.Color(r, g, b));
    matrix.show();
}

void matrixClear()
{
    blinking = false;

    matrix.clear();
    matrix.show();
}

void matrixStartBlink(uint16_t color)
{
    blinkColor = color;

    completedBlinks = 0;
    blinking = true;
    blinkOn = true;

    lastBlink = millis();

    matrix.fillScreen(blinkColor);
    matrix.show();
}

void matrixSuccess()
{
    matrixStartBlink(matrix.Color(0, 255, 0));
}

void matrixError()
{
    matrixStartBlink(matrix.Color(255, 0, 0));
}

void matrixUpdate()
{
    if (!blinking)
    {
        return;
    }

    if (millis() - lastBlink >= MATRIX_BLINK_INTERVAL)
    {
        lastBlink = millis();

        if (blinkOn)
        {
            matrix.clear();
            matrix.show();

            blinkOn = false;
            completedBlinks++;
        }
        else if (completedBlinks >= MATRIX_BLINK_COUNT)
        {
            blinking = false;
            matrix.fillScreen(blinkColor);
            matrix.show();
        }
        else
        {
            blinkOn = true;
            matrix.fillScreen(blinkColor);
            matrix.show();
        }
    }
}

bool matrixAnimationComplete()
{
    return !blinking;
}