import { createExpressApp } from "./app.js";

const PORT = 3001;

createExpressApp().listen(PORT, (error) => {
  // Express 5 passes the listen error here instead of emitting it.
  if (error) {
    throw error;
  }

  console.log(`Express listening on http://localhost:${PORT}`);
});
