/* global __ENV, __VU, open */
import http from 'k6/http';
import { check, sleep } from 'k6';

const { url, requests, preview } = JSON.parse(open(__ENV.INPUT));
const headers = { 'Content-Type': 'application/json' };
if (preview) headers['x-vercel-protection-bypass'] = __ENV.PREVIEW_KEY;
export const options = {
  scenarios: { burst: { executor: 'per-vu-iterations', vus: requests.length, iterations: 1 } },
  thresholds: { checks: ['rate==1'], iterations: ['count==' + requests.length] },
};
export function setup() {
  return Date.now() + (preview ? 2500 : 350);
}
export default function submit(start) {
  const req = requests[__VU - 1];
  const { arrival, departure, adults, children } = req;
  const params = { headers, timeout: '15s', redirects: 0 };
  const list = http.post(
    url,
    JSON.stringify({ action: 'availability', arrival, departure, adults, children }),
    params,
  );
  if (
    !check(list, {
      'available before submission': (r) =>
        r.status === 200 && r.json().units.some((u) => u.id === req.unit),
    })
  )
    return;
  const body = JSON.stringify(req);
  const arrived = Date.now();
  sleep(Math.max(0, start - arrived) / 1000);
  const begin = Date.now();
  const r = http.post(url, body, { ...params, responseCallback: http.expectedStatuses(200, 409) });
  const end = Date.now();
  let data = {};
  try {
    data = r.json() || {};
  } catch {
    /* Report incomplete responses too. */
  }
  const firstByte = end - r.timings.receiving;
  console.log(
    JSON.stringify({
      requestId: req.requestId,
      arrived,
      begin,
      end,
      firstByte,
      sent: firstByte - r.timings.waiting,
      status: r.status,
      id: data.id,
      total: data.total,
      error: data.error,
    }),
  );
  check(r, {
    'confirmed or sold out': () =>
      r.status === 200
        ? !!data.id && data.total === req.total
        : r.status === 409 && data.error === 'unavailable',
  });
}
