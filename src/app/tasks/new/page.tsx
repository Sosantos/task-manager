import Link from "next/link";
import { TaskForm } from "@/app/components/task-form";
import { ArrowLeft } from "lucide-react";

export default function NewTaskPage() {
  return (
    <main className="p-8">
      <Link href="/" className="breadcrumb-link">
        <ArrowLeft size={18} /> Back
      </Link>
      <h1 className="page-title">New task</h1>
      <TaskForm />
    </main>
  );
}
