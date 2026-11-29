# Звіт до роботи
## Тема: "Інтеграційне тестування: вебзастосунок Flask, база даних SQLite та файлова система (JSON)"
### Мета роботи: Опанувати принципи інтеграційного тестування на прикладі Flask-застосунку, навчитися перевіряти повний сценарій взаємодії HTTP-маршрутів, бази даних SQLite та експорту у JSON-файл з використанням ізольованих тимчасових ресурсів `tmp_path` без заміни реальних залежностей mock-об'єктами.

---
### Виконання роботи
    ✅ Під час роботи виконано всі обов'язкові  та додаткове  завдання з інтеграційного тестування: реалізовано Flask-застосунок із маршрутами GET, POST та DELETE /tasks/<id>, ізольованою SQLite-базою та JSON-експортом, а також 12 інтеграційних тестів із перевіркою HTTP-відповідей, SQLite, JSON-файлів і 100% покриттям коду. ✅

---

### Встановлення залежностей та структура проєкту

Встановлення бібліотек у віртуальне середовище (`.venv`):
```bash
pip install flask pytest
# або через Poetry (група dev):
poetry add flask
poetry add --group dev pytest pytest-cov coverage
```

Створені файли лабораторної роботи у папці `KN-41_4_laba/`:
- `app.py` — Flask-застосунок (`create_app`, `init_db`, `export_tasks`, `load_exported_tasks`, маршрути `GET /tasks`, `POST /tasks`, `DELETE /tasks/<int:task_id>`);
- `test_app.py` — набір із 12 інтеграційних тестів із fixture `resources(tmp_path)` та маркером `integration`;
- `pyproject.toml` — залежності та налаштування `pytest` / `coverage`;
- `.gitignore` — виключення службових і тимчасових файлів (`__pycache__/`, `.pytest_cache/`, `.coverage`, `htmlcov/`, `*.db`, `tasks.json`).

---

### Результати виконання Завдання №1 (Базові інтеграційні тести та запуск `pytest`)

#### 1.1. Ізоляція ресурсів через fixture `tmp_path`
Кожен тест отримує власну тимчасову директорію `tmp_path`, у якій створюються окремі `tasks.db` і `tasks.json`, а після завершення тесту тимчасові файли видаляються автоматично — робоча база даних ніколи не змінюється:
```python
@pytest.fixture
def resources(tmp_path):
    db_path = tmp_path / "tasks.db"
    export_path = tmp_path / "tasks.json"
    app = create_app(db_path, export_path)
    return app.test_client(), db_path, export_path
```

#### 1.2. Запуск усіх тестів (`pytest -v`) та точковий запуск (`test_create_task`)
```bash
pytest -v
pytest test_app.py::test_create_task -v
```

![Повний запуск pytest -v](Pictures/01_pytest_full_run.png)

Точковий запуск базового інтеграційного тесту `test_create_task`:

![Точковий запуск test_create_task](Pictures/02_pytest_single_test.png)

`<< Код успішно виконаний >>`

---

### Результати виконання Завдання №2 ( Тестування файлів: порожній список та пошкоджений JSON)

Додано перевірку експорту порожньої таблиці `tasks` у JSON-файл (`[]`) та виявлення пошкодженого JSON-файла через `load_exported_tasks` (викидає `json.JSONDecodeError`), а також перевірку відновлення коректного JSON після повторного експорту:
```python
def test_export_empty_tasks_list(resources):
    client, db_path, export_path = resources

    response = client.get("/tasks")
    assert response.status_code == 200
    assert response.get_json() == []

    export_tasks(db_path, export_path)
    assert export_path.exists()
    assert load_exported_tasks(export_path) == []


def test_corrupted_json_file_raises_error_and_recovers(resources):
    client, _, export_path = resources
    export_path.write_text("{broken_json: [1, 2", encoding="utf-8")

    with pytest.raises(json.JSONDecodeError):
        load_exported_tasks(export_path)

    client.post("/tasks", json={"title": "Відновлене завдання"})
    assert load_exported_tasks(export_path) == [{"id": 1, "title": "Відновлене завдання"}]
```
Окрім цього, `test_non_list_json_raises_value_error` перевіряє відхилення JSON-об'єкта замість очікуваного масиву (`ValueError`).

`<< Код успішно виконаний >>`

---

### Результати виконання Завдання №3 ( Тестування бази даних: порядок двох завдань у SQLite)

Тест `test_two_tasks_order_in_database` створює два завдання послідовно через HTTP `POST /tasks` і перевіряє їхній фактичний порядок як напряму у таблиці SQLite (`ORDER BY id`), так і в експортованому файлі `tasks.json`:
```python
def test_two_tasks_order_in_database(resources):
    client, db_path, export_path = resources

    first = client.post("/tasks", json={"title": "Підготувати БД"})
    second = client.post("/tasks", json={"title": "Написати інтеграційні тести"})

    assert first.status_code == 201
    assert second.status_code == 201

    with closing(sqlite3.connect(db_path)) as connection:
        rows = connection.execute(
            "SELECT id, title FROM tasks ORDER BY id"
        ).fetchall()

    assert rows == [
        (1, "Підготувати БД"),
        (2, "Написати інтеграційні тести"),
    ]
    assert load_exported_tasks(export_path) == [
        {"id": 1, "title": "Підготувати БД"},
        {"id": 2, "title": "Написати інтеграційні тести"},
    ]
```

`<< Код успішно виконаний >>`

---

### Результати виконання Завдання №4 ( POST без `title` → 400 та  `DELETE /tasks/<int:task_id>`)

#### 4.1. Перевірка невалідного `POST /tasks` (статус `400`)
Параметризований тест `test_create_task_without_valid_title` перевіряє 4 некоректні сценарії (`{}`, `{"title": ""}`, `{"title": "   "}`, `{"other_field": "значення"}`):
- HTTP-відповідь має статус `400` і JSON `{"error": "Поле title є обов'язковим"}`;
- у таблиці `tasks` в SQLite залишається `0` записів;
- файл `tasks.json` не створюється.

#### 4.2. Додатковий маршрут `DELETE /tasks/<int:task_id>` та інтеграційний тест 
У `app.py` реалізовано маршрут видалення завдання з поверненням `200` (або `404`, якщо запису не існує) та синхронним оновленням JSON-файла:
```python
@app.delete("/tasks/<int:task_id>")
def delete_task(task_id: int):
    with closing(sqlite3.connect(db_path)) as connection, connection:
        cursor = connection.execute("DELETE FROM tasks WHERE id = ?", (task_id,))
        deleted_count = cursor.rowcount
    if deleted_count == 0:
        return jsonify({"error": "Завдання не знайдено"}), 404

    export_tasks(db_path, export_path)
    return jsonify({"deleted_id": task_id}), 200
```

Інтеграційний тест `test_delete_task_removes_from_db_and_json` перевіряє всі три шари після видалення першого з двох завдань:
1. **HTTP**: `DELETE /tasks/1` повертає `200` і `{"deleted_id": 1}`, а наступний `GET /tasks` — лише друге завдання.
2. **SQLite**: запит `SELECT id, title FROM tasks ORDER BY id` повертає лише `[(2, "Важливе завдання")]`.
3. **JSON-файл**: `tasks.json` оновлено і містить лише `[{"id": 2, "title": "Важливе завдання"}]`.

Окремий тест `test_delete_nonexistent_task_returns_404` перевіряє, що `DELETE /tasks/999` повертає статус `404` і `{"error": "Завдання не знайдено"}`.

#### 4.3. Запуск за маркером `integration` та перевірка покриття
```bash
pytest -m integration --cov=app --cov-branch --cov-report=term-missing -v
```
Усі 12 інтеграційних тестів проходять без попереджень, покриваючи **100%** рядків (`48/48`) та розгалужень (`6/6`) модуля `app.py`:

![Запуск за маркером integration із покриттям 100%](Pictures/03_pytest_integration_coverage.png)

`<< Код успішно виконаний >>`

---

# Звіт до кінця роботи

## 1. Команди встановлення залежностей і запуску тестів
```bash
# Встановлення залежностей
pip install flask pytest

# Запуск усіх інтеграційних тестів
pytest -v

# Точковий запуск одного тесту
pytest test_app.py::test_create_task -v

# Запуск за маркером integration із контролем покриття
pytest -m integration --cov=app --cov-branch --cov-report=term-missing -v
```

## 2. Результат виконання `pytest`
- `pytest -v` → **12 passed in 0.40s** (0 помилок, 0 попереджень).
- `pytest test_app.py::test_create_task -v` → **1 passed in 0.23s**.
- `pytest -m integration --cov=app --cov-branch --cov-report=term-missing -v` → **12 passed in 0.42s**, покриття `app.py`: **100%** (`48 Stmts`, `0 Miss`, `6 Branch`, `0 BrPart`).

## 3. Взаємодія компонентів у кожному тесті

![Схема інтеграції та матриця тестів](Pictures/04_integration_flow.png)

## 4. Перевірки HTTP-відповіді, SQLite та JSON-файла і порівняння рівнів тестування

![Порівняння рівнів тестування та три шари перевірок](Pictures/05_test_levels_table.png)

Приклад потрійної перевірки в одному інтеграційному тесті (`test_create_task`):
```python
# 1. Перевірка HTTP-відповіді (Flask test_client)
response = client.post("/tasks", json={"title": "Вивчити pytest"})
assert response.status_code == 201
assert response.get_json() == {"id": 1, "title": "Вивчити pytest"}

# 2. Перевірка фактичного запису в SQLite
with closing(sqlite3.connect(db_path)) as connection:
    row = connection.execute("SELECT id, title FROM tasks").fetchone()
assert row == (1, "Вивчити pytest")

# 3. Перевірка експортованого JSON-файла
assert load_exported_tasks(export_path) == [{"id": 1, "title": "Вивчити pytest"}]
```

---

## Висновки:
- Опанував інтеграційне тестування вебзастосунку Flask за допомогою `app.test_client()` без підняття реального HTTP-сервера, перевіривши статуси `200`, `201`, `400` і `404` разом із тілом JSON-відповідей.
- Навчився ізолювати реальні ресурси (SQLite-базу даних і JSON-файли) за допомогою вбудованої фікстури `tmp_path`, що гарантує безпечне виконання тестів без впливу на робочі дані.
- Переконався, що інтеграційні тести перевіряють узгодженість між усіма шарами системи одночасно: HTTP-відповіддю, фактичними рядками в SQLite (включно з порядком записів) та вмістом файлу `tasks.json` (включно з порожнім списком і пошкодженим JSON).
- Розширив застосунок маршрутом `DELETE /tasks/<int:task_id>` та підтвердив інтеграційним тестом синхронне видалення запису з бази даних і оновлення JSON-файла.
- Закріпив розуміння відмінностей між юніт-тестами, інтеграційними та системними тестами.

---
