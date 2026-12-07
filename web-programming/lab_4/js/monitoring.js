"use strict";

const noiseLevels = [
  42, 55, 61, 78, 83, 67, 49, 72, 91, 58, 64, 76,
  53, 47, 88, 69, 74, 82, 95, 51, 71, -1, 85, 63,
  79, 39, 141, 86
];

const warningLevel = 70;
const criticalLevel = 85;
const minValidLevel = 30;
const maxValidLevel = 130;

// 1. Arrow functions (1 parameter and multiple parameters)
const formatDb = value => `${value} dB`;
const isAboveThreshold = (value, threshold) => value > threshold;

// 2. Function Declarations (hoisted, reusable calculation helpers)
function isValidLevel(level, min, max) {
  return typeof level === "number" && Number.isFinite(level) && level >= min && level <= max;
}

function calculateAverage(levels, min, max) {
  let sum = 0;
  let validCount = 0;

  for (const level of levels) {
    if (!isValidLevel(level, min, max)) {
      continue;
    }
    sum += level;
    validCount += 1;
  }

  if (validCount === 0) {
    return null;
  }
  return sum / validCount;
}

function findMinimum(levels, min, max) {
  let minimum = null;

  for (const level of levels) {
    if (!isValidLevel(level, min, max)) {
      continue;
    }
    if (minimum === null || level < minimum) {
      minimum = level;
    }
  }

  return minimum;
}

function findMaximum(levels, min, max) {
  let maximum = null;

  for (const level of levels) {
    if (!isValidLevel(level, min, max)) {
      continue;
    }
    if (maximum === null || level > maximum) {
      maximum = level;
    }
  }

  return maximum;
}

// Loop with `for` and `break` to find the first critical value and its 1-based position
function findFirstCritical(levels, critical, min, max) {
  let result = null;
  for (let i = 0; i < levels.length; i += 1) {
    const level = levels[i];
    if (!isValidLevel(level, min, max)) {
      continue;
    }
    if (isAboveThreshold(level, critical)) {
      result = {
        value: level,
        index: i,
        position: i + 1
      };
      break;
    }
  }
  return result;
}

// Loop with `while` to detect 3 consecutive safe measurements after the first critical value
function findRecovery(levels, warning, critical, min, max) {
  const firstCritical = findFirstCritical(levels, critical, min, max);
  if (firstCritical === null) {
    return null;
  }

  let safeStreak = 0;
  let i = firstCritical.index + 1;

  while (i < levels.length) {
    const level = levels[i];
    if (isValidLevel(level, min, max) && level <= warning) {
      safeStreak += 1;
      if (safeStreak === 3) {
        return {
          value: level,
          position: i + 1
        };
      }
    } else {
      safeStreak = 0;
    }
    i += 1;
  }

  return null;
}

// Loop with `do...while` to find the first valid measurement (guarded against empty arrays)
function findFirstValid(levels, min, max) {
  if (levels.length === 0) {
    return null;
  }

  let i = 0;
  do {
    if (isValidLevel(levels[i], min, max)) {
      return {
        value: levels[i],
        position: i + 1
      };
    }
    i += 1;
  } while (i < levels.length);

  return null;
}

function collectInvalidEntries(levels, min, max) {
  const invalid = [];
  for (let i = 0; i < levels.length; i += 1) {
    if (!isValidLevel(levels[i], min, max)) {
      invalid.push({
        value: levels[i],
        position: i + 1
      });
    }
  }
  return invalid;
}

// 3. Function Expressions (passed as synchronous callback without invocation parentheses)
const classifyLevel = function (level, warning, critical) {
  if (level <= warning) {
    return "normal";
  }
  if (level <= critical) {
    return "warning";
  }
  return "critical";
};

const countByCategory = function (levels, warning, critical, min, max, classifierFn) {
  const counts = {
    valid: 0,
    invalid: 0,
    normal: 0,
    warning: 0,
    critical: 0
  };

  for (const level of levels) {
    if (!isValidLevel(level, min, max)) {
      counts.invalid += 1;
      continue;
    }

    counts.valid += 1;
    const category = classifierFn(level, warning, critical);
    counts[category] += 1;
  }

  return counts;
};

function buildMonitoringSummary(levels, warning, critical, min, max) {
  const counts = countByCategory(levels, warning, critical, min, max, classifyLevel);
  const average = calculateAverage(levels, min, max);
  const minimum = findMinimum(levels, min, max);
  const maximum = findMaximum(levels, min, max);
  const firstCritical = findFirstCritical(levels, critical, min, max);
  const recovery = findRecovery(levels, warning, critical, min, max);
  const firstValid = findFirstValid(levels, min, max);
  const invalidEntries = collectInvalidEntries(levels, min, max);

  return {
    total: levels.length,
    counts,
    average,
    minimum,
    maximum,
    firstCritical,
    recovery,
    firstValid,
    invalidEntries
  };
}

function printReport(summary, warning, critical) {
  const {
    total,
    counts,
    average,
    minimum,
    maximum,
    firstCritical,
    recovery,
    firstValid,
    invalidEntries
  } = summary;

  console.group("Акустична варта -- звіт моніторингу");
  console.log(`Пороги: попередження > ${formatDb(warning)}; критичний рівень > ${formatDb(critical)}`);
  console.log(`Усього вимірювань: ${total}`);
  console.log(`Коректних: ${counts.valid}`);
  console.log(`Некоректних: ${counts.invalid}`);

  console.table([
    { Категорія: "Без перевищення", Кількість: counts.normal },
    { Категорія: "Попередження", Кількість: counts.warning },
    { Категорія: "Критичні", Кількість: counts.critical }
  ]);

  console.log(`Середній рівень: ${average !== null ? `${average.toFixed(2)} dB` : "null"}`);
  console.log(`Мінімальний рівень: ${minimum !== null ? formatDb(minimum) : "null"}`);
  console.log(`Максимальний рівень: ${maximum !== null ? formatDb(maximum) : "null"}`);
  console.log(
    `Перше коректне вимірювання: ${
      firstValid !== null ? `${formatDb(firstValid.value)}, позиція ${firstValid.position}` : "не знайдено"
    }`
  );
  console.log(
    `Перше критичне вимірювання: ${
      firstCritical !== null ? `${formatDb(firstCritical.value)}, позиція ${firstCritical.position}` : "не знайдено"
    }`
  );
  console.log(
    `Відновлення -- три безпечні вимірювання поспіль: ${
      recovery !== null ? `позиція ${recovery.position} (${formatDb(recovery.value)})` : "не знайдено"
    }`
  );

  const exceededWarningCount = counts.warning + counts.critical;
  if (exceededWarningCount > 0) {
    console.warn(`Поріг ${formatDb(warning)} перевищено у ${exceededWarningCount} вимірюваннях.`);
  }

  if (invalidEntries.length > 0) {
    const details = invalidEntries.map(entry => `позиція ${entry.position} (${formatDb(entry.value)})`).join(", ");
    console.error(`Некоректні дані: ${details}.`);
  }

  const recoveryText =
    recovery !== null
      ? `стійке відновлення зафіксовано на позиції ${recovery.position}`
      : "після першого з них стійкого відновлення не виявлено";
  console.log(`Висновок: зафіксовано ${counts.critical} критичні вимірювання; ${recoveryText}.`);
  console.groupEnd();
}

const mainSummary = buildMonitoringSummary(noiseLevels, warningLevel, criticalLevel, minValidLevel, maxValidLevel);
printReport(mainSummary, warningLevel, criticalLevel);

// Additional verification on edge-case datasets without mutating noiseLevels
console.groupCollapsed("Перевірка граничних випадків (тестові набори)");
const edgeCases = [
  { name: "Порожній масив []", data: [] },
  { name: "Лише некоректні [-1, 141]", data: [-1, 141] },
  { name: "Межі класифікації [70, 85, 86]", data: [70, 85, 86] },
  { name: "Перервана та успішна серія відновлення", data: [90, 50, 55, 75, 45, 50, 60] }
];

for (const testCase of edgeCases) {
  const res = buildMonitoringSummary(testCase.data, warningLevel, criticalLevel, minValidLevel, maxValidLevel);
  console.log(testCase.name, {
    valid: res.counts.valid,
    avg: res.average,
    min: res.minimum,
    max: res.maximum,
    firstCritical: res.firstCritical,
    recovery: res.recovery
  });
}
console.groupEnd();
