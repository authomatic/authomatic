import pytest
from authomatic import Authomatic
from authomatic.providers.oauth2 import OAuth2


def get_valid_settings():
    return {
        "test_provider": {
            "class_": OAuth2,
            "consumer_key": "key",
            "consumer_secret": "secret",
        }
    }


def test_authomatic_initializes_with_valid_settings():
    settings = get_valid_settings()
    authomatic = Authomatic(settings, "random_secret")

    assert authomatic is not None


def test_authomatic_fails_without_secret():
    settings = get_valid_settings()

    with pytest.raises(TypeError):
        Authomatic(settings)