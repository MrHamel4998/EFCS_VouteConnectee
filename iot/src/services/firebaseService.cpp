#include <Arduino.h>
#include <Firebase_ESP_Client.h>
#include <addons/TokenHelper.h>

#include "services/firebaseService.h"
#include "secrets.h"

FirebaseAuth auth;
FirebaseConfig config;
FirebaseData fbdo;

void firebaseServiceInit()
{
    config.api_key = FIREBASE_API_KEY;
    config.token_status_callback = tokenStatusCallback;

    auth.user.email = "";
    auth.user.password = "";

    if (Firebase.signUp(&config, &auth, "", ""))
    {
        Serial.println("Connexion à Firebase reussie.");
    }
    else
    {
        Serial.printf(
            "Connexion à Firebase echouée : %s\n",
            config.signer.signupError.message.c_str()
        );
    }

    Firebase.begin(&config, &auth);
    Firebase.reconnectWiFi(true);
}

bool firebaseServiceReady()
{
    return Firebase.ready();
}
