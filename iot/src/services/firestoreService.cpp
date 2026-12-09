#include <Arduino.h>
#include <Firebase_ESP_Client.h>

#include "services/firestoreService.h"
#include "services/firebaseService.h"
#include "services/wifiService.h"
#include "secrets.h"
#include "hardware/sensors.h"
#include "managers/badgeManager.h"
#include "stateMachine.h"


struct QueuedEvent
{
    String type;
    String badgeUid;
    String timestamp;
};

const int MAX_EVENTS = 10;
const unsigned long FIRESTORE_REQUEST_INTERVAL = 3000;
const unsigned long CONFIGURATION_INTERVAL = 60000;

QueuedEvent eventQueue[MAX_EVENTS];
int eventCount = 0;

unsigned long lastFirestoreRequestTime = 0;
bool hasAttemptedRequest = false;
unsigned long lastConfigurationReadTime = 0;
bool hasAttemptedConfigurationRead = false;
String lastConfigurationUpdateTime = "";

void firestoreServiceInit()
{
    eventCount = 0;
    hasAttemptedRequest = false;

    lastConfigurationReadTime = 0;
    hasAttemptedConfigurationRead = false;

    Serial.println("Service Firestore initialisés.");
}

void logEvent(String type, String badgeUid)
{
    if (eventCount >= MAX_EVENTS)
    {
        Serial.println("File d'attente pleine!");
        return;
    }

    eventQueue[eventCount].type = type;
    eventQueue[eventCount].badgeUid = badgeUid;
    eventQueue[eventCount].timestamp = getCurrentTimestamp();

    eventCount++;

    Serial.printf(
        "Evenement ajoute : %s\n",
        type.c_str());
}

static void sendNextEvent()
{
    QueuedEvent &event = eventQueue[0];

    FirebaseJson content;

    content.set("fields/type/stringValue", event.type);
    content.set("fields/coffre/stringValue", ID_COFFRE);
    content.set("fields/horodatage/timestampValue", event.timestamp);

    if (event.badgeUid.length() > 0)
    {
        content.set("fields/badge/stringValue", event.badgeUid);
    }

    if (Firebase.Firestore.createDocument(
            &fbdo,
            FIREBASE_PROJECT_ID,
            "",
            "evenements",
            content.raw()))
    {
        Serial.println("Evenement enregistre.");

        for (int i = 0; i < eventCount - 1; i++)
        {
            eventQueue[i] = eventQueue[i + 1];
        }

        eventCount--;
    }
    else
    {
        Serial.println(fbdo.errorReason());
    }
}

// https://firebase.google.com/docs/firestore/query-data/get-data?hl=fr
static bool readTemperatureLimit(FirebaseJson &response, const char *fieldName, int &value)
{
    FirebaseJsonData result;
    String path = "fields/";
    path += fieldName;
    path += "/integerValue";

    if (response.get(result, path) && result.success)
    {
        value = result.intValue;
        return true;
    }

    path = "fields/";
    path += fieldName;
    path += "/doubleValue";

    if (response.get(result, path) && result.success)
    {
        value = static_cast<int>(result.doubleValue);
        return true;
    }

    return false;
}

void firestoreServiceUpdate(bool isReady)
{

    if (isTemperatureAlertPending())
    {
        logEvent("TEMP_ALERTE");
    }

    if (!isReady || !firebaseServiceReady())
    {
        return;
    }

    // Lecture de la température et de la configuration chaque minute.
    if (!hasAttemptedConfigurationRead ||
        millis() - lastConfigurationReadTime >= CONFIGURATION_INTERVAL)
    {
        lastConfigurationReadTime = millis();
        hasAttemptedConfigurationRead = true;

        saveTemperatureMeasurement();
        readSafeConfiguration();
        return;
    }

    if (eventCount == 0)
    {
        return;
    }

    if (eventQueue[0].timestamp.isEmpty())
    {
        eventQueue[0].timestamp = getCurrentTimestamp();

        if (eventQueue[0].timestamp.isEmpty())
        {
            Serial.println("Impossible de récupérer l'horodatage actuel.");
            return;
        }
    }

    if (hasAttemptedRequest && millis() - lastFirestoreRequestTime < FIRESTORE_REQUEST_INTERVAL)
    {
        return;
    }

    lastFirestoreRequestTime = millis();
    hasAttemptedRequest = true;

    sendNextEvent();
}

void readSafeConfiguration()
{
    if (!firebaseServiceReady())
    {
        return;
    }

    FirebaseJson response;

    if (Firebase.Firestore.getDocument(
            &fbdo,
            FIREBASE_PROJECT_ID,
            "",
            ("coffres/" + String(ID_COFFRE)).c_str(),
            ""))
    {
        if (!response.setJsonData(fbdo.payload()))
        {
            Serial.println("Erreur : réponse Firestore JSON invalide.");
            return;
        }

        FirebaseJsonData result;

        if (!response.get(result, "fields/code/stringValue") || !result.success)
        {
            Serial.println("Erreur : champ code absent de la configuration Firestore.");
            return;
        }
        String code = result.stringValue;

        int tempMin;
        if (!readTemperatureLimit(response, "tempMin", tempMin))
        {
            Serial.println("Erreur : champ tempMin absent ou invalide dans la configuration Firestore.");
            return;
        }

        int tempMax;
        if (!readTemperatureLimit(response, "tempMax", tempMax))
        {
            Serial.println("Erreur : champ tempMax absent ou invalide dans la configuration Firestore.");
            return;
        }

        if (response.get(result, "updateTime") && result.success)
        {
            if (lastConfigurationUpdateTime.length() > 0 &&
                result.stringValue != lastConfigurationUpdateTime)
            {
                Serial.println("Nouvelle mise à jour de la configuration détectée.");
            }

            lastConfigurationUpdateTime = result.stringValue;
        }

        Serial.println("Configuration recue.");

        setTemperatureLimits(tempMin, tempMax);
        setSafeConfiguration(code);
    }
    else
    {
        Serial.printf(
            "Erreur de lecture : %s\n",
            fbdo.errorReason().c_str());
    }
}

void validateBadge(String uid)
{
    if (!firebaseServiceReady())
    {
        setBadgeValidationResult(BADGE_REFUSED);
        return;
    }

    FirebaseJson response;

    String documentPath = "badges/" + uid;

    if (!Firebase.Firestore.getDocument(
            &fbdo,
            FIREBASE_PROJECT_ID,
            "",
            documentPath.c_str(),
            ""))
    {
        setBadgeValidationResult(BADGE_UNKNOWN);

        Serial.println("Badge introuvable.");
        return;
    }

    if (!response.setJsonData(fbdo.payload()))
    {
        setBadgeValidationResult(BADGE_UNKNOWN);
        Serial.println("Erreur : réponse Firestore du badge JSON invalide.");
        return;
    }

    FirebaseJsonData result;

    if (!response.get(result, "fields/actif/booleanValue") ||
        !result.success ||
        result.typeNum != FirebaseJson::JSON_BOOL)
    {
        setBadgeValidationResult(BADGE_UNKNOWN);
        Serial.println("Erreur : champ actif absent ou invalide dans le badge Firestore.");
        return;
    }

    bool isActive = result.boolValue;

    if (!isActive)
    {
        setBadgeValidationResult(BADGE_REFUSED);
        Serial.println("Badge refusé.");
        return;
    }

    FirebaseJsonArray coffreArray;
    if (!response.get(result, "fields/coffres/arrayValue/values") ||
        !result.getArray(coffreArray))
    {
        setBadgeValidationResult(BADGE_UNKNOWN);
        Serial.println("Badge refusé : liste des coffres invalide.");
        return;
    }

    bool hasAccess = false;

    for (size_t i = 0; i < coffreArray.size(); i++)
    {
        FirebaseJsonData coffre;

        if (!coffreArray.get(coffre, i) || !coffre.success)
        {
            continue;
        }

        String coffreId;

        if (coffre.typeNum == FirebaseJson::JSON_STRING)
        {
            coffreId = coffre.stringValue;
        }
        else if (coffre.typeNum == FirebaseJson::JSON_OBJECT)
        {
            FirebaseJson coffreObject;
            FirebaseJsonData coffreIdResult;

            if (!coffre.getJSON(coffreObject) ||
                !coffreObject.get(coffreIdResult, "stringValue") ||
                !coffreIdResult.success ||
                coffreIdResult.typeNum != FirebaseJson::JSON_STRING)
            {
                continue;
            }

            coffreId = coffreIdResult.stringValue;
        }
        else
        {
            continue;
        }

        if (coffreId == ID_COFFRE)
        {
            hasAccess = true;
            break;
        }
    }

    if (hasAccess)
    {
        setBadgeValidationResult(BADGE_AUTHORIZED);
        Serial.println("Badge autorisé.");
    }
    else
    {
        setBadgeValidationResult(BADGE_REFUSED);
        Serial.println("Badge non autorisé pour ce coffre.");
    }
}

void saveTemperatureMeasurement()
{
    float temperature = getTemperature();

    if (isnan(temperature))
    {
        Serial.println("Temperature invalide.");
        return;
    }

    String timestamp = getCurrentTimestamp();

    if (timestamp.isEmpty())
    {
        Serial.println("Horodatage indisponible.");
        return;
    }

    FirebaseJson content;

    content.set("fields/coffre/stringValue", ID_COFFRE);
    content.set("fields/temperature/doubleValue", temperature);
    content.set("fields/horodatage/timestampValue", timestamp);

    if (Firebase.Firestore.createDocument(
            &fbdo,
            FIREBASE_PROJECT_ID,
            "",
            "mesures",
            content.raw()))
    {
        Serial.printf("Temperature enregistree : %.1f C\n", temperature);
    }
    else
    {
        Serial.printf("Erreur mesure : %s\n", fbdo.errorReason().c_str());
    }
}