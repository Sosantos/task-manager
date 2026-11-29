"use client";
import Link from "next/link";
import type { Task } from "@/server/db";
import { Calendar, Pencil, Trash2 } from "lucide-react";
import { useTRPC } from "@/trpc/client";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { ConfirmDialog } from "./confirm-dialog";
export function TaskCard({ task }: { task: Task }) {
  const trpc = useTRPC();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  const deleteTask = useMutation(
    trpc.task.delete.mutationOptions({
      onSuccess: () => {
        setIsConfirmOpen(false);
        queryClient.invalidateQueries({ queryKey: trpc.task.list.pathKey() });
        router.push("/?status=deleted");
      },
      onError: () => setIsConfirmOpen(false),
    }),
  );

  return (
    <li
      className="
        grid grid-cols-[minmax(0,1fr)_auto]
        gap-x-4 gap-y-3
        rounded-xl border border-slate-200
        bg-white p-4
      "
    >
      <h2 className="text-lg font-semibold text-slate-800 wrap-break-word">
        {task.title}
      </h2>

      <div className="flex items-start gap-2">
        <Link
          href={`/tasks/${task.id}/edit`}
          className="text-sm underline"
          aria-label="Edit task"
        >
          <Pencil size={18} />
        </Link>

        <button
          type="button"
          aria-label="Delete task"
          disabled={deleteTask.isPending}
          onClick={() => setIsConfirmOpen(true)}
          className="cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Trash2 size={18} color="var(--error)" />
        </button>
      </div>

      {task.description && (
        <p className="col-span-2 text-base text-slate-500 wrap-break-word">
          {task.description}
        </p>
      )}

      <time
        dateTime={task.createdAt.toISOString()}
        className="col-span-2 flex items-center gap-2 text-sm text-neutral-600"
      >
        <Calendar size={16} />
        {task.createdAt
          .toLocaleDateString("en-US", {
            day: "numeric",
            month: "short",
            year: "numeric",
          })}
      </time>
      {deleteTask.error && (
        <p role="alert" className="col-span-2 text-sm text-[var(--error)]">
          {deleteTask.error.message}
        </p>
      )}

      <ConfirmDialog
        open={isConfirmOpen}
        title="Delete task?"
        message={`"${task.title}" will be permanently deleted.`}
        confirmLabel="Delete"
        isPending={deleteTask.isPending}
        onConfirm={() => deleteTask.mutate({ id: task.id })}
        onCancel={() => setIsConfirmOpen(false)}
      />
    </li>
  );
}
