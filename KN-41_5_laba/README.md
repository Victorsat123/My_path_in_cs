[![Python Application CI](https://github.com/Victorsat123/My_path_in_cs/actions/workflows/python-app.yml/badge.svg)](https://github.com/Victorsat123/My_path_in_cs/actions/workflows/python-app.yml)
[![Manual Workflow](https://github.com/Victorsat123/My_path_in_cs/actions/workflows/manual.yml/badge.svg)](https://github.com/Victorsat123/My_path_in_cs/actions/workflows/manual.yml)
[![Scheduled Weekly Check](https://github.com/Victorsat123/My_path_in_cs/actions/workflows/scheduled.yml/badge.svg)](https://github.com/Victorsat123/My_path_in_cs/actions/workflows/scheduled.yml)
[![Coverage Check](https://github.com/Victorsat123/My_path_in_cs/actions/workflows/coverage.yml/badge.svg)](https://github.com/Victorsat123/My_path_in_cs/actions/workflows/coverage.yml)

# Звіт до роботи
## Тема: "Автоматизація за допомогою GitHub Actions: Workflows, ручний запуск, Cron, умови `if`, баджі та Codecov"
### Мета роботи: Опанувати створення та редагування CI/CD-пайплайнів у GitHub Actions за допомогою YAML-файлів у `.github/workflows/`, навчитися запускати Python-код і тести попередніх лабораторних робіт, налаштовувати тригери `push`, `workflow_dispatch` (із вхідними параметрами) та `schedule` (Cron), працювати з кількома `jobs`, умовними директивами `if:`, баджами статусів та інтеграцією покриття коду (Codecov).

---
### Виконання роботи
    ✅ Під час роботи виконано всі обов'язкові  та додаткове завдання з GitHub Actions: створено й перевірено 4 окремі workflow-файли (.github/workflows/python-app.yml, manual.yml, scheduled.yml, coverage.yml), налаштовано запуск коду й тестів попередніх лабораторних, параметризований ручний запуск, щотижневий Cron-розклад, умовне виконання кроків і job через if:, додано статус-баджі та інтеграцію з Codecov. ✅

---

### Структура створених файлів
- [`.github/workflows/python-app.yml`](../.github/workflows/python-app.yml) — базовий CI-пайплайн на основі шаблону `Python application`, доповнений запуском `KN-41_3_laba/app.py` та автотестами лабораторних №3–№5;
- [`.github/workflows/manual.yml`](../.github/workflows/manual.yml) — ручний запуск (`workflow_dispatch`) із вхідними параметрами `name` та `run_tests`, двома окремими `jobs` та умовними директивами `if:`;
- [`.github/workflows/scheduled.yml`](../.github/workflows/scheduled.yml) — запуск за розкладом `schedule` (`cron: "30 14 * * 3"` — щосереди о 14:30 UTC) + можливість разового ручного запуску;
- [`.github/workflows/coverage.yml`](../.github/workflows/coverage.yml) — перевірка branch coverage із порогом `--cov-fail-under=90`, артефактом `coverage.xml` та інтеграцією з `codecov/codecov-action@v4`;
- [`KN-41_5_laba/check_workflows.py`](check_workflows.py) та [`KN-41_5_laba/test_workflows.py`](test_workflows.py) — скрипт та 6 `pytest`-тестів, що автоматично перевіряють валідність YAML-структури, тригерів, `cron`, умов `if:` і посилань на файли лабораторних.

---

### Результати виконання Завдання №1 ( Шаблон `Python application` і запуск коду попередньої лабораторної)

На основі стандартного шаблону GitHub Actions **`Python application`** створено [`.github/workflows/python-app.yml`](../.github/workflows/python-app.yml) із детальними коментарями до кожного кроку:
1. `actions/checkout@v4` — клонує репозиторій на віртуальну машину `ubuntu-latest`.
2. `actions/setup-python@v5` — встановлює Python `3.12`.
3. `Install dependencies` — встановлює `pytest`, `pytest-cov`, `coverage`, `flask`, `pyyaml`.
4. ** `Run Python script from previous lab (KN-41_3_laba)`** — виконує Python-програму з попередньої лабораторної:
```yaml
      - name: Run Python script from previous lab (KN-41_3_laba)
        run: |
          python ./KN-41_3_laba/app.py
```
5. Запускає автотести `KN-41_3_laba`, `KN-41_4_laba` та `KN-41_5_laba` у відповідних робочих директоріях (`working-directory`).

`<< Код успішно виконаний >>`

---

### Результати виконання Завдання №2 ( Ручний запуск `workflow_dispatch`, кілька `jobs` та умови `if:`)

У [`.github/workflows/manual.yml`](../.github/workflows/manual.yml) налаштовано ручний тригер **`workflow_dispatch`** із двома вхідними параметрами (`name` зі значенням за замовчуванням `'Executer'` і булевий прапорець `run_tests`), **два окремі завдання (`jobs`)** та **умовні перевірки `if:`** як на рівні кроків, так і на рівні всього `job`:
```yaml
on:
  workflow_dispatch:
    inputs:
      name:
        description: "Ім'я користувача для привітання (Executer — пропустити персональне привітання)"
        default: "Executer"
        required: true
        type: string
      run_tests:
        description: "Запустити автотести лабораторної №3?"
        default: true
        required: false
        type: boolean

jobs:
  greet_and_info:
    name: Greeting & Python Info
    runs-on: ubuntu-latest
    steps:
      - name: Send personalized greeting
        if: ${{ inputs.name != 'Executer' }}
        env:
          USER_NAME: ${{ inputs.name }}
        run: echo "Hello, $USER_NAME! Welcome to GitHub Actions."

      - name: Default executor message
        if: ${{ inputs.name == 'Executer' }}
        run: echo "Running as default Executer (personalized greeting skipped)."

  run_lab_tests:
    name: Conditional Lab Tests Job
    runs-on: ubuntu-latest
    if: ${{ inputs.run_tests }}
```

- Якщо при ручному запуску залишити `name = "Executer"`, крок персонального привітання пропускається (`skipped`), а спрацьовує `Default executor message`.
- Якщо ввести власне ім'я (наприклад, `"Victor"`), виконується персональне привітання.
- Якщо перемкнути `run_tests = false`, увесь другий job `run_lab_tests` автоматично пропускається.

`<< Код успішно виконаний >>`

---

### Результати виконання Завдання №3 ( Запуск за розкладом Cron у `scheduled.yml`)

У [`.github/workflows/scheduled.yml`](../.github/workflows/scheduled.yml) задано власний розклад виконання на обраний день тижня та іншу годину (перевірено через [Crontab Guru](https://crontab.guru/#30_14_*_*_3)):
```yaml
on:
  schedule:
    # Щосереди о 14:30 UTC (16:30 за київським часом)
    - cron: "30 14 * * 3"
  workflow_dispatch:
```
Запуск 1 раз на тиждень (`30 14 * * 3`) мінімізує витрату безкоштовних хвилин GitHub Actions, а додатковий тригер `workflow_dispatch` дозволяє одноразово перевірити роботу вручну на вкладці **Actions**.

![Розшифровка Cron та матриця умов if](Pictures/03_cron_and_conditions.png)

`<< Код успішно виконаний >>`

---

### Результати виконання Завдання №4 ( Декілька Workflow у `.github/workflows/` та локальна валідація)

У каталозі `.github/workflows/` розміщено **4 окремі Workflow** із різними іменами та значеннями `name`:
1. `python-app.yml` → `Python Application CI (KN-41_5_laba)`
2. `manual.yml` → `Manual Workflow (KN-41_5_laba)`
3. `scheduled.yml` → `Scheduled Weekly Check (KN-41_5_laba)`
4. `coverage.yml` → `Coverage Check (KN-41_3_laba)` (вже успішно виконаний у GitHub Actions — [Run #1](https://github.com/Victorsat123/My_path_in_cs/actions/runs/46153155753), статус `completed / success` за 14 с).

![Огляд усіх 4 Workflow та реальний статус Run #1](Pictures/02_workflows_overview.png)

Локальна перевірка всіх 4 YAML-конфігурацій скриптом `check_workflows.py` та автотестами `pytest test_workflows.py -v` (**6 passed in 0.25s**):

![Локальна валідація workflow та pytest](Pictures/01_local_validation.png)

`<< Код успішно виконаний >>`

---

### Результати виконання Завдання №5 ( Баджі статусів та  інтеграція з Coverage / Codecov)

#### 5.1. Статус-баджі GitHub Actions
У перших рядках цього звіту `README.md` додано живі Markdown-баджі для всіх 4 workflow у форматі GitHub Actions (`Create status badge`):
```markdown
[![Python Application CI](https://github.com/Victorsat123/My_path_in_cs/actions/workflows/python-app.yml/badge.svg)](https://github.com/Victorsat123/My_path_in_cs/actions/workflows/python-app.yml)
[![Manual Workflow](https://github.com/Victorsat123/My_path_in_cs/actions/workflows/manual.yml/badge.svg)](https://github.com/Victorsat123/My_path_in_cs/actions/workflows/manual.yml)
[![Scheduled Weekly Check](https://github.com/Victorsat123/My_path_in_cs/actions/workflows/scheduled.yml/badge.svg)](https://github.com/Victorsat123/My_path_in_cs/actions/workflows/scheduled.yml)
[![Coverage Check](https://github.com/Victorsat123/My_path_in_cs/actions/workflows/coverage.yml/badge.svg)](https://github.com/Victorsat123/My_path_in_cs/actions/workflows/coverage.yml)
```

#### 5.2. Інтеграція з Coverage та Codecov (Додатково )
У [`.github/workflows/coverage.yml`](../.github/workflows/coverage.yml) до генерації `coverage.xml` та збереження артефакту додано крок відправки звіту в **Codecov**:
```yaml
      - name: Run tests with branch coverage and minimum threshold
        run: |
          pytest --cov=app --cov-branch --cov-report=term-missing --cov-report=xml --cov-fail-under=90 -v

      - name: Upload coverage XML artifact
        if: always()
        uses: actions/upload-artifact@v4
        with:
          name: coverage-xml-report
          path: KN-41_3_laba/coverage.xml

      - name: Upload Coverage to Codecov
        uses: codecov/codecov-action@v4
        with:
          files: KN-41_3_laba/coverage.xml
          fail_ci_if_error: false
```
Параметр `fail_ci_if_error: false` гарантує стабільність збірки до моменту підключення токена `CODECOV_TOKEN` у налаштуваннях репозиторію (`Settings -> Secrets and variables -> Actions`). Після авторизації на [codecov.io](https://about.codecov.io/) через GitHub можна також додати бадж Codecov:
```markdown
[![codecov](https://codecov.io/gh/Victorsat123/My_path_in_cs/branch/main/graph/badge.svg)](https://codecov.io/gh/Victorsat123/My_path_in_cs)
```

![Пайплайн CI, Coverage та Codecov](Pictures/04_ci_pipeline_and_codecov.png)

`<< Код успішно виконаний >>`

---

## Висновки:
- Опанував синтаксис і структуру GitHub Actions YAML-файлів у `.github/workflows/`, створивши 4 окремі workflow із різними тригерами (`push`, `pull_request`, `workflow_dispatch`, `schedule`).
- Налаштував автоматичний запуск Python-програми з попередньої лабораторної (`KN-41_3_laba/app.py`) та автотестів усіх лабораторних робіт (`KN-41_3_laba`, `KN-41_4_laba`, `KN-41_5_laba`) на хмарному runner `ubuntu-latest`.
- Навчився передавати вхідні параметри (`inputs`) при ручному запуску, організовувати кілька завдань (`jobs`) у межах одного workflow та керувати виконанням кроків і цілих job за допомогою директиви `if:`.
- Сконфігурував щотижневий запуск за розкладом Cron (`30 14 * * 3` — щосереди о 14:30 UTC) для ощадливого використання безкоштовних хвилин CI.
- Додав статус-баджі GitHub Actions до `README.md` та інтегрував генерацію XML-покриття (`coverage.xml`) із завантаженням артефакту та відправкою в Codecov.

---
