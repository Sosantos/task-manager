const baseUrl = process.env.API_URL ?? "http://localhost:3000";

const actions = ["Review", "Update", "Check", "Schedule", "Finish"];

const subjects = [
  {
    name: "weekly report",
    detail: "Include the main numbers from the last sprint.",
  },
  { name: "grocery list", detail: "Remember fruit, bread and coffee." },
  {
    name: "team meeting notes",
    detail: "Share the action items with everyone.",
  },
  { name: "project roadmap", detail: "Align priorities for the next quarter." },
  {
    name: "email inbox",
    detail: "Archive old threads and reply to pending ones.",
  },
  {
    name: "budget spreadsheet",
    detail: "Compare planned and actual expenses.",
  },
  {
    name: "workout routine",
    detail: "Three sessions this week, thirty minutes each.",
  },
  { name: "reading list", detail: "Pick the next book and set a weekly goal." },
  { name: "home office desk", detail: "Sort cables and recycle old papers." },
  {
    name: "travel itinerary",
    detail: "Confirm the dates and the hotel booking.",
  },
];

const mockTasks = actions.flatMap((action, actionIndex) =>
  subjects.map((subject, subjectIndex) => ({
    title: `${action} ${subject.name}`,
    description: `${subject.detail} (Task #${actionIndex * subjects.length + subjectIndex + 1})`,
  })),
);

async function createTask(task) {
  const response = await fetch(`${baseUrl}/api/trpc/task.create`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ json: task }),
  });

  if (!response.ok) {
    throw new Error(
      `Failed to create "${task.title}": HTTP ${response.status}`,
    );
  }
}

async function main() {
  console.log(`Creating ${mockTasks.length} tasks at ${baseUrl}...`);

  for (const task of mockTasks) {
    await createTask(task);
  }

  console.log(`Done: ${mockTasks.length} tasks created.`);
}

main().catch((error) => {
  console.error(
    error.cause?.code === "ECONNREFUSED"
      ? `Could not reach ${baseUrl}. Is "npm run dev" running?`
      : error.message,
  );
  process.exit(1);
});
