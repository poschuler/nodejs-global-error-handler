import * as z from "zod";

import { Result } from "../shared/result.js";
import {
  type ValidationError,
  ValidationErrors,
} from "../shared/validation.error.js";
import { Email } from "./email.vo.js";
import { type UserError, UserErrors } from "./user.error.js";
import { User } from "./user.js";
import type { UserRepository } from "./user.repository.js";

// Only the shape is checked here. Whether the values are acceptable is a domain
// rule (Email, User), so those errors come from the domain.
const RegisterUserBody = z.object({
  email: z.string(),
  name: z.string(),
});

export type RegisterUserDeps = {
  users: UserRepository;
};

export class RegisterUser {
  public constructor(private readonly deps: RegisterUserDeps) {}

  // Takes the raw body: validating it is part of the use case, so both
  // frameworks call this the same way.
  public execute(body: unknown): Result<User, ValidationError | UserError> {
    const input = RegisterUserBody.safeParse(body);

    if (!input.success) {
      return Result.failure(
        ValidationErrors.invalidBody(
          input.error.issues.map((issue) => ({
            field: issue.path.join("."),
            message: issue.message,
          })),
        ),
      );
    }

    const email = Email.create(input.data.email);

    if (!email.ok) {
      return email;
    }

    if (this.deps.users.existsByEmail(email.value)) {
      return Result.failure(UserErrors.emailTaken(email.value.value));
    }

    const result = User.create({
      id: this.deps.users.nextId(),
      email: email.value,
      name: input.data.name,
    });

    if (!result.ok) {
      return result;
    }

    this.deps.users.save(result.value);

    return result;
  }
}
