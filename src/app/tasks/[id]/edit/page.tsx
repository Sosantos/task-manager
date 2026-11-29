import Link from "next/link";
import { notFound } from "next/navigation";
import { TRPCError } from "@trpc/server";
import { serverCaller } from "@/trpc/server";
import { TaskForm } from "@/app/components/task-form";
import { ArrowLeft } from "lucide-react";

export default async function EditTaskPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const task = await serverCaller.task.getById({ id }).catch((error) => {
    if (error instanceof TRPCError && error.code === "NOT_FOUND") notFound();
    throw error;
  });

  return (
    <main className="p-8">
      <Link href="/" className="breadcrumb-link">
        <ArrowLeft size={18} /> Back
      </Link>
      <h1 className="page-title">Edit task</h1>
      <TaskForm task={task} />
    </main>
  );
}
