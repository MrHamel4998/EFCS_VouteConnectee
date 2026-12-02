// LEDs
// ESP32 GPIO ---> résistance –--> patte longue de la LED
// ESP32 GND ---> patte courte de la LED
#define PIN_LED_GREEN 0
#define PIN_LED_RED 0
#define PIN_LED_BLUE 0

// Servo moteur
// ESP32 5V ---> Fil rouge (+)
// ESP32 GND ---> Fil brun (-)
#define SERVO_PIN 0
#define SERVO_DURATION 333
#define SERVO_STOP_ANGLE 90
#define SERVO_OPEN_ANGLE 0
#define SERVO_CLOSE_ANGLE 180

// Écran TM1637
#define CLK_PIN 0
#define DIO_PIN 0
#define BRIGHTNESS 20

// Boutons
#define BUTTON_A_PIN 25
#define BUTTON_B_PIN 26
#define BUTTON_DEBOUNCE_TIME 30

// Matrix 8x8 WS2812B
#define MATRIX_PIN 27
#define MATRIX_BRIGHTNESS 20
#define MATRIX_BLINK_INTERVAL 300
#define MATRIX_BLINK_COUNT 3

// Capteurs de distance et de température
#define DHT_PIN 0
#define DHT_READ_INTERVAL 2000
#define DHT_TYPE DHT22
#define PIR_PIN 0

// NFC
#define NFC_SDA_PIN 21
#define NFC_SCL_PIN 22