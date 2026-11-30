import http from "k6/http";
import { check, group, sleep } from "k6";

export const options = {
  stages: [
    { duration: "15s", target: 10 },
    { duration: "30s", target: 50 },
    { duration: "30s", target: 100 },
    { duration: "30s", target: 1000 }, // Staging stress target only (not a capacity guarantee; never run against DayFlow PROD)
    { duration: "15s", target: 0 },
  ],
  thresholds: {
    http_req_duration: ["p(95)<500", "p(99)<1200"],
    http_req_failed: ["rate<0.02"],
  },
};

const BASE_URL = __ENV.BASE_URL || "http://localhost:3000";
const SESSION_COOKIE = __ENV.THRIVE_SESSION_COOKIE || "";

export default function thriveRealisticLoadTest() {
  group("Public Health & Auth Pages", () => {
    const health = http.get(`${BASE_URL}/api/health`);
    check(health, {
      "health 200": (r) => r.status === 200,
      "health body ok": (r) => {
        try {
          return JSON.parse(String(r.body)).status === "ok";
        } catch {
          return false;
        }
      },
    });

    const loginPage = http.get(`${BASE_URL}/login`);
    check(loginPage, { "login 200": (r) => r.status === 200 });

    const tgPage = http.get(`${BASE_URL}/tg`);
    check(tgPage, { "tg mini app 200": (r) => r.status === 200 });
  });

  if (SESSION_COOKIE) {
    group("Authenticated Commercial Workflows", () => {
      const params = { headers: { Cookie: SESSION_COOKIE } };

      const orgs = http.get(`${BASE_URL}/api/thrive/organisations?page=1&pageSize=25`, params);
      check(orgs, {
        "orgs 200": (r) => r.status === 200,
        "orgs data array": (r) => {
          try {
            return Array.isArray(JSON.parse(String(r.body)).data);
          } catch {
            return false;
          }
        },
      });

      const analytics = http.get(`${BASE_URL}/api/thrive/analytics/summary`, params);
      check(analytics, {
        "analytics 200": (r) => r.status === 200,
        "analytics summary object": (r) => {
          try {
            return Boolean(JSON.parse(String(r.body)).summary);
          } catch {
            return false;
          }
        },
      });
    });
  }

  sleep(1);
}
