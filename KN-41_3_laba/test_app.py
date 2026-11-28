import pytest

from app import Figure


@pytest.mark.parametrize(
    ("figure_type", "expected_angles"),
    [
        ("квадрат", 4),
        ("прямокутник", 4),
        ("трикутник", 3),
    ],
    ids=["square", "rectangle", "triangle"],
)
def test_get_angles(figure_type, expected_angles):
    """Перевіряє кожну основну гілку властивості get_angles для всіх дозволених фігур."""
    assert Figure(figure_type, 1).get_angles == expected_angles


@pytest.mark.parametrize("invalid_length", [0, -1, -10])
def test_invalid_length(invalid_length):
    """Перевіряє спрацювання assert при некоректній довжині."""
    with pytest.raises(AssertionError, match="Довжина має бути більшою за 0!"):
        Figure("квадрат", invalid_length)


@pytest.mark.parametrize(
    "invalid_type",
    ["коло", "ромб", "трапеція"],
    ids=["circle", "rhombus", "trapezoid"],
)
def test_invalid_figure_type(invalid_type):
    """Перевіряє спрацювання assert при передачі невідомого типу фігури."""
    with pytest.raises(AssertionError, match="Невідомий тип фігури"):
        Figure(invalid_type, 5)


def test_unknown_type_uses_fallback():
    """Перевіряє резервну гілку return 0, якщо тип змінено після створення об'єкта."""
    figure = Figure("квадрат", 1)
    figure.type = "коло"

    assert figure.get_angles == 0


def test_get_angles_verifies_expected_values():
    """Виправлений тест із розділу 'Чого coverage не доводить':
    на відміну від простого виклику без assert, явно гарантує правильні значення."""
    expected = {
        "квадрат": 4,
        "прямокутник": 4,
        "трикутник": 3,
    }
    for figure_type, angles in expected.items():
        assert Figure(figure_type, 2).get_angles == angles
