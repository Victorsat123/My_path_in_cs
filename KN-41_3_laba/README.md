# Звіт до роботи
## Тема: "Покриття коду (Code Coverage): `coverage.py`, branch coverage, HTML/XML-звіти та CI"
### Мета роботи: Опанувати вимірювання покриття коду (покриття рядків і розгалужень) за допомогою `coverage` та `pytest-cov`, навчитися аналізувати пропущені рядки й гілки, налаштовувати `.coveragerc` і `pyproject.toml`, обґрунтовано застосовувати `pragma: no cover`, генерувати HTML/XML-звіти та контролювати поріг покриття в GitHub Actions CI.

---
### Виконання роботи
    ✅ Під час роботи виконано всі обов'язкові та додаткові  завдання з покриття коду: порівняно line і branch coverage, проведено окремі вимірювання для unittest і pytest, налаштовано .coveragerc, pyproject.toml, .gitignore, pragma: no cover, згенеровано HTML/XML-звіти та додано перевірку порогу покриття у GitHub Actions CI. ✅

---

### Встановлення інструментів та структура проєкту

Встановлення необхідних бібліотек у віртуальне середовище проєкту (`.venv`):
```bash
pip install coverage pytest pytest-cov
# або через Poetry (група dev):
poetry add --group dev coverage pytest pytest-cov
```

Створені файли лабораторної роботи у папці `KN-41_3_laba/`:
- `app.py` — модуль із класом `Figure`, властивістю `get_angles`, методом `__repr__` та точкою входу `main()`;
- `test_app.py` — набір модульних тестів на `pytest` (параметризація, перевірка винятків, fallback-гілка та перевірка очікуваних значень);
- `test_unittest.py` — набір модульних тестів на `unittest`;
- `.coveragerc` та `pyproject.toml` — налаштування меж вимірювання (`source`, `branch = true`, `omit`, `fail_under = 90`);
- `.gitignore` — виключення службових файлів (`__pycache__/`, `.coverage`, `htmlcov/`, `.pytest_cache/`);
- `coverage.xml` — згенерований XML-звіт у форматі Cobertura для CI-систем;
- `../.github/workflows/coverage.yml` — workflow GitHub Actions для автоматичної перевірки покриття з порогом `90%`.

---

### Результати виконання Завдання №1 ( Розгалуження: стан ДО і ПІСЛЯ додавання тестів)

#### 1.1. Стан ДО змін (тестується лише трикутник)
Спочатку у `test_app.py` був залишений єдиний тест `test_triangle_angles`, який перевіряв лише фігуру `"трикутник"`. Запуск:
```bash
coverage erase
coverage run -m pytest test_app.py -v
coverage report -m
```

Отриманий результат:
```text
Name     Stmts   Miss Branch BrPart  Cover   Missing
----------------------------------------------------
app.py      14      2      4      2    78%   13, 16
----------------------------------------------------
TOTAL       14      2      4      2    78%
```

![Покриття до додавання тестів](Pictures/01_before_triangle_only.png)

HTML-звіт (`htmlcov/app_py.html`) до розширення тестів наочно підсвічує червоним пропущені рядки та жовтим — частково пройдені розгалуження:

![HTML-звіт до змін](Pictures/05_htmlcov_before.png)

**Пояснення пропущених рядків і розгалужень до змін:**
- **Рядок `13` (`return 4`)** — не виконувався жодного разу, оскільки не було тестів для `"квадрат"` і `"прямокутник"`.
- **Рядок `16` (`return 0`)** — резервна гілка (fallback) для невідомого типу фігури не виконувалася.
- **Часткові гілки (`BrPart = 2` із `4`)**:
  - на рядку `12` (`if self.type in ["квадрат", "прямокутник"]:`) виконався лише перехід `False` (`12 -> 14`), а гілка `True` (`12 -> 13`) залишилася непокритою;
  - на рядку `14` (`if self.type == "трикутник":`) виконався лише перехід `True` (`14 -> 15`), а гілка `False` (`14 -> 16`) залишилася непокритою.

#### 1.2. Стан ПІСЛЯ додавання тестів для квадрата, прямокутника, трикутника та крайових випадків
До `test_app.py` додано параметризовані тести для всіх допустимих фігур (`квадрат`, `прямокутник`, `трикутник`), перевірку некоректної довжини (`0`, `-1`, `-10`), невалідних типів (`коло`, `ромб`, `трапеція`) і резервної гілки `return 0`.

| Етап вимірювання | `Stmts` | `Miss` | `Branch` | `BrPart` | `Cover` | `Missing` |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| **До змін** (лише трикутник) | 14 | 2 | 4 | 2 | **78%** | `13, 16` |
| **Після змін** (повний набір тестів) | 14 | 0 | 4 | 0 | **100%** | — |

`<< Код успішно виконаний >>`

---

### Результати виконання Завдання №2 ( Окремі запуски `unittest` і `pytest` +  поріг покриття `90%`)

#### 2.1. Окремі вимірювання для `unittest` і `pytest`
Перед кожним вимірюванням обов'язково виконується `coverage erase`, щоб очистити файл `.coverage` і не змішувати дані двох різних тестових наборів:
```bash
# Окремий запуск unittest
coverage erase
coverage run -m unittest discover -v
coverage report -m

# Окремий запуск pytest (test_app.py)
coverage erase
coverage run -m pytest test_app.py -v
coverage report -m
```

Обидва набори незалежно дали **100%** покриття рядків і розгалужень (`unittest`: 6 тестів `OK`, `pytest`: 11 тестів `PASSED`, у звіті лише `app.py` — `14 Stmts`, `0 Miss`, `4 Branch`, `0 BrPart`):

![Окремі запуски unittest та pytest](Pictures/02_unittest_and_pytest.png)

#### 2.2. Запуск через плагін `pytest-cov` із мінімальним порогом 90% ()
Встановлено мінімальний поріг покриття `90%` (у `.coveragerc`, `pyproject.toml` та через прапорець `--cov-fail-under=90`):
```bash
pytest --cov=app --cov-branch --cov-report=term-missing --cov-fail-under=90 -v
```

Результат (`17 passed in 0.12s`, `Required test coverage of 90% reached. Total coverage: 100.00%`):

![Запуск pytest-cov із порогом 90%](Pictures/03_pytest_cov_threshold.png)

`<< Код успішно виконаний >>`

---

### Результати виконання Завдання №3 ( Налаштування, межі вимірювання та `pragma: no cover` +  обґрунтування)

#### 3.1. Налаштування `.coveragerc` та `pyproject.toml`
Файл `.coveragerc` фіксує межі вимірювання так, щоб аналізувався лише робочий код (`app.py`), а тестові та службові файли автоматично виключалися зі звіту:
```ini
[run]
source = .
branch = true

[report]
skip_empty = true
omit =
    test_*.py
    */tests/*
    */__init__.py
    */.venv/*
fail_under = 90

[html]
directory = htmlcov
```
Аналогічні секції `[tool.coverage.run]`, `[tool.coverage.report]` та `[tool.coverage.html]` додано також у `pyproject.toml`. У всіх звітах вище видно, що `test_app.py` і `test_unittest.py` **не з'являються** в таблиці покриття — вимірюється виключно `app.py`.

#### 3.2. Вплив точки входу та `pragma: no cover` (ДО і ПІСЛЯ)
До `app.py` додано точку входу для демонстраційного запуску скрипта (`main()` та `if __name__ == "__main__":`) і метод `__repr__` для налагодження:
```python
    def __repr__(self) -> str:  # pragma: no cover
        return f"Figure(type={self.type!r}, length={self.length!r})"


def main() -> None:  # pragma: no cover
    for figure_type in Figure.FIGURES:
        figure = Figure(figure_type, 5)
        print(f"{figure.type}: {figure.get_angles} кутів")


if __name__ == "__main__":  # pragma: no cover
    main()
```

Порівняння результатів **ДО** і **ПІСЛЯ** додавання коментаря `# pragma: no cover`:

| Варіант | `Stmts` | `Miss` | `Branch` | `BrPart` | `Cover` | `Missing` | Статус порогу (`90%`) |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- | :--- |
| **Без `pragma: no cover`** | 22 | 5 | 8 | 1 | **73%** | `19, 23-25, 29` | ❌ `FAIL` (`73.33% < 90%`) |
| **З `# pragma: no cover`** | 14 | 0 | 4 | 0 | **100%** | — | ✅ `PASS` (`100.00% >= 90%`) |

![Порівняння до і після pragma: no cover](Pictures/04_pragma_before_after.png)

**🔥 Обґрунтування коректності виключень (`pragma: no cover`):**
1. **`if __name__ == "__main__":` та `main()`** — це точка входу CLI-скрипта, яка виконується лише при прямому запуску файлу (`python app.py`) і не містить бізнес-логіки розрахунків. При імпорті модуля тестами блок ніколи не виконується, тому штучно знижує показник покриття.
2. **`__repr__`** — допоміжний метод форматування рядка виключно для зручності налагодження в консолі/дебагері; він не використовується в алгоритмі обчислення кутів чи валідації даних. Його виключення не приховує помилок у ключовій логіці `Figure`.
3. **Коли `pragma: no cover` використовувати НЕ можна:** ніколи не слід позначати ним реальні умовні гілки бізнес-логіки (наприклад, `return 0` у `get_angles` чи обробку винятків), щоб штучно «накрутити» відсоток.

`<< Код успішно виконаний >>`

---

### Результати виконання Завдання №4 (⭐ HTML та XML-звіти +  GitHub Actions CI)

#### 4.1. Генерація HTML та XML-звітів
```bash
coverage html   # створює htmlcov/index.html та htmlcov/app_py.html
coverage xml    # створює coverage.xml (формат Cobertura)
```

Фінальний HTML-звіт (`htmlcov/app_py.html`) показує **100%** покриття бізнес-логіки (зелені рядки) та сірим кольором — коректно виключені рядки з `# pragma: no cover` (`8 excluded`):

![HTML-звіт після змін](Pictures/06_htmlcov_after.png)

Фрагмент згенерованого XML-звіту (`coverage.xml`):
```xml
<?xml version="1.0" ?>
<coverage version="7.17.5" lines-valid="14" lines-covered="14" line-rate="1"
          branches-valid="4" branches-covered="4" branch-rate="1" complexity="0">
    <packages>
        <package name="." line-rate="1" branch-rate="1" complexity="0">
            <classes>
                <class name="app.py" filename="app.py" line-rate="1" branch-rate="1">
                    <lines>
                        <line number="12" hits="1" branch="true" condition-coverage="100% (2/2)"/>
                        <line number="13" hits="1"/>
                        <line number="14" hits="1" branch="true" condition-coverage="100% (2/2)"/>
                        <line number="15" hits="1"/>
                        <line number="16" hits="1"/>
                    </lines>
                </class>
            </classes>
        </package>
    </packages>
</coverage>
```

#### 4.2. Перевірка покриття у GitHub Actions CI 
У корені репозиторію створено workflow [`.github/workflows/coverage.yml`](../.github/workflows/coverage.yml), який автоматично запускає тести при `push` / `pull_request` у `KN-41_3_laba`, генерує `coverage.xml`, завантажує його як артефакт і **повертає невдалий статус збірки**, якщо сумарне покриття нижче `90%`:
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
```

#### 4.3. Службові файли у `.gitignore`
До `KN-41_3_laba/.gitignore` додано службові директорії та кеш, які не повинні потрапляти до Git-комітів:
```gitignore
__pycache__/
*.pyc
.coverage
htmlcov/
.pytest_cache/
```

`<< Код успішно виконаний >>`

---

### Результати виконання Завдання №5 (Чого coverage не доводить)

#### 5.1. Експеримент: тест БЕЗ `assert`
Написано тест, який проходить усі гілки `get_angles`, але не перевіряє повернені значення:
```python
def test_get_angles_without_assert():
    for figure_type in Figure.FIGURES:
        _ = Figure(figure_type, 1).get_angles

    fallback = Figure("квадрат", 1)
    fallback.type = "коло"
    _ = fallback.get_angles
```
При запуску `pytest test_app.py --cov=app --cov-branch --cov-report=term-missing -v` метрика показала **100% покриття рядків і розгалужень (`14/14`, `4/4`)**, хоча тест не перевірив жодного результату:

![Демонстрація тесту без assert](Pictures/07_no_assert_demo.png)

#### 5.2. Додавання `assert` та порівняння гарантій
Після додавання явної перевірки очікуваних значень у `test_app.py`:
```python
def test_get_angles_verifies_expected_values():
    expected = {
        "квадрат": 4,
        "прямокутник": 4,
        "трикутник": 3,
    }
    for figure_type, angles in expected.items():
        assert Figure(figure_type, 2).get_angles == angles
```
Тепер тест гарантує не лише факт виконання рядків, а й **правильність бізнес-результату**: якщо в коді випадково замінити `return 3` на `return 5`, тест без `assert` усе одно пройшов би зі 100% покриттям, тоді як тест із `assert` миттєво виявить дефект (`AssertionError: assert 5 == 3`).

**Чому 100% line coverage не означає відсутності помилок:**
1. Покриття фіксує лише *виконання* рядка, а не *якість перевірок* (`assert`) у тестах.
2. 100% покриття рядків може приховувати неперевірені гілки умов, коротке замикання (`and`/`or`) та винятки.
3. Метрика нічого не знає про *пропущену логіку* (необроблені крайові значення, наприклад передачу `float` або `None`, помилки в специфікації чи інтеграції).

`<< Код успішно виконаний >>`

---

# Звіт до кінця роботи

## 1. Команди встановлення та запуску тестів
```bash
# Встановлення
pip install coverage pytest pytest-cov

# Окремі запуски unittest і pytest із очищенням .coverage
coverage erase && coverage run -m unittest discover -v && coverage report -m
coverage erase && coverage run -m pytest test_app.py -v && coverage report -m

# Плагін pytest-cov із перевіркою розгалужень і порогу 90%
pytest --cov=app --cov-branch --cov-report=term-missing --cov-fail-under=90 -v

# Генерація звітів для людей та CI
coverage html
coverage xml
```

## 2. Порівняння покриття до і після додавання тестів
- **До додавання тестів** (лише трикутник): `14 Stmts`, `2 Miss` (рядки `13, 16`), `4 Branch`, `2 BrPart` → **78%**.
- **Після додавання повного набору тестів**: `14 Stmts`, `0 Miss`, `4 Branch`, `0 BrPart` → **100%**.

## 3. Різниця між покриттям рядків (Line coverage) і покриттям розгалужень (Branch coverage) та призначення HTML/XML-звітів

![Порівняння Line vs Branch coverage та HTML vs XML](Pictures/08_comparison_tables.png)

- **Line coverage** відповідає на питання: *«Чи виконувався цей рядок хоча б раз?»* (стовпці `Stmts`, `Miss`).
- **Branch coverage** перевіряє суворішу умову: *«Чи пройшли тести кожен можливий вихід з умовного оператора (`True` і `False`)?»* (стовпці `Branch`, `BrPart`).

## 4. Результати окремих запусків `unittest` і `pytest`
- `coverage run -m unittest discover -v` → **6 tests OK**, покриття `app.py`: **100%** (`14 Stmts`, `0 Miss`, `4 Branch`, `0 BrPart`).
- `coverage run -m pytest test_app.py -v` → **11 passed**, покриття `app.py`: **100%** (`14 Stmts`, `0 Miss`, `4 Branch`, `0 BrPart`).
- `pytest --cov=app --cov-branch --cov-fail-under=90 -v` → **17 passed**, `Required test coverage of 90% reached. Total coverage: 100.00%`.

## 5. Пояснення використання `pragma: no cover`
Позначку `# pragma: no cover` використано виключно для нетестованого службового коду: точки входу скрипта (`if __name__ == "__main__":`, `main()`) та налагоджувального методу `__repr__`. Без неї покриття падало до **73%** (5 пропущених службових рядків) і ламало поріг `fail_under = 90`, попри те що вся бізнес-логіка `Figure` була перевірена на 100%.

## 6. HTML та XML-звіти та їхнє призначення
- **HTML-звіт (`htmlcov/index.html`, `htmlcov/app_py.html`)** — призначений для **розробників**: дозволяє візуально проаналізувати у браузері зелені (виконані), червоні (пропущені), жовті (частково покриті гілки) та сірі (виключені) рядки.
- **XML-звіт (`coverage.xml`)** — призначений для **автоматизованих інструментів та CI/CD** (GitHub Actions, Codecov, SonarQube): зберігає структуровані метрики `line-rate` та `branch-rate` у стандартному форматі Cobertura.

---

## Висновки:
- Опанував повний цикл вимірювання покриття коду за допомогою `coverage.py` (`erase` → `run` → `report -m`) та плагіна `pytest-cov`, переконавшись у важливості очищення файлу `.coverage` між окремими прогонами `unittest` і `pytest`.
- На практиці дослідив різницю між **line coverage** і **branch coverage**, виявивши на прикладі `Figure.get_angles`, як частково пройдені умови (`BrPart`) підказують відсутні тестові сценарії.
- Налаштував конфігурацію проєкту у `.coveragerc`, `pyproject.toml` та `.gitignore`, виключивши тестові файли (`omit`) і коректно застосувавши `# pragma: no cover` для точки входу скрипта й `__repr__`.
- Згенерував звіти у форматах **HTML** (для аналізу людиною) та **XML** (для CI-систем) і налаштував GitHub Actions workflow із контролем мінімального порогу покриття (`--cov-fail-under=90`).
- На експерименті без `assert` переконався, що навіть 100% покриття коду не гарантує відсутності помилок — воно лише знаходить неперевірений код, тоді як надійність забезпечують змістовні перевірки очікуваних результатів.

---
