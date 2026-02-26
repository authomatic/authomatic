import pytest
from authomatic import Authomatic
from authomatic.providers.oauth2 import OAuth2
from authomatic.core import ConfigError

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


class DummyAdapter:
    params = {}


def test_login_with_invalid_provider_name_raises_error():
    settings = {}
    authomatic = Authomatic(settings, "secret")

    adapter = DummyAdapter()

    with pytest.raises(ConfigError):
        authomatic.login(adapter, "nonexistent_provider")


def test_login_missing_class_key_raises_error():
    settings = {
        "test_provider": {
            # intentionally missing "class_"
        }
    }

    authomatic = Authomatic(settings, "secret")
    adapter = DummyAdapter()

    with pytest.raises(ConfigError):
        authomatic.login(adapter, "test_provider")