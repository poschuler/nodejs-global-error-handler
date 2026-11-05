import { randomUUID } from "node:crypto";

import express, { type Express } from "express";

import { GetUser } from "../users/get-user.js";
import { RegisterUser } from "../users/register-user.js";
import { UserRepository } from "../users/user.repository.js";
import { errorHandler, notFoundHandler, sendProblem } from "./error-handler.js";

// Every request carries an id, like Fastify's request.id.
declare global {
  namespace Express {
    interface Request {
      id: string;
    }
  }
}

// Builds the app without listening, so the server and the demo can each start it.
export function createExpressApp(): Express {
  const users = new UserRepository();
  const registerUser = new RegisterUser({ users });
  const getUser = new GetUser({ users });

  const app = express();

  // First, so even a request with a malformed body has an id.
  app.use((req, _res, next) => {
    req.id = randomUUID();
    next();
  });
  app.use(express.json());

  app.post("/users", (req, res) => {
    const result = registerUser.execute(req.body);

    if (!result.ok) {
      return sendProblem(req, res, result.error);
    }

    res.status(201).json(result.value);
  });

  app.get("/users/:id", (req, res) => {
    const result = getUser.execute({ id: req.params.id });

    if (!result.ok) {
      return sendProblem(req, res, result.error);
    }

    res.status(200).json(result.value);
  });

  // In Express 5 a rejected promise reaches the error handler on its own.
  // Express 4 needed a wrapper or a try/catch for this.
  app.get("/boom", async () => {
    throw new Error("database connection refused");
  });

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
