"use strict";

const sensors = [
  {
    id: "NS-01",
    district: "Галицький",
    location: "просп. Свободи, 14",
    noiseLevel: 52,
    status: "normal"
  },
  {
    id: "NS-02",
    district: "Франківський",
    location: "вул. Наукова, 8",
    noiseLevel: 68,
    status: "warning"
  },
  {
    id: "NS-03",
    district: "Шевченківський",
    location: "просп. Чорновола, 21",
    noiseLevel: 83,
    status: "critical"
  },
  {
    id: "NS-04",
    district: "Галицький",
    location: "вул. Городоцька, 15",
    noiseLevel: 79,
    status: "critical"
  },
  {
    id: "NS-05",
    district: "Сихівський",
    location: "вул. Зелена, 102",
    noiseLevel: 49,
    status: "normal"
  },
  {
    id: "NS-06",
    district: "Личаківський",
    location: "вул. Пасічна, 30",
    noiseLevel: 71,
    status: "warning"
  }
];

const sensorList = document.querySelector(".sensor-list");
const districtFilter = document.querySelector("#district-filter");
const criticalFilter = document.querySelector("#critical-filter");

function createSensorCard(sensor) {
  const card = document.createElement("article");
  card.classList.add("card", "sensor-card", `sensor-card--${sensor.status}`);

  const header = document.createElement("div");
  header.className = "sensor-card__header";

  const title = document.createElement("h3");
  title.className = "sensor-card__id";
  title.textContent = sensor.id;

  const badge = document.createElement("span");
  badge.className = `sensor-badge sensor-badge--${sensor.status}`;
  badge.textContent = sensor.status;

  header.append(title, badge);

  const district = document.createElement("p");
  district.className = "sensor-card__meta";
  district.textContent = `Район: ${sensor.district}`;

  const location = document.createElement("p");
  location.className = "sensor-card__meta";
  location.textContent = `Локація: ${sensor.location}`;

  const level = document.createElement("p");
  level.className = "sensor-card__level";
  level.textContent = `Рівень шуму: ${sensor.noiseLevel} дБ`;

  const statusText = document.createElement("p");
  statusText.className = "sensor-card__meta";
  statusText.textContent = `Статус: ${sensor.status}`;

  card.append(header, district, location, level, statusText);
  return card;
}

function renderSensors(sensorArray) {
  sensorList.replaceChildren();
  sensorArray.forEach((sensor) => {
    const card = createSensorCard(sensor);
    sensorList.append(card);
  });
}

function applyFilters() {
  const selectedDistrict = districtFilter.value;
  const criticalOnly = criticalFilter.checked;

  const filteredSensors = sensors.filter((sensor) => {
    const matchesDistrict =
      selectedDistrict === "all" ||
      sensor.district === selectedDistrict;
    const matchesStatus =
      !criticalOnly ||
      sensor.status === "critical";

    return matchesDistrict && matchesStatus;
  });

  renderSensors(filteredSensors);
}

districtFilter.addEventListener("change", applyFilters);
criticalFilter.addEventListener("change", applyFilters);

renderSensors(sensors);
