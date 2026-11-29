import { initTRPC } from "@trpc/server";
import superjson from "superjson";
import { ZodError } from "zod";

const t = initTRPC.create({
  transformer: superjson,
  errorFormatter({ shape, error }) {
    const zodError = error.cause instanceof ZodError ? error.cause : null;

    return {
      ...shape,
      message: zodError?.issues[0]?.message ?? shape.message,
    };
  },
});

export const router = t.router;

export const publicProcedure = t.procedure;
