import json
from pathlib import Path

import pytest
from pydantic import ValidationError

from schemas.widget_schemas import WIDGET_TYPE_TO_MODEL

FIXTURES_PATH = Path(__file__).parent.parent.parent / "tests" / "fixtures" / "widget_fixtures.json"


@pytest.fixture()
def fixtures():
    return json.loads(FIXTURES_PATH.read_text())


def test_valid_fixtures_accepted(fixtures):
    for i, fixture in enumerate(fixtures["valid"]):
        widget_type = fixture.get("widgetType")
        model = WIDGET_TYPE_TO_MODEL.get(widget_type)
        assert model is not None, f"Fixture {i}: unknown widgetType '{widget_type}'"
        instance = model.model_validate(fixture)
        assert instance is not None, f"Fixture {i} failed validation"


def test_invalid_fixtures_rejected(fixtures):
    for _i, fixture in enumerate(fixtures["invalid"]):
        widget_type = fixture.get("widgetType")
        model = WIDGET_TYPE_TO_MODEL.get(widget_type)
        if model is None:
            # Missing/unknown widgetType is itself a rejection
            continue
        with pytest.raises(ValidationError, match=".*"):
            model.model_validate(fixture)
