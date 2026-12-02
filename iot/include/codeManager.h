#pragma once

#include <Arduino.h>

enum CodeEntryResult
{
    CODE_IN_PROGRESS,
    CODE_MATCH,
    CODE_MISMATCH,
    CODE_TIMEOUT
};

void codeManagerInit();

void beginCodeEntry(String expectedCode);
CodeEntryResult updateCodeEntry();

void resetCodeEntry();