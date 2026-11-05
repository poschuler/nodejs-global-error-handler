import { errorCodes, type FastifyReply, type FastifyRequest } from "fastify";

import { HttpErrors } from "../http/http.error.js";
import { logError } from "../http/log-error.js";
import { type AnyError, toProblem } from "../http/problem-details.js";

// Used by the routes for expected failures and by the handlers below.
export function sendProblem(
  request: FastifyRequest,
  reply: FastifyReply,
  error: AnyError,
): FastifyReply {
  const problem = toProblem(error, {
    instance: pathOf(request),
    requestId: request.id,
  });
  return reply
    .code(problem.status)
    .type("application/problem+json")
    .send(problem);
}

// Passed to setNotFoundHandler: no route matched.
export function notFoundHandler(
  request: FastifyRequest,
  reply: FastifyReply,
): FastifyReply {
  return sendProblem(
    request,
    reply,
    HttpErrors.routeNotFound(request.method, pathOf(request)),
  );
}

// Passed to setErrorHandler: everything a route or hook throws ends up here.
export function errorHandler(
  error: unknown,
  request: FastifyRequest,
  reply: FastifyReply,
): FastifyReply {
  if (isMalformedJson(error)) {
    return sendProblem(request, reply, HttpErrors.malformedJson());
  }

  logError(request.id, error);
  return sendProblem(request, reply, HttpErrors.unexpected());
}

// Fastify's JSON parser fails with one of these when the body is not JSON.
function isMalformedJson(error: unknown): boolean {
  return (
    error instanceof errorCodes.FST_ERR_CTP_INVALID_JSON_BODY ||
    error instanceof errorCodes.FST_ERR_CTP_EMPTY_JSON_BODY
  );
}

// request.url keeps the query string; Express's req.path does not.
function pathOf(request: FastifyRequest): string {
  return request.url.split("?")[0];
}
