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

bool codeErrorPending = false;
bool badgeValidationPending = false;
bool badgeErrorPending = false;

void stateMachineInit()
{
    currentState = NON_ENREGISTRE;
    safeCode = "";

    badgeValidationPending = false;
    codeErrorPending = false;
    badgeErrorPending = false;

    ledsAllOff();
    matrixClear();

    codeManagerInit();
    badgeManagerInit();

    displayShowBlank();
}

void stateMachineUpdate()
{
    switch (currentState)
    {
    case NON_ENREGISTRE:
        // Rien à updater dans cet état, on attend la configuration du coffre
        break;

    case OUVERT:
        if (buttonAPressed)
        {
            servoClose();
            // TODO: Enregistrer FERMETURE dans Firestore
            changeState(FERME);
        }
        break;

    case FERME:
        if (badgeErrorPending)
        {
            if (matrixAnimationComplete())
            {
                badgeErrorPending = false;
            }

            break;
        }

        if (badgeValidationPending)
        {
            if (matrixAnimationComplete())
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
            clearNfcUid();
        }

        switch (getBadgeValidationResult())
        {
        case BADGE_PENDING:
            break;

        case BADGE_AUTHORIZED:
            matrixSuccess();
            badgeValidationPending = true;
            resetBadgeValidation();
            break;

        case BADGE_UNKNOWN:
            matrixError();
            badgeErrorPending = true;
            // TODO: Enregistrer le badge inconnu dans Firestore
            resetBadgeValidation();
            break;

        case BADGE_REFUSED:
            matrixError();
            badgeErrorPending = true;
            // TODO: Enregistrer le badge refusé dans Firestore
            resetBadgeValidation();
            break;
        }

        break;

    case SAISIE_CODE:
        if (codeErrorPending)
        {
            if (matrixAnimationComplete())
            {
                codeErrorPending = false;
                changeState(FERME);
            }

            break;
        }

        switch (updateCodeEntry())
        {
        case CODE_IN_PROGRESS:
            break;

        case CODE_MATCH:
            servoOpen();
            // TODO: Enregistrer OUVERTURE dans Firestore
            changeState(OUVERT);
            break;
        case CODE_MISMATCH:
            matrixError();
            // TODO: Enregistrer CODE_ERRONE dans Firestore
            codeErrorPending = true;
            break;
        case CODE_TIMEOUT:
            changeState(FERME);
            break;
        }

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

    if (newState != FERME)
    {
        badgeValidationPending = false;
        badgeErrorPending = false;
    }

    if (newState != SAISIE_CODE)
    {
        codeErrorPending = false;
    }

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

bool isReadyForFirebase()
{
    bool isStableState = currentState == OUVERT || currentState == FERME;

    bool isMatrixReady = matrixAnimationComplete();

    bool isServoReady = !isServoMoving();

    bool noPendingAnimation = !badgeValidationPending && !badgeErrorPending && !codeErrorPending;

    return isStableState && isMatrixReady && isServoReady && noPendingAnimation;
}