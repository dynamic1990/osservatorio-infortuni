import { defineConfig, devices } from "@playwright/test";

/* Il test di movimento parla con il sito costruito davvero: `next start` sulla
   porta 3000. Non usa la dev server, perché la dev server non riproduce
   l'HTML statico e quindi non vedrebbe né le date né l'idratazione. */
export default defineConfig({
  testDir: "./tests/motion",
  timeout: 30_000,
  fullyParallel: false,
  workers: 1,
  reporter: [["list"]],
  use: {
    baseURL: "http://127.0.0.1:3000",
    ...devices["Desktop Chrome"],
  },
  webServer: {
    command: "npm start",
    url: "http://127.0.0.1:3000",
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
