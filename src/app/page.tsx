import Link from "next/link";
import { serverCaller } from "@/trpc/server";
import { TaskList } from "./components/task-list";
import { Plus } from "lucide-react";
import { TASKS_PAGE_SIZE } from "@/lib/constants";
export const dynamic = "force-dynamic";

const statusMessages: Record<string, string> = {
  created: "Task created successfully",
  updated: "Task updated successfully",
  deleted: "Task deleted successfully",
};

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;
  const statusMessage = status ? statusMessages[status] : undefined;
  const firstPage = await serverCaller.task.list({ limit: TASKS_PAGE_SIZE });

  return (
    <main className="p-8">
      <h1 className="page-title">Task Manager</h1>
      {statusMessage && (
        <p role="status" className="mb-4 text-[var(--success)]">
          {statusMessage}
        </p>
      )}
      <Link href="/tasks/new" className=" btn-primary mb-4  ">
        <Plus /> New task
      </Link>
      <TaskList initialPage={firstPage} />
    </main>
  );
}
