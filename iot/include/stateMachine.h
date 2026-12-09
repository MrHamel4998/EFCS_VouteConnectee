#pragma once
#include <Arduino.h>

enum CoffreState
{
    NON_ENREGISTRE,
    OUVERT,
    FERME,
    SAISIE_CODE
};

void stateMachineInit();
void stateMachineUpdate();

void changeState(CoffreState newState);
CoffreState getCurrentState();

void setSafeConfiguration(String code);

bool isReadyForFirebase();