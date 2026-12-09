# Voûte connectée (rédigé par IA)

Épreuve finale – Développement mobile et objets connectés (420-W50-SF).

Le système simule une voûte de coffres-forts. Il se compose de trois acteurs :

- un **montage IoT** construit autour d'un ESP32, qui joue le rôle d'un coffre-fort (servomoteur comme verrou, lecteur NFC, saisie d'un code, capteurs de température et de mouvement) ;
- une **application mobile** React Native (Expo), le poste du gestionnaire : coffres, badges et journal des événements ;
- une base de données **Cloud Firestore** (Firebase), seul point de rencontre entre les deux.

Le montage et l'application ne communiquent jamais directement. Chaque collection est écrite d'un seul côté :

| Écrit par | Collections |
|---|---|
| Application | `coffres`, `badges`, `users` |
| Montage | `evenements`, `mesures` |

## Équipe

| Membre | Rôle |
|---|---|
| Charles H. | IoT |
| Thomas Langlois | Mobile |

## Dépôt Git

<https://github.com/MrHamel4998/EFCS_VouteConnectee>

```
EFCS_VouteConnectee/
├── iot/       Projet PlatformIO du montage (ESP32)
└── mobile/    Application Expo (React Native)
```

Les fichiers secrets ne sont jamais versés dans le dépôt : `.gitignore` exclut notamment `.pio/`, `node_modules/`, `.env` et `secrets.h`.

---

## Configuration de Firebase

Un seul projet Firebase est partagé par le montage et l'application.

### Authentication

Activer les deux fournisseurs :

- **Adresse courriel/Mot de passe** : les utilisateurs de l'application ;
- **Anonyme** : le montage.

### Firestore : index composites

Les requêtes qui combinent un filtre `where` et un tri `orderBy` sur des champs différents exigent un index composite (onglet **Index** de Firestore). Le message d'erreur affiché dans le terminal d'Expo contient aussi un lien qui crée l'index manquant.

| Collection | Champs | Utilisé par |
|---|---|---|
| `mesures` | `coffre` ↑, `horodatage` ↓ | Dernière température, 20 dernières mesures |
| `evenements` | `coffre` ↑, `type` ↑, `horodatage` ↓ | État ouvert/fermé d'un coffre, Journal filtré par coffre et type |
| `evenements` | `type` ↑, `horodatage` ↓ | Badges inconnus, Journal filtré par type |
| `evenements` | `coffre` ↑, `horodatage` ↓ | Journal filtré par coffre |

(↑ croissant, ↓ décroissant)

### Modèle de données

| Collection / document | Champs |
|---|---|
| `coffres/{idCoffre}` | `nom` (string), `code` (string de 4 chiffres), `tempMin`, `tempMax` (number), `dateCreation` (timestamp) |
| `badges/{uid}` | `nom` (string), `coffres` (array de string), `actif` (boolean) |
| `evenements/{auto}` | `type` (string), `coffre` (string), `badge` (string, si l'événement implique un badge), `horodatage` (timestamp) |
| `mesures/{auto}` | `coffre` (string), `temperature` (number), `horodatage` (timestamp) |
| `users/{uid}` | `firstName`, `lastName`, `email` (string) |

Types d'événements : `OUVERTURE`, `FERMETURE`, `BADGE_INCONNU`, `BADGE_REFUSE`, `CODE_ERRONE`, `TEMP_ALERTE`, `MOUVEMENT`.

---

## IoT

### Matériel

- Carte ESP32 (ESPDuino-32)
- Module NFC PN532 (I2C), avec sa carte blanche et son tag bleu
- Afficheur 4 chiffres TM1637
- Boutons-poussoirs A et B
- Matrice lumineuse 8x8 RGB WS2812B (luminosité limitée)
- Servomoteur (alimenté en 5 V)
- DEL verte, rouge et bleue, avec résistances
- Capteur de température DHT22
- Détecteur de mouvement PIR HC-SR501 (environ une minute de stabilisation au démarrage)

### Broches utilisées

Les broches sont définies dans `iot/include/config.h`.

| Composant | Broche(s) ESP32 |
|---|---|
| DEL verte | GPIO 27 |
| DEL rouge | GPIO 14 |
| DEL bleue | GPIO 12 |
| Servomoteur (signal) | GPIO 13 (alimentation 5 V et GND) |
| Afficheur TM1637 | CLK : GPIO 26, DIO : GPIO 25 |
| Bouton A | GPIO 16 |
| Bouton B | GPIO 17 |
| Matrice 8x8 WS2812B | GPIO 33 |
| Capteur de température DHT22 | GPIO 18 |
| Détecteur de mouvement PIR | GPIO 19 |
| Lecteur NFC PN532 (I2C) | SDA : GPIO 21, SCL : GPIO 22 |

Les DEL sont branchées ainsi : GPIO → résistance → patte longue de la DEL, et patte courte → GND.

### Bibliothèques

Les bibliothèques sont incluses dans le dépôt, dans `iot/lib/` : aucune installation supplémentaire n'est nécessaire.

| Bibliothèque | Utilisation |
|---|---|
| Firebase-ESP-Client | Authentification anonyme et accès à Firestore |
| Adafruit-PN532 (+ Adafruit_BusIO) | Lecteur NFC |
| TM1637 | Afficheur 4 chiffres |
| Adafruit_NeoPixel, Adafruit_NeoMatrix, Adafruit-GFX-Library | Matrice 8x8 |
| DHT-sensor-library (+ Adafruit_Sensor) | Capteur de température DHT22 |
| ESP32Servo | Servomoteur |

### Configuration : `secrets.h`

Copier `iot/include/secrets.example.h` en `iot/include/secrets.h`, puis remplacer les valeurs fictives :

```cpp
// Wi-Fi
#define WIFI_SSID "nom_du_reseau"
#define WIFI_PASSWORD "mot_de_passe"

// Firebase (Paramètres du projet > Général)
#define FIREBASE_API_KEY "cle_api_web"
#define FIREBASE_PROJECT_ID "id_du_projet"

// Coffre : identifiant à saisir tel quel dans l'application
#define ID_COFFRE "coffre-alice"
```

`ID_COFFRE` doit être identique à l'identifiant saisi dans l'application lors de l'enregistrement du coffre.

### Lancement

1. Ouvrir le dossier `iot/` dans VS Code avec l'extension **PlatformIO**.
2. Créer `include/secrets.h` (voir ci-dessus).
3. Brancher l'ESP32, puis **Build** et **Upload** (environnement `esp32doit-devkit-v1`).
4. Ouvrir le **Serial Monitor** à **9600 bauds**.

Au démarrage, le coffre est ouvert. Tant que le document `coffres/{ID_COFFRE}` n'existe pas, il reste dans l'état `NON_ENREGISTRE` (afficheur `----`). Une fois le coffre enregistré dans l'application, le montage le découvre à sa mesure suivante (au plus 60 secondes) et la DEL bleue s'allume.

### Structure

```
iot/
├── platformio.ini            Configuration PlatformIO (carte esp32doit-devkit-v1)
├── include/
│   ├── config.h              Broches et réglages des composants
│   ├── secrets.example.h     Modèle de secrets.h (valeurs fictives)
│   ├── stateMachine.h        États du coffre : NON_ENREGISTRE, OUVERT, FERME, SAISIE_CODE
│   ├── hardware/             Déclarations des composants matériels
│   ├── managers/             Validation d'un badge et saisie du code
│   └── services/             Wi-Fi et heure, connexion Firebase, accès à Firestore
├── src/
│   ├── main.cpp              setup() et loop() : initialisation et mise à jour de chaque module
│   ├── stateMachine.cpp      Machine à états du coffre
│   ├── hardware/             Boutons, DEL, servomoteur, afficheur, matrice, capteurs, NFC
│   ├── managers/             badgeManager (badge autorisé, inconnu ou refusé), codeManager (saisie avec A et B)
│   └── services/             wifiService, firebaseService (authentification anonyme), firestoreService (configuration, badges, événements, mesures)
└── lib/                      Bibliothèques incluses dans le dépôt
```

---

## Mobile (tout le style est fait par IA)

### Fonctionnalités

- **Authentification** : inscription (courriel, mot de passe en double, prénom, nom, avatar) et connexion, persistées avec Firebase. L'URI de l'avatar est conservée dans AsyncStorage. Toute l'application est réservée aux utilisateurs connectés.
- **Coffres** : liste avec l'état (ouvert ou fermé, déduit du dernier événement) et la dernière température, mise en évidence si elle est hors limites ; ajout (avec validations), modification et détail avec les 20 dernières mesures.
- **Badges** : badges enregistrés et badges inconnus (tirés des événements `BADGE_INCONNU`, sans doublons) ; assignation, modification, désactivation et suppression.
- **Journal** : les 50 derniers événements, avec libellé, icône, coffre, personne et date, filtrables par coffre et par type.

Les listes sont chargées à l'affichage de l'écran et rechargées en les tirant vers le bas (pas d'écoute en temps réel).

### Bibliothèques

Les dépendances sont dans `mobile/package.json` et s'installent avec `npm install`.

| Bibliothèque | Utilisation |
|---|---|
| Expo SDK 58, Expo Router | Application et navigation (Stack et onglets) |
| firebase | Authentication et Firestore |
| @react-native-async-storage/async-storage | Persistance de la connexion et de l'avatar |
| expo-image-picker, @expo/react-native-action-sheet | Choix de l'avatar (galerie ou caméra) |
| @expo/vector-icons | Icônes |

### Configuration : `.env`

Créer `mobile/.env` (à côté de `package.json`) avec la configuration de l'application web du projet Firebase (**Paramètres du projet > Vos applications**), sans guillemets :

```
EXPO_PUBLIC_FIREBASE_API_KEY=...
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=...
EXPO_PUBLIC_FIREBASE_PROJECT_ID=...
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=...
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
EXPO_PUBLIC_FIREBASE_APP_ID=...
```

### Lancement (Expo SDK 58)

Depuis le dossier `mobile/` :

```bash
npm install
npx expo start -c
```

Scanner le code QR avec **Expo Go** (version compatible avec le SDK 58), ou appuyer sur `a` pour un émulateur Android. Après une modification du `.env`, relancer avec `npx expo start -c`.

### Structure

```
mobile/src/
├── app/            Écrans (Expo Router : un fichier = une route)
│   ├── (auth)/     Onglets Coffres, Badges et Journal (utilisateur connecté)
│   ├── coffre/     Ajout, détail et modification d'un coffre
│   └── badge/      Assignation et modification d'un badge
├── api/            Accès à Firestore, regroupés hors des écrans
├── components/     Composants réutilisables
├── contexts/       Contexte d'authentification
├── hooks/          Hook useAuth
├── mappers/        Conversion des documents Firestore en objets de l'application
├── types/          Un type TypeScript par collection
├── utils/          Formats, validations et messages d'erreur
└── firebaseConfig.ts
```
