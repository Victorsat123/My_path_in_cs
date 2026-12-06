from pathlib import Path
import re
import yaml


REPO_ROOT = Path(__file__).resolve().parent.parent
WORKFLOWS_DIR = REPO_ROOT / ".github" / "workflows"
CRON_RE = re.compile(r"^(\S+\s+){4}\S+$")


def load_workflows(workflows_dir: Path = WORKFLOWS_DIR) -> dict[str, dict]:
    """Завантажує всі YAML-файли workflow з каталогу .github/workflows."""
    workflows: dict[str, dict] = {}
    for path in sorted(workflows_dir.glob("*.yml")):
        raw = yaml.safe_load(path.read_text(encoding="utf-8"))
        # У YAML 1.1 ключ `on` парситься як булеве True — нормалізуємо його до рядка "on"
        if True in raw and "on" not in raw:
            raw["on"] = raw.pop(True)
        workflows[path.name] = raw
    return workflows


def summarize_workflows(workflows: dict[str, dict]) -> list[str]:
    """Формує коротке текстове зведення для кожного workflow."""
    lines: list[str] = []
    for filename, data in workflows.items():
        triggers = list(data["on"].keys()) if isinstance(data["on"], dict) else [str(data["on"])]
        jobs = list(data["jobs"].keys())
        lines.append(
            f"{filename}: name={data['name']!r} | triggers={triggers} | jobs={jobs}"
        )
    return lines


if __name__ == "__main__":
    loaded = load_workflows()
    print(f"Знайдено {len(loaded)} workflow у {WORKFLOWS_DIR}:")
    for line in summarize_workflows(loaded):
        print(" -", line)
