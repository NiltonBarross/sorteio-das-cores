import {defineConfig} from '@playwright/test';

const remote = process.env.E2E_BASE_URL;
export default defineConfig({
  testDir:'e2e',
  timeout:90000,
  workers:1,
  use:{baseURL:remote || 'http://localhost:3100', channel:'chrome', screenshot:'only-on-failure'},
  webServer:remote ? undefined : {
    command:'node dev.js',
    url:'http://localhost:3100',
    env:{PORT:'3100', ROOM_DB:'.openai/local-e2e.sqlite'},
    reuseExistingServer:false
  }
});
