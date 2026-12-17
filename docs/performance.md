# Load test (50 simulated users)

| Test | Requests | Failed | Requests/s | p50 ms | p95 ms |
|---|---|---|---|---|---|
| full stock list, cache off | 2000 | 0 | 3661 | 9.8 | 19.9 |
| zone summary, cache off | 2000 | 0 | 7263 | 6.5 | 9.8 |
| full stock list, cache on | 2000 | 0 | 5970 | 6.8 | 15.1 |
| zone summary, cache on | 2000 | 0 | 9738 | 4.8 | 8.7 |
| batch uploads | 500 | 0 | 1685 | 25.9 | 60.2 |
