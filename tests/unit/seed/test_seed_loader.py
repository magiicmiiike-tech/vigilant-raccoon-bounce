from scripts.seed_load import load_json


def test_seed_files_present_and_loadable():
    tenants = load_json("tenants.json")
    users = load_json("users.json")
    calls = load_json("calls.json")

    assert isinstance(tenants, list)
    assert isinstance(users, list)
    assert isinstance(calls, list)
    assert len(tenants) >= 1
    assert len(users) >= 1
