#include "managers/codeManager.h"

#include "hardware/buttons.h"
#include "hardware/display.h"

const int CODE_LENGTH = 4;
const unsigned long CODE_TIMEOUT_MS = 5000;

int workingCode[CODE_LENGTH] = {0, 0, 0, 0};
int currentDigit = 0;

String expectedCode = "";

bool complete = false;
bool entryActive = false;

CodeEntryResult entryResult = CODE_IN_PROGRESS;

unsigned long lastActivity = 0;

bool codesMatch()
{
    for (int i = 0; i < CODE_LENGTH; i++)
    {
        if (workingCode[i] != (expectedCode.charAt(i) - '0')) // - '0' pour la conversion de char à int
        {
            return false;
        }
    }

    return true;
}

void codeManagerInit()
{
    resetCodeEntry();
}

void beginCodeEntry(String code)
{
    if (code.length() != CODE_LENGTH)
    {
        return;
    }

    expectedCode = code;

    currentDigit = 0;
    complete = false;
    entryActive = true;

    entryResult = CODE_IN_PROGRESS;

    lastActivity = millis();

    for (int i = 0; i < CODE_LENGTH; i++)
    {
        workingCode[i] = 0;
    }

    displayCodeUpdate(workingCode, currentDigit);
}

CodeEntryResult updateCodeEntry()
{
    if (!entryActive || complete)
    {
        return entryResult;
    }

    if (buttonAPressed)
    {
        workingCode[currentDigit]++;

        if (workingCode[currentDigit] > 9)
        {
            workingCode[currentDigit] = 0;
        }

        lastActivity = millis();

        displayCodeUpdate(workingCode, currentDigit);
    }

    if (buttonBPressed)
    {
        lastActivity = millis();

        currentDigit++;

        if (currentDigit >= CODE_LENGTH)
        {
            complete = true;
            entryActive = false;

            if (codesMatch())
            {
                entryResult = CODE_MATCH;
            }
            else
            {
                entryResult = CODE_MISMATCH;
            }

            return entryResult;
        }

        displayCodeUpdate(workingCode, currentDigit);
    }

    if (millis() - lastActivity >= CODE_TIMEOUT_MS)
    {
        entryActive = false;
        entryResult = CODE_TIMEOUT;

        return entryResult;
    }

    return CODE_IN_PROGRESS;
}

void resetCodeEntry()
{
    for (int i = 0; i < CODE_LENGTH; i++)
    {
        workingCode[i] = 0;
    }

    currentDigit = 0;

    expectedCode = "";

    complete = false;
    entryActive = false;

    entryResult = CODE_IN_PROGRESS;

    lastActivity = 0;

    displayClear();
}