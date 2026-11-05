import { Result } from "../shared/result.js";
import { type UserError, UserErrors } from "./user.error.js";

const EMAIL_PATTERN = /^[^\s@.]+(?:\.[^\s@.]+)*@[^\s@.]+(?:\.[^\s@.]+)+$/;

export class Email {
  private constructor(public readonly value: string) {}

  public static create(raw: string): Result<Email, UserError> {
    const normalized = raw.trim().toLowerCase();

    if (!EMAIL_PATTERN.test(normalized)) {
      return Result.failure(UserErrors.invalidEmail());
    }

    return Result.success(new Email(normalized));
  }
}
