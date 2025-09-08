# k6 – Login Load Test (FakeStoreAPI)

Objetivo: **≥ 20 TPS**, p95 **< 1.5 s**, errores **< 3%**.

## Ejecutar
```bash
cd k6-login-loadtest
k6 run src/login.test.js
```
Genera `textSummary.txt` y `result.json`.

## Requisitos
- k6 v0.48+ (o `docker run --rm -i -v $PWD:/scripts -w /scripts grafana/k6:latest run src/login.test.js`)
