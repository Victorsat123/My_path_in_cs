from contextlib import closing
import json
import sqlite3

import pytest

from app import create_app, export_tasks, load_exported_tasks

pytestmark = pytest.mark.integration


@pytest.fixture
def resources(tmp_path):
    """Створює ізольовані тимчасову БД SQLite, шлях JSON-експорту та Flask test_client."""
    db_path = tmp_path / "tasks.db"
    export_path = tmp_path / "tasks.json"
    app = create_app(db_path, export_path)
    return app.test_client(), db_path, export_path


# ==============================================================================
# 1. Базові інтеграційні тести (HTTP -> SQLite -> JSON)
# ==============================================================================
def test_create_task(resources):
    """Повний сценарій створення завдання: HTTP 201, запис у SQLite та експорт у JSON."""
    client, db_path, export_path = resources

    response = client.post("/tasks", json={"title": "Вивчити pytest"})

    assert response.status_code == 201
    payload = response.get_json()
    assert payload == {"id": 1, "title": "Вивчити pytest"}

    with closing(sqlite3.connect(db_path)) as connection:
        row = connection.execute("SELECT id, title FROM tasks").fetchone()
    assert row == (1, "Вивчити pytest")

    exported = load_exported_tasks(export_path)
    assert exported == [{"id": 1, "title": "Вивчити pytest"}]


def test_get_tasks(resources):
    """Перевіряє GET /tasks (HTTP 200) після створення двох завдань."""
    client, _, _ = resources
    client.post("/tasks", json={"title": "Перше завдання"})
    client.post("/tasks", json={"title": "Друге завдання"})

    response = client.get("/tasks")

    assert response.status_code == 200
    assert [task["title"] for task in response.get_json()] == [
        "Перше завдання",
        "Друге завдання",
    ]


# ==============================================================================
# 2. Тестування файлів (⭐ порожній список та пошкоджений JSON-файл)
# ==============================================================================
def test_export_empty_tasks_list(resources):
    """⭐ Перевіряє експорт порожньої таблиці tasks у JSON-файл та GET /tasks -> []."""
    client, db_path, export_path = resources

    response = client.get("/tasks")
    assert response.status_code == 200
    assert response.get_json() == []

    export_tasks(db_path, export_path)

    assert export_path.exists()
    assert load_exported_tasks(export_path) == []


def test_corrupted_json_file_raises_error_and_recovers(resources):
    """⭐ Перевіряє виявлення пошкодженого JSON-файла та його відновлення повторним експортом."""
    client, _, export_path = resources
    export_path.write_text("{broken_json: [1, 2", encoding="utf-8")

    with pytest.raises(json.JSONDecodeError):
        load_exported_tasks(export_path)

    # Повторний експорт із коректної БД відновлює валідний JSON
    client.post("/tasks", json={"title": "Відновлене завдання"})
    assert load_exported_tasks(export_path) == [{"id": 1, "title": "Відновлене завдання"}]


def test_non_list_json_raises_value_error(resources):
    """Перевіряє, що JSON із неправильною кореневою структурою (об'єкт замість списку) відхиляється."""
    _, _, export_path = resources
    export_path.write_text('{"id": 1, "title": "Не список"}', encoding="utf-8")

    with pytest.raises(ValueError, match="JSON-масив"):
        load_exported_tasks(export_path)


# ==============================================================================
# 3. Тестування бази даних (⭐ порядок двох завдань у SQLite)
# ==============================================================================
def test_two_tasks_order_in_database(resources):
    """⭐ Створює два завдання та перевіряє їхній точний порядок у SQLite, HTTP і JSON."""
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


# ==============================================================================
# 4. Тестування вебзастосунку (⭐ POST без title -> 400; 🔥 DELETE /tasks/<id>)
# ==============================================================================
@pytest.mark.parametrize(
    "payload",
    [
        {},
        {"title": ""},
        {"title": "   "},
        {"other_field": "значення"},
    ],
    ids=["empty_json", "empty_title", "whitespace_title", "missing_title_key"],
)
def test_create_task_without_valid_title(resources, payload):
    """⭐ Перевіряє HTTP 400 для POST без поля title або з порожнім title; БД і JSON не змінюються."""
    client, db_path, export_path = resources

    response = client.post("/tasks", json=payload)

    assert response.status_code == 400
    assert response.get_json() == {"error": "Поле title є обов'язковим"}
    assert not export_path.exists()

    with closing(sqlite3.connect(db_path)) as connection:
        count = connection.execute("SELECT COUNT(*) FROM tasks").fetchone()[0]
    assert count == 0


def test_delete_task_removes_from_db_and_json(resources):
    """🔥 Інтеграційний тест DELETE /tasks/<id>: видаляє запис із SQLite та оновлює JSON-файл."""
    client, db_path, export_path = resources

    first_id = client.post("/tasks", json={"title": "Тимчасове завдання"}).get_json()["id"]
    second_id = client.post("/tasks", json={"title": "Важливе завдання"}).get_json()["id"]

    delete_response = client.delete(f"/tasks/{first_id}")

    assert delete_response.status_code == 200
    assert delete_response.get_json() == {"deleted_id": first_id}

    with closing(sqlite3.connect(db_path)) as connection:
        rows = connection.execute("SELECT id, title FROM tasks ORDER BY id").fetchall()
    assert rows == [(second_id, "Важливе завдання")]

    assert load_exported_tasks(export_path) == [
        {"id": second_id, "title": "Важливе завдання"}
    ]

    get_response = client.get("/tasks")
    assert get_response.status_code == 200
    assert get_response.get_json() == [{"id": second_id, "title": "Важливе завдання"}]


def test_delete_nonexistent_task_returns_404(resources):
    """🔥 Перевіряє, що видалення неіснуючого id повертає HTTP 404."""
    client, _, export_path = resources

    response = client.delete("/tasks/999")

    assert response.status_code == 404
    assert response.get_json() == {"error": "Завдання не знайдено"}
    assert not export_path.exists()
