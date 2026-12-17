#include <Wire.h>
#include <LiquidCrystal_I2C.h>
#include <Adafruit_INA219.h>
#include <SoftwareSerial.h>

LiquidCrystal_I2C lcd(0x27, 16, 2);
Adafruit_INA219 ina219;
SoftwareSerial btSerial(2, 3); // RX=D2 (HC-05 TXD), TX=D3 (via voltage divider to HC-05 RXD)

const int SWITCH_PIN = 4;
unsigned long lastTick = 0;
unsigned long seq = 0;
float totalWh = 0.0;

void setup() {
  Serial.begin(9600);
  btSerial.begin(9600);
  pinMode(SWITCH_PIN, INPUT_PULLUP);
  lcd.init();
  lcd.backlight();
  if (!ina219.begin()) {
    lcd.setCursor(0, 0);
    lcd.print("INA219 Error!");
  } else {
    lcd.setCursor(0, 0);
    lcd.print("ASIP Cycle Ready");
  }
}

void loop() {
  if (millis() - lastTick >= 1000) {
    lastTick = millis();
    seq++;
    bool active = (digitalRead(SWITCH_PIN) == LOW);
    float voltage = ina219.getBusVoltage_V();
    float currentA = ina219.getCurrent_mA() / 1000.0;
    if (currentA < 0) currentA = 0;
    float powerW = voltage * currentA;
    if (active) totalWh += (powerW / 3600.0);

    lcd.clear();
    lcd.setCursor(0, 0);
    lcd.print("V:"); lcd.print(voltage, 1);
    lcd.print(" I:"); lcd.print(currentA * 1000, 0); lcd.print("mA");
    lcd.setCursor(0, 1);
    lcd.print("P:"); lcd.print(powerW, 1);
    lcd.print("W "); lcd.print(active ? "ON" : "OFF");

    String json = "{\"machine_id\":\"ASIP-001\",\"sequence_number\":" + String(seq) +
                  ",\"voltage_v\":" + String(voltage, 2) +
                  ",\"current_a\":" + String(currentA, 3) +
                  ",\"power_w\":" + String(powerW, 2) + "}";
    Serial.println(json);
    btSerial.println(json);
  }
}
