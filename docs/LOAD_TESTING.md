# Load Testing with k6

Complete load testing setup for Nairobi Service Connect.

## Installation

### macOS (using Homebrew)
```bash
brew install k6
```

### Windows (using Chocolatey)
```bash
choco install k6
```

### Linux (Debian/Ubuntu)
```bash
sudo apt-key adv --keyserver hkp://keyserver.ubuntu.com:80 --recv-keys C5AD17C747E3415A3642D57D77C6C491D6AC1D69
echo "deb https://dl.k6.io/deb stable main" | sudo tee /etc/apt/sources.list.d/k6-stable.list
sudo apt-get update
sudo apt-get install k6
```

### Docker
```bash
docker pull grafana/k6:latest
```

## Quick Start

### Run a load test
```bash
k6 run src/scripts/loadtest.js
```

### With custom base URL
```bash
k6 run --env BASE_URL=https://your-app.com src/scripts/loadtest.js
```

### Run with specific stage
```bash
# Smoke test (quick sanity check)
k6 run --stage smoke src/scripts/loadtest.js

# Stress test (find breaking point)
k6 run --stage stress src/scripts/loadtest.js

# Spike test (sudden traffic spike)
k6 run --stage spike src/scripts/loadtest.js
```

## Test Scenarios

### 1. Smoke Test (5-10 minutes)
Quick sanity check with 5 users. Verifies basic functionality.
```bash
k6 run --vus 5 --duration 5m src/scripts/loadtest.js
```

### 2. Load Test (15-30 minutes)
Gradual ramp-up to 100 concurrent users. Tests normal conditions.
```bash
k6 run --vus 100 --duration 30m src/scripts/loadtest.js
```

### 3. Stress Test (20-30 minutes)
Gradually increase load until system breaks. Finds breaking point.
```bash
# Custom stress test config
BASE_URL=http://localhost:5173 k6 run \
  --stage '2m:100' \
  --stage '5m:200' \
  --stage '5m:300' \
  --stage '5m:400' \
  --stage '5m:0' \
  src/scripts/loadtest.js
```

### 4. Spike Test (5-10 minutes)
Sudden traffic spike. Tests resilience to sudden load.
```bash
BASE_URL=http://localhost:5173 k6 run \
  --stage '10s:100' \
  --stage '1m:100' \
  --stage '10s:1000' \
  --stage '30s:1000' \
  --stage '10s:0' \
  src/scripts/loadtest.js
```

## Performance Thresholds

Based on Web Vitals benchmarks:

| Metric | Threshold | Status |
|--------|-----------|--------|
| Page Load Time (p99) | < 1500ms | ✓ Excellent |
| Page Load Time (p95) | < 1000ms | ✓ Good |
| Page Load Time (p90) | < 500ms | ✓ Great |
| Error Rate | < 10% | ✓ Acceptable |
| API Response Time (p99) | < 1500ms | ✓ Good |
| Success Rate | > 90% | ✓ Minimum |

## Output Options

### Output to console (default)
```bash
k6 run src/scripts/loadtest.js
```

### Output to JSON file
```bash
k6 run --out json=results.json src/scripts/loadtest.js
```

### Output to CSV
```bash
k6 run --out csv=results.csv src/scripts/loadtest.js
```

### Send to Grafana Cloud
```bash
k6 run --out cloud \
  -e K6_CLOUD_TOKEN=your_token \
  src/scripts/loadtest.js
```

### Docker with results
```bash
docker run -v $PWD:/scripts -e BASE_URL=http://host.docker.internal:5173 \
  grafana/k6 run --out json=/scripts/results.json /scripts/loadtest.js
```

## Analysis & Reporting

### View metrics summary
The test outputs:
- **Checks**: Pass/fail rate of assertions
- **Requests**: Total requests, failures, duration (p50/p95/p99)
- **Iterations**: Completed VU iterations
- **Errors**: Failed requests and their types

### Key Metrics to Monitor

1. **Request Duration (p95, p99)**
   - p95 < 1000ms = Good
   - p99 < 1500ms = Acceptable
   - p99 > 2000ms = Poor

2. **Error Rate**
   - < 1% = Excellent
   - < 5% = Good
   - > 10% = Problem

3. **HTTP Requests**
   - Monitor 5xx errors (server issues)
   - Monitor 4xx errors (client issues)
   - Monitor timeouts

4. **Custom Metrics**
   - Active VUs (concurrent users)
   - Error rate by endpoint
   - Page load time by page

## Best Practices

1. **Start Small**
   - Begin with smoke tests (5 users)
   - Verify basic functionality first
   - Gradually increase load

2. **Test Real Scenarios**
   - Include user think time (sleeps)
   - Mix different user actions
   - Simulate real user behavior

3. **Monitor System**
   - Watch CPU/Memory during tests
   - Check database performance
   - Monitor error logs

4. **Test Regularly**
   - Run tests before each release
   - Monitor for performance regressions
   - Track metrics over time

5. **Set Realistic Thresholds**
   - Base on business requirements
   - Consider infrastructure capacity
   - Factor in expected peak load

## Common Issues & Solutions

### "Connection refused" error
**Problem**: Cannot connect to application
**Solution**: 
- Ensure app is running: `npm run dev`
- Check BASE_URL environment variable
- Verify firewall isn't blocking port

### High error rate during test
**Problem**: Many requests failing
**Solution**:
- Check application logs
- Reduce VU count to find breaking point
- Check database connection pool
- Monitor server resources

### Test runs out of memory
**Problem**: k6 consumes too much RAM
**Solution**:
- Reduce number of VUs
- Reduce test duration
- Lower metric retention: `--no-trend-stats`
- Use streaming results: `--out csv=results.csv`

### Uneven load distribution
**Problem**: VU ramp-up/down is jerky
**Solution**:
- Adjust stage durations
- Use longer ramp periods
- Verify network stability

## Integration with CI/CD

### GitHub Actions Example
```yaml
name: Load Testing

on: [push]

jobs:
  load-test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: grafana/setup-k6-action@v1
      - run: k6 run src/scripts/loadtest.js
```

### Pre-commit Hook
```bash
#!/bin/bash
# .git/hooks/pre-commit
k6 run --quiet --duration 30s src/scripts/loadtest.js
if [ $? -ne 0 ]; then
  echo "Load test failed"
  exit 1
fi
```

## Resources

- [k6 Official Docs](https://k6.io/docs/)
- [k6 Script API](https://k6.io/docs/javascript-api/)
- [k6 Best Practices](https://k6.io/docs/testing-guides/load-testing-best-practices/)
- [Core Web Vitals](https://web.dev/vitals/)
- [Performance Budgets](https://web.dev/performance-budgets-101/)

## Next Steps

1. Set up Grafana Cloud integration for cloud-based results
2. Create CI/CD pipeline tests
3. Establish performance baselines
4. Monitor and optimize based on results
5. Plan capacity based on test findings
