import {
  type ApplicationError,
  applicationError,
} from "../shared/application-error.js";

// Returned by the users module: expected failures.
export const UserErrors = {
  emailTaken: (email: string) =>
    applicationError(
      "User.emailTaken",
      `A user with email ${email} already exists.`,
    ),
  notFound: (id: string) =>
    applicationError("User.notFound", `User ${id} was not found.`),
  invalidEmail: () =>
    applicationError(
      "User.invalidEmail",
      "Email must look like name@domain.tld.",
    ),
  invalidName: () =>
    applicationError("User.invalidName", "Name must not be blank."),
} as const;

export type UserError = ApplicationError<
  "User.invalidEmail" | "User.emailTaken" | "User.notFound" | "User.invalidName"
>;
