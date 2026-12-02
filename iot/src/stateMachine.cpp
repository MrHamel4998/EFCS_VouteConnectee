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

CoffreState currentState = NON_ENREGISTRE;

String safeCode = "";

bool badgeValidationPending = false;
unsigned long badgeAcceptedTime = 0;

void stateMachineInit()
{
    safeCode = "";

    badgeValidationPending = false;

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
        if (buttonAPressed)
        {
            closeServo();
            changeState(FERME);
        }
        break;

    case FERME:
        if (badgeValidationPending)
        {
            unsigned long duration = MATRIX_BLINK_INTERVAL * MATRIX_BLINK_COUNT * 2;

            if (millis() - badgeAcceptedTime >= duration)
            {
                badgeValidationPending = false;
                changeState(SAISIE_CODE);
            }

            break;
        }

        if (!isBadgeValidationActive() && readNfcUid())
        {
            String uid = getNfcUid();
            beginBadgeValidation(uid);
        }

        switch (getBadgeValidationResult())
        {
        case BADGE_PENDING:
            break;

        case BADGE_AUTHORIZED:
            matrixSuccess();
            badgeValidationPending = true;
            badgeAcceptedTime = millis();
            resetBadgeValidation();
            break;

        case BADGE_UNKNOWN:
            matrixError();
            // TODO: Enregistrer le badge inconnu dans Firestore
            resetBadgeValidation();
            break;

        case BADGE_REFUSED:
            matrixError();
            // TODO: Enregistrer le badge refusé dans Firestore
            resetBadgeValidation();
            break;
        }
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

    ledsAllOff();

    switch (currentState)
    {
    case NON_ENREGISTRE:
        Serial.println("État : NON_ENREGISTRE");
        turnOnLed(PIN_LED_GREEN);
        displayShowBlank();
        matrixClear();
        break;

    case OUVERT:
        Serial.println("État : OUVERT");
        turnOnLed(PIN_LED_GREEN);
        turnOnLed(PIN_LED_BLUE);

        displayClear();
        matrixClear();
        break;

    case FERME:
        Serial.println("État : FERME");
        turnOnLed(PIN_LED_RED);
        turnOnLed(PIN_LED_BLUE);

        displayClear();
        matrixSetColor(255, 0, 0);
        break;

    case SAISIE_CODE:
        Serial.println("État : SAISIE_CODE");
        turnOnLed(PIN_LED_RED);
        turnOnLed(PIN_LED_BLUE);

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