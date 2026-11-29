import { z } from "zod";
import { router, publicProcedure } from "../trpc";
import { tasks, type Task } from "../db";
import { TRPCError } from "@trpc/server";

export const taskRouter = router({
  create: publicProcedure
    .input(
      z.object({
        title: z.string().trim().min(1, "Title is required"),
        description: z.string().trim().optional(),
      }),
    )
    .mutation(({ input }) => {
      const task: Task = {
        title: input.title,
        description: input.description ?? "",
        id: crypto.randomUUID(),
        createdAt: new Date(),
      };

      tasks.push(task);
      return task;
    }),

  getById: publicProcedure
    .input(
      z.object({
        id: z.string().trim(),
      }),
    )
    .query(({ input }) => {
      const id = input.id;
      const task = tasks.find((t) => t.id === id);
      if (!task)
        throw new TRPCError({ code: "NOT_FOUND", message: "Task not found" });

      return task;
    }),

  update: publicProcedure
    .input(
      z.object({
        id: z.string().trim(),
        title: z.string().trim().min(1, "Title is required"),
        description: z.string().trim().optional(),
      }),
    )
    .mutation(({ input }) => {
      const id = input.id;
      const task = tasks.find((t) => t.id === id);
      if (!task)
        throw new TRPCError({ code: "NOT_FOUND", message: "Task not found" });

      task.title = input.title;
      task.description = input.description ?? "";

      return task;
    }),

  delete: publicProcedure
    .input(
      z.object({
        id: z.string().trim(),
      }),
    )
    .mutation(({ input }) => {
      const id = input.id;
      const index = tasks.findIndex((t) => t.id === id);
      if (index < 0)
        throw new TRPCError({ code: "NOT_FOUND", message: "Task not found" });

      const [removed] = tasks.splice(index, 1);

      return removed;
    }),

  list: publicProcedure
    .input(
      z.object({
        limit: z.number().min(1).max(50).default(10),
        cursor: z.string().nullish(),
      }),
    )
    .query(({ input }) => {
      const sorted = [...tasks].reverse();

      const start = input.cursor
        ? sorted.findIndex((t) => t.id === input.cursor) + 1
        : 0;

      const items = sorted.slice(start, start + input.limit);

      const hasMore = start + input.limit < sorted.length;
      const nextCursor = hasMore ? items[items.length - 1].id : null;

      return { items, nextCursor };
    }),
});
