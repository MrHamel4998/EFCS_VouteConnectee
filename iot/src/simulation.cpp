
#include "simulation.h"

#include "stateMachine.h"
#include "managers/badgeManager.h"

// Tampon pour recevoir les commandes série
String commandBuffer = "";

struct SimulatedBadge
{
    String uid;
    BadgeResult result;
};

SimulatedBadge testBadges[] = {
    {"3503F806", BADGE_AUTHORIZED},
    {"F4D52607", BADGE_REFUSED}
};

const int BADGE_COUNT = sizeof(testBadges) / sizeof(testBadges[0]);

// Affiche les commandes disponibles
void showHelp()
{
    Serial.println("\n===== SIMULATION FIREBASE =====");
    Serial.println("config 1234     : Configure le coffre");
    Serial.println("badge ok        : Badge autorise");
    Serial.println("badge unknown   : Badge inconnu");
    Serial.println("badge refused   : Badge refuse");
    Serial.println("status          : Affiche l'etat du coffre");
    Serial.println("help            : Affiche cette aide");
    Serial.println("================================\n");
}

// Affiche l'etat actuel du coffre
void showStatus()
{
    Serial.print("Etat actuel : ");

    switch (getCurrentState())
    {
    case NON_ENREGISTRE:
        Serial.println("NON_ENREGISTRE");
        break;

    case OUVERT:
        Serial.println("OUVERT");
        break;

    case FERME:
        Serial.println("FERME");
        break;

    case SAISIE_CODE:
        Serial.println("SAISIE_CODE");
        break;
    }
}

// Simule la reception d'une commande Firebase
void processCommand(String command)
{
    command.trim();
    command.toLowerCase();

    if (command.length() == 0)
    {
        return;
    }

    Serial.println("\nCommande recue : " + command);

    // Afficher l'aide
    if (command == "help")
    {
        showHelp();
        return;
    }

    // Afficher l'etat
    if (command == "status")
    {
        showStatus();
        return;
    }

    // Simuler la reception de la configuration
    if (command.startsWith("config "))
    {
        String code = command.substring(7);
        code.trim();

        if (getCurrentState() != NON_ENREGISTRE)
        {
            Serial.println("Erreur : le coffre est deja configure.");
            return;
        }

        if (code.length() != 4)
        {
            Serial.println("Erreur : le code doit contenir 4 chiffres.");
            return;
        }

        for (int i = 0; i < code.length(); i++)
        {
            if (!isDigit(code.charAt(i)))
            {
                Serial.println("Erreur : le code doit contenir uniquement des chiffres.");
                return;
            }
        }

        setSafeConfiguration(code);

        Serial.println("Configuration simulee avec succes.");
        return;
    }

    // Simuler la validation d'un badge
    if (command.startsWith("badge "))
    {
        if (getCurrentState() != FERME)
        {
            Serial.println("Erreur : le coffre doit etre FERME pour valider un badge.");
            return;
        }

        String result = command.substring(6);
        result.trim();

        // Annuler toute validation precedente, notamment celle du NFC
        resetBadgeValidation();

        beginBadgeValidation("UID_SIMULATION");

        if (result == "ok")
        {
            setBadgeValidationResult(BADGE_AUTHORIZED);
            Serial.println("Simulation : badge autorise.");
        }
        else if (result == "unknown")
        {
            setBadgeValidationResult(BADGE_UNKNOWN);
            Serial.println("Simulation : badge inconnu.");
        }
        else if (result == "refused")
        {
            setBadgeValidationResult(BADGE_REFUSED);
            Serial.println("Simulation : badge refuse.");
        }
        else
        {
            resetBadgeValidation();
            Serial.println("Erreur : resultat de badge invalide.");
        }

        return;
    }

    Serial.println("Commande inconnue. Tape help pour voir les commandes.");
}

void simulationInit()
{
    commandBuffer = "";

    Serial.println("\nMode simulation active.");
    Serial.println("Firebase est remplace par des commandes serie.");

    showHelp();
}

void simulateBadgeValidation(String uid)
{
    resetBadgeValidation();

    beginBadgeValidation(uid);

    for (int i = 0; i < BADGE_COUNT; i++)
    {
        if (testBadges[i].uid == uid)
        {
            setBadgeValidationResult(testBadges[i].result);
            Serial.println("Badge trouve dans la simulation.");
            return;
        }
    }

    setBadgeValidationResult(BADGE_UNKNOWN);
    Serial.println("Badge inconnu dans la simulation.");
}

void simulationUpdate()
{
    while (Serial.available() > 0)
    {
        char received = Serial.read();

        if (received == '\n' || received == '\r')
        {
            if (commandBuffer.length() > 0)
            {
                processCommand(commandBuffer);
                commandBuffer = "";
            }
        }
        else
        {
            commandBuffer += received;
        }
    }
}
