import { once } from "node:events";
import { isDeepStrictEqual, styleText } from "node:util";

import { createExpressApp } from "./express/app.js";
import { createFastifyApp } from "./fastify/app.js";

type Case = {
  label: string;
  method: "GET" | "POST";
  path: string;
  body?: string;
  status: number;
  code?: string;
};

const ANA = '{"email":"ana@example.com","name":"Ana"}';

const BOOM: Case = {
  label: "GET /boom",
  method: "GET",
  path: "/boom",
  status: 500,
  code: "Http.unexpected",
};

// In order: case 2 needs the user from case 1, case 3 reads it back.
const CASES: Case[] = [
  {
    label: "POST /users",
    method: "POST",
    path: "/users",
    body: ANA,
    status: 201,
  },
  {
    label: "POST /users (again)",
    method: "POST",
    path: "/users",
    // Another case, the same email: Email normalizes it before the check.
    body: '{"email":"ANA@example.com","name":"Ana"}',
    status: 409,
    code: "User.emailTaken",
  },
  { label: "GET /users/1", method: "GET", path: "/users/1", status: 200 },
  {
    label: "GET /users/999",
    method: "GET",
    path: "/users/999",
    status: 404,
    code: "User.notFound",
  },
  {
    label: "POST /users (bad JSON)",
    method: "POST",
    path: "/users",
    body: '{"email":',
    status: 400,
    code: "Http.malformedJson",
  },
  {
    label: "POST /users (no name)",
    method: "POST",
    path: "/users",
    body: '{"email":"ben@example.com"}',
    status: 422,
    code: "Validation.invalidBody",
  },
  {
    label: "POST /users (blank name)",
    method: "POST",
    path: "/users",
    body: '{"email":"ben@example.com","name":"   "}',
    status: 422,
    code: "User.invalidName",
  },
  {
    label: "POST /users (bad email)",
    method: "POST",
    path: "/users",
    body: '{"email":"nope","name":"Ben"}',
    status: 422,
    code: "User.invalidEmail",
  },
  BOOM,
  {
    label: "GET /nope",
    method: "GET",
    path: "/nope",
    status: 404,
    code: "Http.routeNotFound",
  },
];

const LABEL_WIDTH = 24;

type Answer = { status: number; body: unknown };

async function send(baseUrl: string, c: Case): Promise<Answer> {
  const response = await fetch(new URL(c.path, baseUrl), {
    method: c.method,
    ...(c.body === undefined
      ? {}
      : { headers: { "content-type": "application/json" }, body: c.body }),
  });
  const body: unknown = await response.json();
  return { status: response.status, body };
}

// The request id is random by design, so it is left out of the comparison.
function withoutRequestId(body: unknown): unknown {
  if (typeof body !== "object" || body === null || !("requestId" in body)) {
    return body;
  }

  const { requestId: _requestId, ...rest } = body;
  return rest;
}

function codeOf(body: unknown): string | undefined {
  if (
    typeof body === "object" &&
    body !== null &&
    "code" in body &&
    typeof body.code === "string"
  ) {
    return body.code;
  }

  return undefined;
}

function statusCell(answer: Answer, expected: number): string {
  const passed = answer.status === expected;
  const mark = passed ? styleText("green", "✓") : styleText("red", "✗");
  return `${answer.status} ${mark}`;
}

// Port 0: the OS picks a free port, so the demo never collides with a server.
const expressServer = createExpressApp().listen(0);
await once(expressServer, "listening");
// address() is a string only for pipes and null before listening.
const address = expressServer.address();
if (address === null || typeof address === "string") {
  throw new Error("Express is not listening on a TCP port");
}
const expressUrl = `http://localhost:${address.port}`;

const fastify = createFastifyApp();
const fastifyUrl = await fastify.listen({ port: 0 });

// /boom logs its stack through console.error. That log is silenced in the table
// and shown once below, next to the responses. Any other log is a real failure,
// so it stays visible.
const consoleError = console.error.bind(console);

console.log(
  styleText("dim", `${"".padEnd(LABEL_WIDTH)}  express  fastify  code`),
);

let failures = 0;

for (const c of CASES) {
  if (c === BOOM) {
    console.error = () => {};
  }

  const e = await send(expressUrl, c);
  const f = await send(fastifyUrl, c);

  console.error = consoleError;

  const sameBody = isDeepStrictEqual(
    withoutRequestId(e.body),
    withoutRequestId(f.body),
  );
  const expectedCode = codeOf(e.body) === c.code && codeOf(f.body) === c.code;
  const passed =
    e.status === c.status && f.status === c.status && expectedCode && sameBody;

  if (!passed) {
    failures++;
  }

  const code = codeOf(e.body) ?? "—";

  console.log(
    `${c.label.padEnd(LABEL_WIDTH)}  ` +
      `${statusCell(e, c.status)}    ${statusCell(f, c.status)}    ` +
      (expectedCode
        ? code
        : styleText("red", `${code} (expected ${c.code ?? "none"})`)) +
      (sameBody ? "" : styleText("red", "  DIFFERENT BODY")),
  );
}

console.log(
  failures === 0
    ? styleText(
        "green",
        `\nAll ${CASES.length} cases match: same status, code and body on both frameworks.`,
      )
    : styleText("red", `\n${failures} of ${CASES.length} cases failed.`),
);

console.log(
  styleText("bold", `\n--- What the handler keeps for ${BOOM.label} ---`),
);

for (const [name, url] of [
  ["express", expressUrl],
  ["fastify", fastifyUrl],
] as const) {
  console.log(styleText("dim", `\n${name} logged:`));
  const { body } = await send(url, BOOM);
  console.log(styleText("dim", `${name} answered:`), JSON.stringify(body));
}

expressServer.close();
await fastify.close();

process.exitCode = failures === 0 ? 0 : 1;
