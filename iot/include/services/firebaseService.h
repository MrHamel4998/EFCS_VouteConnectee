#pragma once

#include <Firebase_ESP_Client.h>

extern FirebaseData fbdo; // Pour les opérations Firestore 

void firebaseServiceInit();
bool firebaseServiceReady();