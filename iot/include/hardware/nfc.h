#pragma once
#include <Arduino.h>

void nfcInit();
bool readNfcUid();
String getNfcUid();
void clearNfcUid();