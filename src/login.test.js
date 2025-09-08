
import http from 'k6/http';
import { check, sleep } from 'k6';
import { SharedArray } from 'k6/data';
import { textSummary } from 'https://jslib.k6.io/k6-summary/0.0.3/index.js';

const users = new SharedArray('users', function () {
  const csv = open('./data/users.csv').trim().split('\n');
  const header = csv.shift().split(',');
  const idxUser = header.indexOf('username');
  const idxPass = header.indexOf('password');
  return csv.map(line => {
    const parts = line.split(',');
    return { username: parts[idxUser], password: parts[idxPass] };
  });
});

export const options = {
  scenarios: {
    login_test: {
      executor: 'constant-arrival-rate',
      rate: 20,
      timeUnit: '1s',
      duration: '2m',
      preAllocatedVUs: 50,
      maxVUs: 100,
      exec: 'login',
    },
  },
  thresholds: {
    'http_req_duration{scenario:login_test}': ['p(95)<1500'],
    'http_req_failed{scenario:login_test}': ['rate<0.03'],
    'checks{scenario:login_test}': ['rate>0.97'],
  },
};

export function login() {
  const i = __ITER % users.length;
  const creds = users[i];
  const res = http.post('https://fakestoreapi.com/auth/login', JSON.stringify(creds), {
    headers: { 'Content-Type': 'application/json' },
  });
  check(res, {
    'status is 200': (r) => r.status === 200,
    'token present': (r) => { try { return !!r.json().token; } catch(e){ return false; } },
  });
  sleep(0.1);
}

export function handleSummary(data) {
  return {
    'result.json': JSON.stringify(data, null, 2),
    'textSummary.txt': textSummary(data, { indent: ' ', enableColors: false }),
    stdout: textSummary(data, { indent: ' ', enableColors: true }),
  };
}
