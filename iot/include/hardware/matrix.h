#pragma once

void matrixInit();
void matrixUpdate();
void matrixClear();

void matrixSetColor(uint8_t r, uint8_t g, uint8_t b);
void matrixStartBlink(uint16_t color);
void matrixSuccess();
void matrixError();

bool matrixAnimationComplete();