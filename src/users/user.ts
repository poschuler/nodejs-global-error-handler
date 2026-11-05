import { Result } from "../shared/result.js";
import type { Email } from "./email.vo.js";
import { type UserError, UserErrors } from "./user.error.js";

export class User {
  private constructor(
    public readonly id: string,
    public readonly email: string,
    public readonly name: string,
  ) {}

  public static create(props: {
    id: string;
    email: Email;
    name: string;
  }): Result<User, UserError> {
    const name = props.name.trim();

    if (name === "") {
      return Result.failure(UserErrors.invalidName());
    }

    return Result.success(new User(props.id, props.email.value, name));
  }
}
