#include <Arduino.h>
#include <Adafruit_PN532.h>
#include <Wire.h>
#include "hardware/nfc.h"
#include "config.h"

Adafruit_PN532 nfc(-1, -1);

static bool nfcReady = false;
static bool tagWasPresent = false;

static uint8_t readCount = 0;
static const uint8_t READINGS_BEFORE_REMOVAL = 3;

static String lastSeenUid = "";
static String currentUid = "";

void nfcInit()
{
    Wire.begin(NFC_SDA_PIN, NFC_SCL_PIN);
    nfc.begin();

    uint32_t versionData = nfc.getFirmwareVersion();
    if (!versionData)
    {
        Serial.println("PN532 introuvable !");
        while (true)
        {
            Serial.print(".");
            delay(1000);
        }
    }

    Serial.print("PN532 detecte, firmware v");
    Serial.print((versionData >> 16) & 0xFF);
    Serial.print('.');
    Serial.println((versionData >> 8) & 0xFF);

    nfc.SAMConfig();
    nfcReady = true;
}

/*
* Convertit un UID en une chaîne hexadécimale.
* @author OpenAI ChatGPT
* @param uid Le tableau d'octets représentant l'UID.
* @param uidLength La longueur de l'UID.
* @return Une chaîne hexadécimale représentant l'UID.
* (voir prompt ci-dessous)
*/
String uidToHex(uint8_t uid[], uint8_t uidLength)
{
    String result = "";

    for (uint8_t i = 0; i < uidLength; i++)
    {
        char hex[3];
        sprintf(hex, "%02X", uid[i]);
        result += hex;
    }

    return result;
}

bool readNfcUid()
{
    if (!nfcReady)
    {
        return false;
    }

    uint8_t uid[7];
    uint8_t uidLength;

    bool isTagPresent = nfc.readPassiveTargetID(
        PN532_MIFARE_ISO14443A,
        uid,
        &uidLength,
        100);

    if (isTagPresent)
    {
        currentUid = uidToHex(uid, uidLength);
        readCount = 0;
        tagWasPresent = true;
        return true;
    }
    else
    {
        readCount++;
        if (readCount >= READINGS_BEFORE_REMOVAL)
        {
            tagWasPresent = false;
            currentUid = "";
        }
        return false;
    }
}

String getNfcUid()
{
    return currentUid;
}

void clearNfcUid()
{
    currentUid = "";
}

/*
* Prompt : "Écris la fonction uidToHex en C++ qui convertit un UID (tableau d'octets)
* en une chaîne hexadécimale. La fonction prend en entrée un tableau d'octets représentant
* l'UID et sa longueur, et retourne une chaîne hexadécimale représentant l'UID. 
* Assure-toi que chaque octet est représenté par deux caractères hexadécimaux."
*/