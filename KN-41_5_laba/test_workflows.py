import pytest

from check_workflows import CRON_RE, REPO_ROOT, load_workflows


@pytest.fixture(scope="module")
def workflows():
    return load_workflows()


def test_required_workflows_exist(workflows):
    """Перевіряє наявність усіх 4 робочих файлів workflow у .github/workflows/."""
    expected = {"python-app.yml", "manual.yml", "scheduled.yml", "coverage.yml"}
    assert expected.issubset(workflows.keys())


def test_every_workflow_has_valid_structure(workflows):
    """Перевіряє базову структуру кожного workflow: name, on, jobs, runs-on та steps."""
    for filename, data in workflows.items():
        assert isinstance(data.get("name"), str) and data["name"].strip(), filename
        assert "on" in data and data["on"], filename
        assert isinstance(data.get("jobs"), dict) and len(data["jobs"]) >= 1, filename
        for job_id, job in data["jobs"].items():
            assert "runs-on" in job, f"{filename}:{job_id}"
            assert isinstance(job.get("steps"), list) and len(job["steps"]) >= 1, f"{filename}:{job_id}"


def test_python_app_runs_previous_lab_script(workflows):
    """⭐ Перевіряє, що python-app.yml запускає Python-скрипт із попередньої лабораторної."""
    steps = workflows["python-app.yml"]["jobs"]["build_and_run"]["steps"]
    run_blocks = "\n".join(step.get("run", "") for step in steps)
    assert "KN-41_3_laba/app.py" in run_blocks
    assert (REPO_ROOT / "KN-41_3_laba" / "app.py").exists()


def test_manual_workflow_has_inputs_multiple_jobs_and_conditions(workflows):
    """⭐ Перевіряє workflow_dispatch з inputs, кілька jobs та умовні директиви if."""
    manual = workflows["manual.yml"]
    dispatch = manual["on"]["workflow_dispatch"]
    assert "name" in dispatch["inputs"]
    assert dispatch["inputs"]["name"]["default"] == "Executer"
    assert "run_tests" in dispatch["inputs"]

    jobs = manual["jobs"]
    assert len(jobs) >= 2
    assert "if" in jobs["run_lab_tests"]

    greet_steps = jobs["greet_and_info"]["steps"]
    step_conditions = [step["if"] for step in greet_steps if "if" in step]
    assert any("!= 'Executer'" in cond for cond in step_conditions)
    assert any("== 'Executer'" in cond for cond in step_conditions)


def test_scheduled_workflow_has_valid_cron(workflows):
    """⭐ Перевіряє налаштування розкладу schedule з коректним 5-польовим cron-виразом."""
    schedule = workflows["scheduled.yml"]["on"]["schedule"]
    assert isinstance(schedule, list) and len(schedule) >= 1
    cron_expr = schedule[0]["cron"]
    assert CRON_RE.match(cron_expr), f"Некоректний cron: {cron_expr}"
    assert cron_expr == "30 14 * * 3"


def test_coverage_workflow_has_threshold_and_codecov(workflows):
    """🔥 Перевіряє поріг покриття --cov-fail-under та інтеграцію з Codecov."""
    steps = workflows["coverage.yml"]["jobs"]["coverage"]["steps"]
    run_blocks = "\n".join(step.get("run", "") for step in steps)
    uses_list = [step.get("uses", "") for step in steps]
    assert "--cov-fail-under=90" in run_blocks
    assert any(u.startswith("codecov/codecov-action@") for u in uses_list)
