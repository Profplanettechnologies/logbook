def test_health_names_the_environment(client):
    res = client.get('/api/health')
    assert res.json == {'status': 'ok', 'env': 'development'}
