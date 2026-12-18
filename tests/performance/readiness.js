import http from "k6/http";
import { check, sleep } from "k6";

// Local smoke probe only. Commerce capacity needs representative data and workflows.
export const options = {
  vus: 5, duration: "30s",
  thresholds: { http_req_failed: ["rate<0.01"], checks: ["rate==1"] },
};

export default function () {
  const response = http.get("http://127.0.0.1:3000/api/status");
  check(response, { ready: r => r.status === 200 && r.json("state") === "ready" });
  sleep(1);
}
