import {
  type ApplicationError,
  applicationError,
} from "./application-error.js";

export type FieldError = {
  readonly field: string;
  readonly message: string;
};

// The body reads as JSON but does not have the expected shape.
export const ValidationErrors = {
  invalidBody: (errors: readonly FieldError[]) => ({
    ...applicationError(
      "Validation.invalidBody",
      "The request body is invalid.",
    ),
    errors,
  }),
} as const;

export type ValidationError = ApplicationError<"Validation.invalidBody"> & {
  readonly errors: readonly FieldError[];
};
