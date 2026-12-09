#include <Arduino.h>
#include <Firebase_ESP_Client.h>

#include "services/firestoreService.h"
#include "services/firebaseService.h"
#include "services/wifiService.h"
#include "secrets.h"

struct QueuedEvent
{
    String type;
    String badgeUid;
    String timestamp;
};

const int MAX_EVENTS = 10;

static QueuedEvent eventQueue[MAX_EVENTS];
static int eventCount = 0;

void firestoreServiceInit()
{
    eventCount = 0;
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
        type.c_str()
    );
}

static void sendNextEvent()
{
    QueuedEvent& event = eventQueue[0];

    FirebaseJson content;

    content.set("fields/type/stringValue", event.type);
    content.set("fields/coffre/stringValue", ID_COFFRE);
    content.set("fields/horodatage/timestampValue", event.timestamp);

    if (event.badgeUid.length() > 0)
    {
        content.set("fields/badge/stringValue",event.badgeUid);
    }

    if (Firebase.Firestore.createDocument(
        &fbdo,
        FIREBASE_PROJECT_ID,
        "",
        "evenements",
        content.raw()
    ))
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

void firestoreServiceUpdate(bool isReady)
{
    if (!isReady || !Firebase.ready() || eventCount == 0)
        return;

    if (eventQueue[0].timestamp.isEmpty())
        return;

    sendNextEvent();
}