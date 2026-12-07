import { NoiseMeasurement } from "./NoiseMeasurement.js";

export const NOISE_LIMITS = Object.freeze({
  normalMax: 55,
  warningMax: 70
});

export class NoiseSensor {
  constructor(id, district, location, noiseLevel) {
    if (!id || !district || !location) {
      throw new Error("Поля id, district та location є обов'язковими");
    }
    if (!NoiseSensor.isValidNoiseLevel(noiseLevel)) {
      throw new Error(`Некоректний початковий рівень шуму: ${noiseLevel}`);
    }

    this.id = id;
    this.district = district;
    this.location = location;
    this.noiseLevel = noiseLevel;
    this.measurements = [];
  }

  static isValidNoiseLevel(value) {
    return typeof value === "number" && Number.isFinite(value) && value >= 0 && value <= 200;
  }

  static fromObject(data) {
    if (!data || typeof data !== "object") {
      throw new Error("Очікується об'єкт із даними сенсора");
    }
    const { id, district, location, noiseLevel } = data;
    return new NoiseSensor(id, district, location, noiseLevel);
  }

  getStatus() {
    if (this.noiseLevel <= NOISE_LIMITS.normalMax) {
      return "normal";
    }
    if (this.noiseLevel <= NOISE_LIMITS.warningMax) {
      return "warning";
    }
    return "critical";
  }

  updateNoiseLevel(value) {
    if (!NoiseSensor.isValidNoiseLevel(value)) {
      throw new Error(`Недопустимий рівень шуму: ${value}`);
    }
    this.noiseLevel = value;
  }

  addMeasurement(measurement) {
    if (!(measurement instanceof NoiseMeasurement)) {
      throw new Error("Очікується об'єкт NoiseMeasurement");
    }
    if (!measurement.isValid()) {
      throw new Error("Вимірювання містить некоректні дані");
    }
    this.measurements.push(measurement);
    this.updateNoiseLevel(measurement.value);
  }
}
