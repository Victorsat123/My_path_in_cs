# Лабораторна робота №5

**Проєктування системи класів у JavaScript**

## 1. Мета роботи

Навчитися переходити від набору окремих об'єктів і функцій до модульної об'єктно-орієнтованої моделі в JavaScript: виділяти сутності предметної області проєкту «Акустична варта», розподіляти відповідальність між класами, використовувати `constructor`, методи екземпляра (`prototype`), `static`-методи, композицію, наслідування (`extends` / `super()`) та централізувати бізнес-правила.

## 2. Що було реалізовано

- Розділено JavaScript на модулі (`<script type="module" src="./js/app.js">`):

| Клас / Модуль | Що моделює | Основні властивості | Основні методи | Взаємодія |
|---|---|---|---|---|
| `NoiseSensor` ([js/models/NoiseSensor.js](./js/models/NoiseSensor.js)) | Датчик шуму | `id`, `district`, `location`, `noiseLevel`, `measurements` | `getStatus()`, `updateNoiseLevel()`, `addMeasurement()`, `static isValidNoiseLevel()`, `static fromObject()` | `NoiseMeasurement`, `MonitoringSystem` |
| `NoiseMeasurement` ([js/models/NoiseMeasurement.js](./js/models/NoiseMeasurement.js)) | Одне вимірювання | `value`, `measuredAt` | `isValid()`, `toString()`, `static isValidValue()` | `NoiseSensor` |
| `MobileNoiseSensor` ([js/models/MobileNoiseSensor.js](./js/models/MobileNoiseSensor.js)) | Мобільний датчик | Успадковані + `batteryLevel` | `needsCharging()` | Наслідує `NoiseSensor` (`extends`, `super`) |
| `MonitoringSystem` ([js/services/MonitoringSystem.js](./js/services/MonitoringSystem.js)) | Колекція датчиків | `sensors` | `addSensor()`, `findSensorById()`, `getSensorsByDistrict()`, `getCriticalSensors()`, `getAverageNoiseLevel()` | `NoiseSensor` |

- Схема композиції та наслідування:

```text
MonitoringSystem ──> sensors: NoiseSensor[]
NoiseSensor      ──> measurements: NoiseMeasurement[]
MobileNoiseSensor extends NoiseSensor
```

- Бізнес-правило класифікації шуму централізовано в незмінному об'єкті `NOISE_LIMITS = Object.freeze({ normalMax: 55, warningMax: 70 })` (без дублювання чисел у DOM-коді).
- У [js/app.js](./js/app.js) виконано перетворення `sensorsData.map(NoiseSensor.fromObject)`, перевірено контрольні значення стартових даних (середній рівень `71.67 dB`), проведено експеримент із `prototype` та `Object.hasOwn()`, а також відображено картки сенсорів у DOM окремими функціями представлення `renderSensorCard()` і `renderSystem()`.

## 3. Результат роботи

![Результат виконання лабораторної роботи №5](./screenshot.png)

## 4. Висновок

У результаті виконання роботи логіку проєкту «Акустична варта» рефакторено в систему класів ES6 із чітким розмежуванням моделі предметної області, сервісу колекції та шару DOM-представлення, а також закріплено принципи роботи `prototype`, `static`, композиції та наслідування.
