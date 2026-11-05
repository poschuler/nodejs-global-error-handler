import {
  type ApplicationError,
  applicationError,
} from "../shared/application-error.js";

// Produced by the HTTP layer: the request never reached a use case, or
// something broke.
export const HttpErrors = {
  malformedJson: () =>
    applicationError(
      "Http.malformedJson",
      "The request body is not valid JSON.",
    ),
  routeNotFound: (method: string, path: string) =>
    applicationError(
      "Http.routeNotFound",
      `No route matches ${method} ${path}.`,
    ),
  unexpected: () =>
    applicationError("Http.unexpected", "An unexpected error occurred."),
} as const;

export type HttpError = ApplicationError<
  "Http.malformedJson" | "Http.routeNotFound" | "Http.unexpected"
>;
