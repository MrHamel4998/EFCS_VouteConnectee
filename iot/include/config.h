// LEDs
// ESP32 GPIO ---> résistance –--> patte longue de la LED
// ESP32 GND ---> patte courte de la LED
#define PIN_LED_GREEN 27
#define PIN_LED_RED 14
#define PIN_LED_BLUE 12

// Servo moteur
// ESP32 5V ---> Fil rouge (+)
// ESP32 GND ---> Fil brun (-)
#define SERVO_PIN 13
#define SERVO_DURATION 330
#define SERVO_STOP_ANGLE 90
#define SERVO_OPEN_ANGLE 0
#define SERVO_CLOSE_ANGLE 180

// Écran TM1637
#define CLK_PIN 26
#define DIO_PIN 25
#define BRIGHTNESS 20

// Boutons
#define BUTTON_A_PIN 16
#define BUTTON_B_PIN 17
#define BUTTON_DEBOUNCE_TIME 30

// Matrix 8x8 WS2812B
#define MATRIX_PIN 33
#define MATRIX_BRIGHTNESS 20
#define MATRIX_BLINK_INTERVAL 300
#define MATRIX_BLINK_COUNT 3

// Capteurs de distance et de température
#define DHT_PIN 18
#define DHT_READ_INTERVAL 60000
#define DHT_TYPE DHT22
#define PIR_PIN 19

// NFC
#define NFC_SDA_PIN 21
#define NFC_SCL_PIN 22