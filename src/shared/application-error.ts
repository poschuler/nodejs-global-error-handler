// An error is a plain value: a code the client can branch on, and a detail
// that is safe to show.
export type ApplicationError<C extends string> = {
  readonly code: C;
  readonly detail: string;
};

export function applicationError<C extends string>(
  code: C,
  detail: string,
): ApplicationError<C> {
  return { code, detail };
}
