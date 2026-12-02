#include "stateMachine.h"
#include "config.h"

#include "managers/codeManager.h"
#include "managers/badgeManager.h"

#include "hardware/leds.h"
#include "hardware/servo.h"
#include "hardware/display.h"
#include "hardware/buttons.h"
#include "hardware/matrix.h"
#include "hardware/nfc.h"

static CoffreState currentState = NON_ENREGISTRE;

static String safeCode = "";

static bool badgeValidationPending = false;
static String pendingBadgeUid = "";

void stateMachineInit()
{
    safeCode = "";

    badgeValidationPending = false;
    pendingBadgeUid = "";

    ledsAllOff();
    displayShowBlank();
    matrixClear();

    codeManagerInit();
    badgeManagerInit();
}


void stateMachineUpdate()
{
    switch (currentState)
    {
        case NON_ENREGISTRE:
            // TODO
            break;

        case OUVERT:
            // TODO
            break;

        case FERME:
            // TODO
            break;

        case SAISIE_CODE:
            // TODO
            break;
    }
}

void changeState(CoffreState newState)
{
    if (currentState == newState)
    {
        return;
    }

    if (currentState == SAISIE_CODE)
    {
        resetCodeEntry();
    }

    currentState = newState;

    switch (currentState)
    {
    case NON_ENREGISTRE:
        ledsAllOff();
        displayShowBlank();
        matrixClear();
        break;

    case OUVERT:
        displayClear();
        matrixClear();
        break;

    case FERME:
        displayClear();
        matrixSetColor(255, 0, 0);
        break;

    case SAISIE_CODE:
        matrixSetColor(0, 255, 0);
        beginCodeEntry(safeCode);
        break;
    }
}

CoffreState getCurrentState()
{
    return currentState;
}

void setSafeConfiguration(String code)
{
    if (code.length() != 4)
    {
        return;
    }

    for (int i = 0; i < 4; i++)
    {
        if (!isDigit(code.charAt(i)))
        {
            return;
        }
    }

    safeCode = code;

    if (currentState == NON_ENREGISTRE)
    {
        changeState(OUVERT);
    }
}