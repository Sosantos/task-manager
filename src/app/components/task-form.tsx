"use client";

import { useState, type SubmitEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTRPC } from "@/trpc/client";
import type { Task } from "@/server/db";

export function TaskForm({ task }: { task?: Task }) {
  const trpc = useTRPC();
  const router = useRouter();
  const queryClient = useQueryClient();
  const isEditing = task !== undefined;

  const [title, setTitle] = useState(task?.title ?? "");
  const [description, setDescription] = useState(task?.description ?? "");
  const [validationError, setValidationError] = useState<string | null>(null);

  const createTask = useMutation(
    trpc.task.create.mutationOptions({
      onSuccess: () => {
        queryClient.removeQueries({ queryKey: trpc.task.list.pathKey() });
        router.push("/?status=created");
      },
    }),
  );
  const updateTask = useMutation(
    trpc.task.update.mutationOptions({
      onSuccess: () => {
        queryClient.removeQueries({ queryKey: trpc.task.list.pathKey() });
        router.push("/?status=updated");
      },
    }),
  );

  const mutation = isEditing ? updateTask : createTask;
  const errorMessage = validationError ?? mutation.error?.message;

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    if (title.trim() === "") {
      setValidationError("Title is required");
      return;
    }

    setValidationError(null);

    if (isEditing) {
      updateTask.mutate({ id: task.id, title, description });
    } else {
      createTask.mutate({ title, description });
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="flex max-w-md flex-col gap-4"
    >
      <label className="flex flex-col gap-1">
        <span className="font-semibold">Title *</span>
        <input
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          disabled={mutation.isPending}
          aria-invalid={validationError !== null}
          className="rounded-lg border border-[var(--border)] bg-white p-2"
        />
      </label>

      <label className="flex flex-col gap-1">
        <span className="font-semibold">Description</span>
        <textarea
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          disabled={mutation.isPending}
          rows={4}
          className="rounded-lg border border-[var(--border)] bg-white p-2"
        />
      </label>

      {errorMessage && (
        <p role="alert" className="text-[var(--error)]">
          {errorMessage}
        </p>
      )}

      <div className="items-center gap-4 flex">
        <button
          type="submit"
          disabled={mutation.isPending}
          className="btn-primary"
        >
          {mutation.isPending
            ? "Saving..."
            : isEditing
              ? "Save changes"
              : "Create task"}
        </button>
        <Link href="/" className="btn-danger">
          Cancel
        </Link>
      </div>
    </form>
  );
}
