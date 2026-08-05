import { afterAll, afterEach, beforeAll } from "vitest";

import "./env-defaults";
import "./setup-tests";
import { server } from "./msw/server";

beforeAll(() => server.listen({ onUnhandledRequest: "bypass" }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());
