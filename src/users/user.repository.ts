import type { Email } from "./email.vo.js";
import type { User } from "./user.js";

// In memory. Ids are sequential per instance, so two apps that receive the
// same requests return the same ids.
export class UserRepository {
  private readonly users = new Map<string, User>();
  private lastId = 0;

  public nextId(): string {
    this.lastId += 1;
    return String(this.lastId);
  }

  public findById(id: string): User | undefined {
    return this.users.get(id);
  }

  public existsByEmail(email: Email): boolean {
    return [...this.users.values()].some((user) => user.email === email.value);
  }

  public save(user: User): void {
    this.users.set(user.id, user);
  }
}
