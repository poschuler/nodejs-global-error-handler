import { Result } from "../shared/result.js";
import { type UserError, UserErrors } from "./user.error.js";
import type { User } from "./user.js";
import type { UserRepository } from "./user.repository.js";

export type GetUserDeps = {
  users: UserRepository;
};

export type GetUserInput = {
  id: string;
};

export class GetUser {
  public constructor(private readonly deps: GetUserDeps) {}

  public execute(input: GetUserInput): Result<User, UserError> {
    const user = this.deps.users.findById(input.id);

    if (user === undefined) {
      return Result.failure(UserErrors.notFound(input.id));
    }

    return Result.success(user);
  }
}
