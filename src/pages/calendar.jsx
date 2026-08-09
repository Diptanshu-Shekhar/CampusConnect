import { useState } from "react";
import { DashboardSidebar } from "../components/DashboardSidebar.jsx";
import { DashboardHeader } from "../components/DashboardHeader.jsx";

const recentEvents = [
    { day: 1, weekday: "Monday", title: "Cryptography AAT" },
    { day: 2, weekday: "Tuesday", title: "TFCS Quiz" },
    { day: 3, weekday: "Wednesday", title: "Maths AAT" },
    { day: 4, weekday: "Thursday", title: "UHV Submission" },
    { day: 5, weekday: "Friday", title: "PAPERS" },
    { day: 6, weekday: "Saturday", title: "Rotaract Event" },
    { day: 7, weekday: "Sunday", title: "" },
];

function TaskRow({ task, onRemove }) {
    return (
        <li className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-lg px-2.5 py-1.5">
            <span className="w-2 h-2 rounded-full bg-green-500 shrink-0" />
            <span className="flex-1 text-sm text-gray-700 truncate">{task}</span>
            <button
                type="button"
                onClick={onRemove}
                className="text-gray-400 hover:text-red-500 text-xs shrink-0"
                aria-label="Remove task"
            >
                ✕
            </button>
        </li>
    );
}

const weekDays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const september = [
    false, false, false, false, true, true, false,
    true, false, true, false, true, true, false,
    false, true, false, true, false, false, true,
    true, false, true, false, false, true, true, false,
];
const october = [
    true, false, false, true, true, false, false,
    true, false, true, false, true, true, false,
    false, true, false, true, false, false, true,
    true, false, true, false, false, true, true, false,
];

function CalendarGrid({ month, data }) {
    return (
        <div className="bg-white rounded-xl p-4 shadow w-72 mb-4">
            <div className="font-semibold mb-2">{month}</div>
            <div className="grid grid-cols-7 gap-2 mb-2 text-xs font-bold text-center">
                {weekDays.map((d, i) => (
                    <div key={i} className={d === "Sun" ? "text-orange-500" : ""}>
                        {d}
                    </div>
                ))}
            </div>
            <div className="grid grid-cols-7 gap-2">
                {data.map((_, idx) => {
                    const dayNum = idx + 1;
                    const weekdayIdx = idx % 7;
                    const isSunday = weekdayIdx === 6;
                    return (
                        <div
                            key={idx}
                            className={`relative w-10 h-10 flex items-center justify-center rounded 
                                ${isSunday ? "bg-orange-400" : "bg-green-400"} 
                                text-white font-bold`}
                        >
                            {dayNum}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

export function Calendar() {
    const [recentTasks, setRecentTasks] = useState(() =>
        recentEvents.map((event) => (event.title ? [event.title] : []))
    );
    const [addingTaskIdx, setAddingTaskIdx] = useState(null);
    const [taskInput, setTaskInput] = useState("");

    function startAddingTask(idx) {
        setAddingTaskIdx(idx);
        setTaskInput("");
    }

    function submitTask(idx) {
        const trimmed = taskInput.trim();
        if (!trimmed) return;

        setRecentTasks((tasks) => {
            const newTasks = tasks.map((arr) => [...arr]);
            newTasks[idx] = [...newTasks[idx], trimmed];
            return newTasks;
        });
        setAddingTaskIdx(null);
        setTaskInput("");
    }

    function removeTask(eventIdx, taskIdx) {
        setRecentTasks((tasks) => {
            const newTasks = tasks.map((arr) => [...arr]);
            newTasks[eventIdx] = newTasks[eventIdx].filter((_, i) => i !== taskIdx);
            return newTasks;
        });
    }

    function cancelAddingTask() {
        setAddingTaskIdx(null);
        setTaskInput("");
    }

    return (
        <div className="min-h-screen bg-gray-200 flex">
            <DashboardSidebar className="h-[100vh] m-6 mr-0 self-start sticky top-0" />

            <div className="flex-1 flex flex-col">
                <DashboardHeader placeholder="Great to see you!" />

                <main className="flex-1 flex flex-col items-center px-6 pb-6">
                    <div className="flex items-center justify-between w-full mb-4">
                        <h1 className="text-3xl font-bold text-center flex-1">Calendar</h1>
                        <button className="bg-green-500 hover:bg-green-600 text-white font-semibold px-8 py-2 rounded-lg shadow ml-4">
                            Schedule
                        </button>
                    </div>
                    <div className="flex gap-8">
                        <div>
                            <CalendarGrid month="September" data={september} />
                            <CalendarGrid month="October" data={october} />
                        </div>
                        <div className="bg-white rounded-xl shadow p-6 w-96">
                            <div className="text-xl font-bold mb-4">Recent</div>
                            {recentEvents.map((event, idx) => {
                                const tasks = recentTasks[idx];

                                return (
                                <div key={idx} className="py-3 border-b border-gray-100 last:border-b-0">
                                    <div className="flex items-start gap-3">
                                        <div className="w-8 text-2xl font-bold shrink-0 leading-none pt-1">
                                            {event.day}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="text-xs text-gray-500 mb-2">{event.weekday}</div>

                                            {tasks.length > 0 ? (
                                                <ul className="space-y-1.5">
                                                    {tasks.map((task, tIdx) => (
                                                        <TaskRow
                                                            key={tIdx}
                                                            task={task}
                                                            onRemove={() => removeTask(idx, tIdx)}
                                                        />
                                                    ))}
                                                </ul>
                                            ) : (
                                                addingTaskIdx !== idx && (
                                                    <p className="text-sm text-gray-400 italic">No tasks yet</p>
                                                )
                                            )}

                                            {addingTaskIdx === idx && (
                                                <div className={`flex items-center gap-2 ${tasks.length > 0 ? "mt-2" : ""}`}>
                                                    <input
                                                        autoFocus
                                                        type="text"
                                                        value={taskInput}
                                                        onChange={(e) => setTaskInput(e.target.value)}
                                                        onKeyDown={(e) => {
                                                            if (e.key === "Enter") submitTask(idx);
                                                            if (e.key === "Escape") cancelAddingTask();
                                                        }}
                                                        placeholder="Enter task..."
                                                        className="flex-1 min-w-0 text-sm px-3 py-1.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-400"
                                                    />
                                                    <button
                                                        type="button"
                                                        onClick={() => submitTask(idx)}
                                                        className="bg-green-500 hover:bg-green-600 text-white px-3 py-1.5 rounded-lg text-xs font-medium shrink-0"
                                                    >
                                                        Save
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={cancelAddingTask}
                                                        className="text-gray-500 hover:text-gray-700 px-2 py-1.5 text-xs shrink-0"
                                                    >
                                                        Cancel
                                                    </button>
                                                </div>
                                            )}
                                        </div>

                                        {addingTaskIdx !== idx && (
                                            <button
                                                type="button"
                                                className="bg-green-500 hover:bg-green-600 text-white px-3 py-1.5 rounded-lg text-xs font-medium shrink-0 mt-1"
                                                onClick={() => startAddingTask(idx)}
                                            >
                                                Add Task
                                            </button>
                                        )}
                                    </div>
                                </div>
                            );
                            })}
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
}
