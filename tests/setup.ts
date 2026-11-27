import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";

afterEach(() => cleanup());

// "server-only" lanza error fuera de un Server Component; en tests lo neutralizamos.
vi.mock("server-only", () => ({}));
