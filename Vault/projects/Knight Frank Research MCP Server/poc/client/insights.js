"use strict";

(function (root) {
  const sampleData = {
    periodLabel: "Illustrative 7-day sample",
    availabilityPercent: 99.8,
    days: [
      { day: "Mon", requests: 150, p95LatencyMs: 390, allowed: 130, denied: 20, errors: 3, uniqueUsers: 18 },
      { day: "Tue", requests: 178, p95LatencyMs: 410, allowed: 155, denied: 23, errors: 4, uniqueUsers: 22 },
      { day: "Wed", requests: 200, p95LatencyMs: 460, allowed: 177, denied: 23, errors: 5, uniqueUsers: 24 },
      { day: "Thu", requests: 190, p95LatencyMs: 435, allowed: 170, denied: 20, errors: 4, uniqueUsers: 26 },
      { day: "Fri", requests: 220, p95LatencyMs: 520, allowed: 198, denied: 22, errors: 6, uniqueUsers: 29 },
      { day: "Sat", requests: 165, p95LatencyMs: 395, allowed: 147, denied: 18, errors: 3, uniqueUsers: 30 },
      { day: "Sun", requests: 181, p95LatencyMs: 420, allowed: 161, denied: 20, errors: 2, uniqueUsers: 32 }
    ]
  };

  function summarize(data = sampleData) {
    if (!data || !Array.isArray(data.days) || data.days.length === 0) {
      throw new Error("The mock reporting sample must contain at least one day.");
    }

    const totals = data.days.reduce((result, day) => ({
      requests: result.requests + day.requests,
      allowed: result.allowed + day.allowed,
      denied: result.denied + day.denied,
      errors: result.errors + day.errors
    }), { requests: 0, allowed: 0, denied: 0, errors: 0 });
    const latest = data.days[data.days.length - 1];

    return {
      requests: totals.requests,
      p95LatencyMs: latest.p95LatencyMs,
      availabilityPercent: data.availabilityPercent,
      errorRatePercent: totals.requests ? totals.errors / totals.requests * 100 : 0,
      activeUsers: latest.uniqueUsers,
      allowed: totals.allowed,
      denied: totals.denied,
      denialRatePercent: totals.requests ? totals.denied / totals.requests * 100 : 0
    };
  }

  const insights = { sampleData, summarize };
  if (typeof module !== "undefined" && module.exports) module.exports = insights;
  else root.ResearchInsights = insights;
})(globalThis);
