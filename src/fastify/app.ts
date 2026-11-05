import { randomUUID } from "node:crypto";

import Fastify, { type FastifyInstance } from "fastify";

import { GetUser } from "../users/get-user.js";
import { RegisterUser } from "../users/register-user.js";
import { UserRepository } from "../users/user.repository.js";
import { errorHandler, notFoundHandler, sendProblem } from "./error-handler.js";

// Builds the app without listening, so the server and the demo can each start it.
export function createFastifyApp(): FastifyInstance {
  const users = new UserRepository();
  const registerUser = new RegisterUser({ users });
  const getUser = new GetUser({ users });

  const app = Fastify({
    // A UUID like Express's, instead of the default "req-1", "req-2"...
    genReqId: () => randomUUID(),
  });

  app.setErrorHandler(errorHandler);
  app.setNotFoundHandler(notFoundHandler);

  app.post("/users", (request, reply) => {
    const result = registerUser.execute(request.body);

    if (!result.ok) {
      return sendProblem(request, reply, result.error);
    }

    return reply.code(201).send(result.value);
  });

  app.get<{ Params: { id: string } }>("/users/:id", (request, reply) => {
    const result = getUser.execute({ id: request.params.id });

    if (!result.ok) {
      return sendProblem(request, reply, result.error);
    }

    return reply.code(200).send(result.value);
  });

  // A rejected promise reaches the error handler, as in Express 5.
  app.get("/boom", async () => {
    throw new Error("database connection refused");
  });

  return app;
}
