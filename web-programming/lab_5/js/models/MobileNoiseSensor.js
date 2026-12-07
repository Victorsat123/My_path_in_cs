import { NoiseSensor } from "./NoiseSensor.js";

export class MobileNoiseSensor extends NoiseSensor {
  constructor(id, district, location, noiseLevel, batteryLevel = 100) {
    super(id, district, location, noiseLevel);
    if (typeof batteryLevel !== "number" || batteryLevel < 0 || batteryLevel > 100) {
      throw new Error(`Некоректний рівень заряду батареї: ${batteryLevel}`);
    }
    this.batteryLevel = batteryLevel;
  }

  needsCharging() {
    return this.batteryLevel <= 20;
  }
}
