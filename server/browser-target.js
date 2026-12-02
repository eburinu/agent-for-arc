"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { randomUUID } = require("node:crypto");

const ARC_ORIGIN = "chrome-extension://dllpmmijlpleaoifjffigbcilgmhjpla";
const NAMES = { arc: "Arc", chrome: "Chrome", search: "Search", zen: "Zen" };
const BROWSERS = Object.keys(NAMES);
const CHROMIUM_ORIGIN = /^chrome-extension:\/\/[a-p]{32}$/;
const GECKO_ORIGIN = /^moz-extension:\/\/[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/;

function readBrowsers(dir) {
  let saved;
  try {
    saved = JSON.parse(fs.readFileSync(path.join(dir, "browser.json"), "utf8"));
  } catch (error) {
    if (error.code === "ENOENT") return { selected: "arc", origins: { arc: ARC_ORIGIN } };
    throw error;
  }
  const { selected, origins } = saved;
  if (!BROWSERS.includes(selected) || origins?.arc !== ARC_ORIGIN ||
      (origins.chrome !== undefined && !CHROMIUM_ORIGIN.test(origins.chrome)) ||
      (origins.search !== undefined && !CHROMIUM_ORIGIN.test(origins.search)) ||
      (origins.zen !== undefined && !GECKO_ORIGIN.test(origins.zen)) ||
      !origins[selected]) {
    throw new Error("Invalid browser selection in browser.json");
  }
  return { selected, origins };
}

function writeBrowsers(dir, { selected, origins }) {
  fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
  const temporary = path.join(dir, `.browser-${randomUUID()}`);
  try {
    fs.writeFileSync(temporary, JSON.stringify({ selected, origins }, null, 2) + "\n", { mode: 0o600, flag: "wx" });
    fs.renameSync(temporary, path.join(dir, "browser.json"));
  } finally {
    fs.rmSync(temporary, { force: true });
  }
}

function configureBrowser(dir, browser, origin) {
  const pattern = ["chrome", "search"].includes(browser) ? CHROMIUM_ORIGIN : browser === "zen" ? GECKO_ORIGIN : null;
  if (!pattern || typeof origin !== "string" || !pattern.test(origin)) {
    throw new Error("Provide the exact chrome-extension:// ID for Chrome or Search, or moz-extension:// UUID for Zen.");
  }
  const config = readBrowsers(dir);
  if (Object.entries(config.origins).some(([name, value]) => name !== browser && value === origin)) {
    throw new Error("This extension origin belongs to another browser.");
  }
  if (config.origins[browser] && config.origins[browser] !== origin) {
    throw new Error(`${NAMES[browser]} is paired to a different profile or extension folder.`);
  }
  if (config.origins[browser] === origin) return config;
  config.origins[browser] = origin;
  writeBrowsers(dir, config);
  return config;
}

function selectBrowser(dir, browser) {
  const config = readBrowsers(dir);
  if (!BROWSERS.includes(browser)) throw new Error("Choose arc, chrome, search, or zen.");
  if (!config.origins[browser]) throw new Error(`${NAMES[browser]} is not paired with the local bridge yet.`);
  config.selected = browser;
  writeBrowsers(dir, config);
  return config;
}

const selectionTools = [{
  name: "browser_status",
  description: "See the selected browser and which browsers are paired with the local connector.",
  inputSchema: { type: "object", properties: {} },
}, {
  name: "browser_select",
  description: "Switch to a paired browser when the user explicitly names Arc, Chrome, Search, or Zen. Start with a new tab or list tabs after switching.",
  inputSchema: { type: "object", properties: { browser: { type: "string", enum: BROWSERS } }, required: ["browser"] },
}];

module.exports = { readBrowsers, configureBrowser, selectBrowser, selectionTools, NAMES };
