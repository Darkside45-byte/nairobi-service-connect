/**
 * k6 Load Testing Scripts
 * 
 * Run with: k6 run src/scripts/loadtest.js
 * Install k6: https://k6.io/docs/getting-started/installation/
 * 
 * Documentation: https://k6.io/docs/
 */

import http from 'k6/http';
import { check, group, sleep } from 'k6';
import { Rate, Trend, Counter, Gauge } from 'k6/metrics';

// Custom metrics
const errorRate = new Rate('errors');
const pageLoadTime = new Trend('page_load_time');
const successfulRequests = new Counter('successful_requests');
const activeVUs = new Gauge('active_vus');

// Test configuration
export const options = {
  stages: [
    { duration: '30s', target: 10 },    // Ramp up to 10 users
    { duration: '1m', target: 50 },     // Ramp up to 50 users
    { duration: '3m', target: 50 },     // Stay at 50 users
    { duration: '1m', target: 100 },    // Ramp up to 100 users
    { duration: '2m', target: 100 },    // Stay at 100 users
    { duration: '30s', target: 0 },     // Ramp down to 0
  ],
  thresholds: {
    http_req_duration: ['p(99)<1500', 'p(95)<1000', 'p(90)<500'],
    http_req_failed: ['rate<0.1'],
    'errors': ['rate<0.1'],
  },
};

// Base URL
const BASE_URL = __ENV.BASE_URL || 'http://localhost:5173';

export default function () {
  activeVUs.add(1);

  // Test 1: Landing page load
  group('01. Homepage', () => {
    const res = http.get(`${BASE_URL}/`);
    const loadTime = res.timings.duration;
    pageLoadTime.add(loadTime);

    check(res, {
      'status is 200': (r) => r.status === 200,
      'load time < 2s': (r) => r.timings.duration < 2000,
      'has content': (r) => r.body.length > 0,
    }) || errorRate.add(1);

    successfulRequests.add(1);
    sleep(2);
  });

  // Test 2: Browse services
  group('02. Browse Services', () => {
    const res = http.get(`${BASE_URL}/services`);

    check(res, {
      'status is 200': (r) => r.status === 200,
      'load time < 1s': (r) => r.timings.duration < 1000,
    }) || errorRate.add(1);

    successfulRequests.add(1);
    sleep(1);
  });

  // Test 3: View service details
  group('03. Service Details', () => {
    const serviceId = Math.floor(Math.random() * 8) + 1;
    const res = http.get(`${BASE_URL}/services`);

    check(res, {
      'status is 200': (r) => r.status === 200,
    }) || errorRate.add(1);

    sleep(2);
  });

  // Test 4: User login
  group('04. User Login', () => {
    const payload = {
      email: `user${Math.floor(Math.random() * 100)}@example.com`,
      password: 'TestPassword123!',
    };

    const params = {
      headers: {
        'Content-Type': 'application/json',
      },
    };

    const res = http.post(`${BASE_URL}/login`, JSON.stringify(payload), params);

    check(res, {
      'login attempt completed': (r) => r.status === 200 || r.status === 401,
    });

    sleep(1);
  });

  // Test 5: Service booking flow
  group('05. Service Booking', () => {
    // Get booking page
    let res = http.get(`${BASE_URL}/book`);
    check(res, {
      'booking page loads': (r) => r.status === 200,
    }) || errorRate.add(1);

    sleep(2);

    // Submit booking form
    const bookingPayload = {
      serviceId: Math.floor(Math.random() * 8) + 1,
      date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      time: '14:00',
      location: 'Nairobi, Kenya',
    };

    res = http.post(`${BASE_URL}/api/bookings`, JSON.stringify(bookingPayload), {
      headers: {
        'Content-Type': 'application/json',
      },
    });

    check(res, {
      'booking submitted': (r) => r.status === 201 || r.status === 400 || r.status === 401,
    });

    sleep(1);
  });

  // Test 6: Dashboard access
  group('06. Dashboard', () => {
    const res = http.get(`${BASE_URL}/dashboard`);

    check(res, {
      'dashboard accessible': (r) => r.status === 200 || r.status === 302,
    });

    sleep(2);
  });

  // Test 7: Provider dashboard
  group('07. Provider Dashboard', () => {
    const res = http.get(`${BASE_URL}/provider-dashboard`);

    check(res, {
      'provider dashboard loads': (r) => r.status === 200 || r.status === 302,
    });

    sleep(1);
  });

  // Test 8: Admin panel
  group('08. Admin Panel', () => {
    const res = http.get(`${BASE_URL}/admin`);

    check(res, {
      'admin panel accessible': (r) => r.status === 200 || r.status === 302 || r.status === 403,
    });

    sleep(1);
  });

  activeVUs.add(-1);
}

/**
 * Setup function - runs once at the beginning
 */
export function setup() {
  console.log('Starting load test...');
  console.log(`Base URL: ${BASE_URL}`);
}

/**
 * Teardown function - runs once at the end
 */
export function teardown() {
  console.log('Load test completed');
}

/**
 * Spike test configuration
 * Uncomment to use instead of standard stages
 */
export const spikeTestOptions = {
  stages: [
    { duration: '10s', target: 100 },   // Quick ramp to 100
    { duration: '1m', target: 100 },    // Hold for 1 minute
    { duration: '10s', target: 1000 },  // Spike to 1000
    { duration: '30s', target: 1000 },  // Hold spike
    { duration: '10s', target: 0 },     // Ramp down
  ],
  thresholds: {
    http_req_duration: ['p(99)<2000', 'p(95)<1500'],
  },
};

/**
 * Stress test configuration
 * Tests system until failure
 */
export const stressTestOptions = {
  stages: [
    { duration: '2m', target: 100 },
    { duration: '5m', target: 200 },
    { duration: '5m', target: 300 },
    { duration: '5m', target: 400 },
    { duration: '5m', target: 500 },
    { duration: '5m', target: 0 },
  ],
  thresholds: {
    http_req_duration: ['p(99)<3000'],
    http_req_failed: ['rate<0.5'],
  },
};

/**
 * Smoke test configuration
 * Quick sanity check
 */
export const smokeTestOptions = {
  stages: [
    { duration: '5s', target: 5 },
    { duration: '10s', target: 5 },
    { duration: '5s', target: 0 },
  ],
  thresholds: {
    http_req_duration: ['p(95)<1000'],
    http_req_failed: ['rate<0.1'],
  },
};
