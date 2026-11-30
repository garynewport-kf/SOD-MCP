"use strict";

(function (root) {
  const baseUrl = "https://piri-ranking-api-fhach2c3btfee5g2.uksouth-01.azurewebsites.net";

  async function getJson(url, signal) {
    let response;
    try {
      response = await fetch(url, { signal });
    } catch (error) {
      if (error.name === "AbortError") throw error;
      throw new Error("Unable to reach the Research API. Check network access and browser CORS configuration.", { cause: error });
    }
    if (!response.ok) throw new Error(`Research API returned HTTP ${response.status}.`);
    try {
      return await response.json();
    } catch (error) {
      if (error.name === "AbortError") throw error;
      throw new Error("Research API returned invalid JSON.", { cause: error });
    }
  }

  function optionalText(value) {
    if (value == null || value === "") return "Not provided";
    if (typeof value !== "string") throw new Error("The catalogue contains invalid metadata.");
    return value;
  }

  async function getAvailableIndices(signal) {
    const rows = await getJson(`${baseUrl}/api/getAvailableIndices`, signal);
    if (!Array.isArray(rows)) throw new Error("The catalogue response is not a list.");
    return rows.map((row) => {
      if (!row || typeof row.Series !== "string" || !row.Series.trim() ||
          typeof row.Description !== "string" || !row.Description.trim()) {
        throw new Error("The catalogue contains a record without a series code or description.");
      }
      return {
        code: row.Series,
        name: row.Description,
        category: optionalText(row.Category),
        frequency: optionalText(row.Frequency),
        classification: optionalText(row.Class),
        aggregation: optionalText(row.Aggregation)
      };
    });
  }

  async function getIndex(code, signal) {
    const query = new URLSearchParams({ series: code });
    const rows = await getJson(`${baseUrl}/api/getIndex?${query}`, signal);
    if (!Array.isArray(rows)) throw new Error("The index response is not a list.");
    return rows.map((row) => {
      const date = typeof row?.Date === "string" ? row.Date.slice(0, 10) : "";
      const validDate = /^\d{4}-\d{2}-\d{2}(?:$|[ T])/.test(row?.Date || "") &&
        !Number.isNaN(Date.parse(`${date}T00:00:00Z`)) &&
        new Date(`${date}T00:00:00Z`).toISOString().slice(0, 10) === date;
      const rawValue = row?.Value;
      const validValue = (typeof rawValue === "string" && rawValue.trim() !== "") ||
        typeof rawValue === "number";
      const value = Number(rawValue);
      if (!row || typeof row.Series !== "string" ||
          row.Series.toLowerCase() !== code.toLowerCase() ||
          !validDate || !validValue || !Number.isFinite(value)) {
        throw new Error("The index response contains an invalid series, date, or value.");
      }
      return { date, value, displayValue: String(rawValue) };
    }).sort((a, b) => a.date.localeCompare(b.date));
  }

  function searchIndices(indices, query, category) {
    const term = query.trim().toLowerCase();
    return indices.filter((index) =>
      (!category || index.category === category) &&
      `${index.name} ${index.code}`.toLowerCase().includes(term)
    );
  }

  function filterValues(values, start, end) {
    if (start && end && start > end) {
      throw new RangeError("The start date must be on or before the end date.");
    }
    return values.filter((point) =>
      (!start || point.date >= start) && (!end || point.date <= end)
    );
  }

  const api = { getAvailableIndices, getIndex, searchIndices, filterValues };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.ResearchApi = api;
})(globalThis);
