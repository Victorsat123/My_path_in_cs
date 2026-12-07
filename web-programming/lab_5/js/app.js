import { NoiseMeasurement } from "./models/NoiseMeasurement.js";
import { NoiseSensor } from "./models/NoiseSensor.js";
import { MobileNoiseSensor } from "./models/MobileNoiseSensor.js";
import { MonitoringSystem } from "./services/MonitoringSystem.js";

const sensorsData = [
  {
    id: "NS-01",
    district: "Галицький",
    location: "просп. Свободи, 1",
    noiseLevel: 58
  },
  {
    id: "NS-02",
    district: "Франківський",
    location: "вул. Наукова, 10",
    noiseLevel: 74
  },
  {
    id: "NS-03",
    district: "Шевченківський",
    location: "просп. Чорновола, 20",
    noiseLevel: 83
  }
];

// 1. Transform plain objects into NoiseSensor instances using static factory method
const starterSensors = sensorsData.map(NoiseSensor.fromObject);

const system = new MonitoringSystem();
starterSensors.forEach(sensor => system.addSensor(sensor));

// Control verification for starter dataset (expected ~71.67 dB, 2 critical sensors)
console.group("ЛР №5: Контрольна перевірка стартових даних");
console.log("Статуси:", system.sensors.map(s => `${s.id}: ${s.getStatus()}`));
console.log("Середній рівень (стартові):", `${system.getAverageNoiseLevel().toFixed(2)} dB`);
console.log("Критичні сенсори:", system.getCriticalSensors().map(s => s.id));
console.groupEnd();

// 2. Prototype & own properties experiment
console.group("ЛР №5: Експеримент із prototype та власними властивостями");
const [sensorA, sensorB] = system.sensors;
console.log("sensorA.getStatus === sensorB.getStatus:", sensorA.getStatus === sensorB.getStatus);
console.log('Object.hasOwn(sensorA, "noiseLevel"):', Object.hasOwn(sensorA, "noiseLevel"));
console.log('Object.hasOwn(sensorA, "getStatus"):', Object.hasOwn(sensorA, "getStatus"));
console.groupEnd();

// 3. Demonstrate MobileNoiseSensor (extends + super) and NoiseMeasurement composition
const mobileSensor = new MobileNoiseSensor("MS-01", "Сихівський", "вул. Зелена, 102", 49, 18);
mobileSensor.addMeasurement(new NoiseMeasurement(52));
system.addSensor(mobileSensor);

console.group("ЛР №5: Композиція та наслідування");
console.log("Пошук NS-02:", system.findSensorById("NS-02"));
console.log("Сенсори Галицького району:", system.getSensorsByDistrict("Галицький"));
console.log("MS-01 історія вимірювань:", mobileSensor.measurements.map(m => m.toString()));
console.log("MS-01 потребує зарядки:", mobileSensor.needsCharging());
console.log("Загальний середній рівень:", `${system.getAverageNoiseLevel().toFixed(2)} dB`);
console.groupEnd();

// 4. Presentation layer (separate from domain models)
function renderSensorCard(sensor) {
  const status = sensor.getStatus();
  const card = document.createElement("article");
  card.classList.add("card", "sensor-card", `sensor-card--${status}`);

  const header = document.createElement("div");
  header.className = "sensor-card__header";

  const title = document.createElement("h3");
  title.className = "sensor-card__id";
  title.textContent = sensor.id;

  const badge = document.createElement("span");
  badge.className = `sensor-badge sensor-badge--${status}`;
  badge.textContent = status;

  header.append(title, badge);

  const district = document.createElement("p");
  district.className = "sensor-card__meta";
  district.textContent = `Район: ${sensor.district}`;

  const location = document.createElement("p");
  location.className = "sensor-card__meta";
  location.textContent = `Локація: ${sensor.location}`;

  const level = document.createElement("p");
  level.className = "sensor-card__level";
  level.innerHTML = `Рівень шуму: <strong>${sensor.noiseLevel} дБ</strong>`;

  card.append(header, district, location, level);

  if (sensor instanceof MobileNoiseSensor) {
    const battery = document.createElement("p");
    battery.className = "sensor-card__meta";
    battery.textContent = `Мобільний датчик · Заряд: ${sensor.batteryLevel}%${
      sensor.needsCharging() ? " (потрібна зарядка)" : ""
    }`;
    card.append(battery);
  }

  return card;
}

function renderSystem(monitoringSystem) {
  const summaryEl = document.querySelector("#system-summary");
  const containerEl = document.querySelector("#sensor-cards");
  if (!summaryEl || !containerEl) {
    return;
  }

  const totalCount = monitoringSystem.sensors.length;
  const criticalCount = monitoringSystem.getCriticalSensors().length;
  const averageLevel = monitoringSystem.getAverageNoiseLevel().toFixed(2);

  summaryEl.textContent = `Усього сенсорів: ${totalCount} · Критичних: ${criticalCount} · Середній рівень шуму: ${averageLevel} дБ`;

  const cards = monitoringSystem.sensors.map(renderSensorCard);
  containerEl.replaceChildren(...cards);
}

renderSystem(system);
