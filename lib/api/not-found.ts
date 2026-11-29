import "server-only";
import { notFound } from "next/navigation";
import { ApiError } from "./client";

/** 👤 Joshua — si el API responde 404 (o 400 por id inválido), muestra la página not-found de Next. */
export async function orNotFound<T>(promise: Promise<T>): Promise<T> {
  try {
    return await promise;
  } catch (error) {
    if (error instanceof ApiError && (error.status === 404 || error.status === 400)) notFound();
    throw error;
  }
}
