from contextlib import closing
import json
import sqlite3
from pathlib import Path

from flask import Flask, jsonify, request


def init_db(db_path: Path) -> None:
    """Створює таблицю tasks у SQLite, якщо вона ще не існує."""
    with closing(sqlite3.connect(db_path)) as connection, connection:
        connection.execute(
            "CREATE TABLE IF NOT EXISTS tasks "
            "(id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL)"
        )


def export_tasks(db_path: Path, export_path: Path) -> None:
    """Експортує поточний список завдань із SQLite у JSON-файл."""
    with closing(sqlite3.connect(db_path)) as connection:
        rows = connection.execute(
            "SELECT id, title FROM tasks ORDER BY id"
        ).fetchall()
    export_path.write_text(
        json.dumps(
            [{"id": task_id, "title": title} for task_id, title in rows],
            ensure_ascii=False,
            indent=2,
        ),
        encoding="utf-8",
    )


def load_exported_tasks(export_path: Path) -> list[dict]:
    """Зчитує експортовані завдання з JSON-файла (кидає JSONDecodeError при пошкодженні)."""
    content = export_path.read_text(encoding="utf-8")
    data = json.loads(content)
    if not isinstance(data, list):
        raise ValueError("Очікувався JSON-масив завдань")
    return data


def create_app(db_path: Path, export_path: Path) -> Flask:
    """Фабрика Flask-застосунку з маршрутами GET, POST та DELETE для /tasks."""
    init_db(db_path)
    app = Flask(__name__)

    @app.get("/tasks")
    def get_tasks():
        with closing(sqlite3.connect(db_path)) as connection:
            rows = connection.execute(
                "SELECT id, title FROM tasks ORDER BY id"
            ).fetchall()
        return jsonify([{"id": task_id, "title": title} for task_id, title in rows]), 200

    @app.post("/tasks")
    def create_task():
        data = request.get_json(silent=True) or {}
        title = data.get("title", "")
        if not isinstance(title, str) or not title.strip():
            return jsonify({"error": "Поле title є обов'язковим"}), 400
        title = title.strip()

        with closing(sqlite3.connect(db_path)) as connection, connection:
            cursor = connection.execute("INSERT INTO tasks (title) VALUES (?)", (title,))
            task_id = cursor.lastrowid
        export_tasks(db_path, export_path)
        return jsonify({"id": task_id, "title": title}), 201

    @app.delete("/tasks/<int:task_id>")
    def delete_task(task_id: int):
        with closing(sqlite3.connect(db_path)) as connection, connection:
            cursor = connection.execute("DELETE FROM tasks WHERE id = ?", (task_id,))
            deleted_count = cursor.rowcount
        if deleted_count == 0:
            return jsonify({"error": "Завдання не знайдено"}), 404

        export_tasks(db_path, export_path)
        return jsonify({"deleted_id": task_id}), 200

    return app


if __name__ == "__main__":  # pragma: no cover
    base_dir = Path(__file__).parent
    flask_app = create_app(base_dir / "tasks.db", base_dir / "tasks.json")
    flask_app.run(debug=True)
