"use client";

import { useEffect, useRef } from "react";
import { useInfiniteQuery } from "@tanstack/react-query";
import { useTRPC } from "@/trpc/client";
import type { Task } from "@/server/db";
import { TASKS_PAGE_SIZE } from "@/lib/constants";
import { TaskCard } from "./task-card";

type TaskPage = { items: Task[]; nextCursor: string | null };

export function TaskList({ initialPage }: { initialPage: TaskPage }) {
  const trpc = useTRPC();
  const sentinelRef = useRef<HTMLDivElement>(null);

  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isError } =
    useInfiniteQuery(
      trpc.task.list.infiniteQueryOptions(
        { limit: TASKS_PAGE_SIZE },
        {
          getNextPageParam: (lastPage) => lastPage.nextCursor,
          initialData: { pages: [initialPage], pageParams: [null] },
        },
      ),
    );

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || !hasNextPage) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !isFetchingNextPage) fetchNextPage();
      },
      { rootMargin: "200px" },
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const tasks = data.pages.flatMap((page) => page.items);

  return (
    <>
      {tasks.length === 0 ? (
        <p>No tasks yet</p>
      ) : (
        <ul className="grid gap-4">
          {tasks.map((task) => (
            <TaskCard key={task.id} task={task} />
          ))}
        </ul>
      )}

      <div
        ref={sentinelRef}
        className="py-6 text-center text-sm text-[var(--text-secondary)]"
      >
        {isFetchingNextPage && "Loading more tasks..."}
        {isError && (
          <button
            type="button"
            onClick={() => fetchNextPage()}
            className="btn-primary"
          >
            Could not load more tasks. Try again
          </button>
        )}
        {!hasNextPage && "You have reached the end of the list"}
      </div>
    </>
  );
}
