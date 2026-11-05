import { createFastifyApp } from "./app.js";

const PORT = 3002;

// If listening fails, the rejection ends the process with its stack.
await createFastifyApp().listen({ port: PORT });

console.log(`Fastify listening on http://localhost:${PORT}`);
