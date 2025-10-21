import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate } from 'k6/metrics';

// Custom metrics
const errorRate = new Rate('errors');

// Test configuration
export const options = {
  stages: [
    { duration: '1m', target: 50 },   // Ramp up to 50 users
    { duration: '3m', target: 100 },  // Stay at 100 users
    { duration: '2m', target: 200 },  // Spike to 200 users
    { duration: '2m', target: 100 },  // Scale down to 100
    { duration: '1m', target: 0 },    // Ramp down to 0
  ],
  thresholds: {
    http_req_duration: ['p(95)<500'], // 95% of requests must complete below 500ms
    errors: ['rate<0.1'],              // Error rate must be below 10%
  },
};

const BASE_URL = __ENV.API_URL || 'http://localhost:3000';

export default function () {
  // Health check
  const healthRes = http.get(`${BASE_URL}/api/health`);
  check(healthRes, {
    'health check status is 200': (r) => r.status === 200,
  });

  // Register user
  const email = `user${__VU}_${__ITER}@test.com`;
  const password = 'password123';

  const registerPayload = JSON.stringify({
    email,
    password,
  });

  const registerRes = http.post(
    `${BASE_URL}/auth/register`,
    registerPayload,
    {
      headers: { 'Content-Type': 'application/json' },
    }
  );

  const registerSuccess = check(registerRes, {
    'register status is 200': (r) => r.status === 200,
  });
  errorRate.add(!registerSuccess);

  if (!registerSuccess) {
    return;
  }

  sleep(1);

  // Login
  const loginRes = http.post(
    `${BASE_URL}/auth/login`,
    registerPayload,
    {
      headers: { 'Content-Type': 'application/json' },
    }
  );

  const loginSuccess = check(loginRes, {
    'login status is 200': (r) => r.status === 200,
    'has userId': (r) => JSON.parse(r.body).userId !== undefined,
  });
  errorRate.add(!loginSuccess);

  if (!loginSuccess) {
    return;
  }

  // Extract cookies
  const cookies = loginRes.cookies;
  const jar = http.cookieJar();
  Object.keys(cookies).forEach((key) => {
    jar.set(BASE_URL, key, cookies[key][0].value);
  });

  sleep(1);

  // Get rooms
  const roomsRes = http.get(`${BASE_URL}/api/rooms`, {
    cookies: jar.cookiesForURL(BASE_URL),
  });

  check(roomsRes, {
    'get rooms status is 200': (r) => r.status === 200,
  });

  sleep(2);

  // Create room
  const createRoomRes = http.post(
    `${BASE_URL}/api/rooms`,
    null,
    {
      cookies: jar.cookiesForURL(BASE_URL),
    }
  );

  const createRoomSuccess = check(createRoomRes, {
    'create room status is 200 or 201': (r) => r.status === 200 || r.status === 201,
  });
  errorRate.add(!createRoomSuccess);

  sleep(1);

  // Logout
  http.post(
    `${BASE_URL}/auth/logout`,
    null,
    {
      cookies: jar.cookiesForURL(BASE_URL),
    }
  );

  sleep(1);
}

export function handleSummary(data) {
  return {
    'load-test-summary.json': JSON.stringify(data),
    stdout: textSummary(data, { indent: ' ', enableColors: true }),
  };
}

function textSummary(data, options) {
  const indent = options.indent || '';
  let output = '\n';
  
  output += `${indent}checks.........................: ${(data.metrics.checks.values.rate * 100).toFixed(2)}% ✓ ${data.metrics.checks.values.passes} ✗ ${data.metrics.checks.values.fails}\n`;
  output += `${indent}data_received..................: ${(data.metrics.data_received.values.count / 1024 / 1024).toFixed(2)} MB\n`;
  output += `${indent}data_sent......................: ${(data.metrics.data_sent.values.count / 1024 / 1024).toFixed(2)} MB\n`;
  output += `${indent}http_req_duration..............: avg=${data.metrics.http_req_duration.values.avg.toFixed(2)}ms p(95)=${data.metrics.http_req_duration.values['p(95)'].toFixed(2)}ms\n`;
  output += `${indent}http_reqs......................: ${data.metrics.http_reqs.values.count} ${(data.metrics.http_reqs.values.rate).toFixed(2)}/s\n`;
  output += `${indent}vus............................: ${data.metrics.vus.values.value}\n`;
  
  return output;
}


