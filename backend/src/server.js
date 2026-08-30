import { createApp, logStartup } from './app.js';
import { env } from './env.js';

const app = createApp();

app.listen(env.PORT, async () => {
  console.log(`[plaidlibs-backend] listening on http://localhost:${env.PORT}`);
  await logStartup();
});
