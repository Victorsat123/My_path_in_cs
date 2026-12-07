export class NoiseMeasurement {
  constructor(value, measuredAt = new Date()) {
    if (!NoiseMeasurement.isValidValue(value)) {
      throw new Error(`Некоректне значення вимірювання: ${value}`);
    }
    this.value = value;
    this.measuredAt = measuredAt instanceof Date ? measuredAt : new Date(measuredAt);
  }

  static isValidValue(value) {
    return typeof value === "number" && Number.isFinite(value) && value >= 0 && value <= 200;
  }

  isValid() {
    return NoiseMeasurement.isValidValue(this.value) && !Number.isNaN(this.measuredAt.getTime());
  }

  toString() {
    const time = this.measuredAt.toLocaleTimeString("uk-UA", {
      hour: "2-digit",
      minute: "2-digit"
    });
    return `${time} -> ${this.value} дБ`;
  }
}
