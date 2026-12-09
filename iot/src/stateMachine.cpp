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
#include "hardware/sensors.h"

#include "services/firestoreService.h"

CoffreState currentState = NON_ENREGISTRE;

String safeCode = "";
String acceptedBadgeUid = "";

bool codeErrorPending = false;
bool badgeValidationPending = false;
bool badgeErrorPending = false;

void stateMachineInit()
{
    currentState = NON_ENREGISTRE;
    safeCode = "";
    acceptedBadgeUid = "";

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
    bool detectedMotion = motionDetected();
    if (detectedMotion && currentState == FERME && !isAlertBlinking())
    {
        startMotionAlert();
        logEvent("MOUVEMENT");
    }

    switch (currentState)
    {
    case NON_ENREGISTRE:
        // Rien à updater dans cet état, on attend la configuration du coffre
        break;

    case OUVERT:
        if (buttonAPressed)
        {
            servoClose();
            logEvent("FERMETURE");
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
            acceptedBadgeUid = getCurrentBadgeUid();

            matrixSuccess();
            badgeValidationPending = true;
            resetBadgeValidation();
            break;

        case BADGE_UNKNOWN:
            logEvent("BADGE_INCONNU", getCurrentBadgeUid());

            matrixError();
            badgeErrorPending = true;
            resetBadgeValidation();
            break;

        case BADGE_REFUSED:
            logEvent("BADGE_REFUSE", getCurrentBadgeUid());

            matrixError();
            badgeErrorPending = true;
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
            logEvent("OUVERTURE", acceptedBadgeUid);

            acceptedBadgeUid = "";
            changeState(OUVERT);
            break;
        case CODE_MISMATCH:
            logEvent("CODE_ERRONE", acceptedBadgeUid);

            acceptedBadgeUid = "";
            matrixError();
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
    if (currentState == NON_ENREGISTRE)
    {
        return matrixAnimationComplete() && !isServoMoving();
    }

    bool isStableState = currentState == OUVERT || currentState == FERME;
    bool noPendingOperation = !badgeValidationPending && !badgeErrorPending && !codeErrorPending && !isBadgeValidationActive();

    return isStableState && matrixAnimationComplete() && !isServoMoving() && noPendingOperation;
}
