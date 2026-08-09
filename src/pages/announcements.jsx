import { useEffect, useState } from "react";
import axios from "axios";
import { DashboardSidebar } from "../components/DashboardSidebar.jsx";
import { DashboardHeader } from "../components/DashboardHeader.jsx";
import { API_BASE } from "../utils/api.js";
import { authHeaders, isAdmin, updateUser } from "../utils/auth.js";

function formatDate(dateStr) {
    return new Date(dateStr).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
}

export function Announcements() {
    const [announcements, setAnnouncements] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [title, setTitle] = useState("");
    const [message, setMessage] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [admin, setAdmin] = useState(isAdmin());

    async function refreshSession() {
        try {
            const response = await axios.get(`${API_BASE}/me`, { headers: authHeaders() });
            updateUser(response.data.user);
            setAdmin(response.data.user?.isAdmin === true);
        } catch {
            setAdmin(isAdmin());
        }
    }

    async function fetchAnnouncements() {
        try {
            setError("");
            const response = await axios.get(`${API_BASE}/announcements`, {
                headers: authHeaders(),
            });
            setAnnouncements(response.data.announcements);
        } catch (err) {
            const status = err.response?.status;
            if (status === 404) {
                setError(
                    "Announcement API not found. Restart the backend with: npm run server"
                );
            } else {
                setError(err.response?.data?.message || "Could not load announcements.");
            }
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        refreshSession();
        fetchAnnouncements();
    }, []);

    async function handleSubmit(e) {
        e.preventDefault();
        if (!title.trim() || !message.trim()) return;

        setSubmitting(true);
        setSuccess("");
        try {
            await axios.post(
                `${API_BASE}/announcements`,
                { title: title.trim(), message: message.trim() },
                { headers: authHeaders() }
            );
            setTitle("");
            setMessage("");
            setSuccess("Announcement published for all students.");
            await fetchAnnouncements();
        } catch (err) {
            const msg = err.response?.data?.message || "Failed to post announcement.";
            if (err.response?.status === 403) {
                alert("Admin access required. Sign in with an admin email.");
            } else {
                alert(msg);
            }
        } finally {
            setSubmitting(false);
        }
    }

    async function handleDelete(id) {
        if (!confirm("Delete this announcement?")) return;

        try {
            await axios.delete(`${API_BASE}/announcements/${id}`, {
                headers: authHeaders(),
            });
            setAnnouncements((prev) => prev.filter((a) => a._id !== id));
            setSuccess("Announcement removed.");
        } catch (err) {
            alert(err.response?.data?.message || "Failed to delete announcement.");
        }
    }

    return (
        <div className="min-h-screen bg-gray-100 flex">
            <DashboardSidebar className="h-[100vh] mr-8 justify-between self-start sticky top-0" />

            <div className="flex-1 flex flex-col">
                <DashboardHeader placeholder="Campus announcements" />

                <main className="flex-1 px-8 pb-8">
                    <div className="flex items-center justify-between mb-6">
                        <div>
                            <h1 className="text-3xl font-bold">Announcements</h1>
                            <p className="text-gray-600 mt-1">
                                {admin
                                    ? "Post official updates visible to every student on the platform"
                                    : "Official updates from campus administration"}
                            </p>
                        </div>
                        {admin && (
                            <span className="bg-amber-100 text-amber-800 text-sm font-medium px-3 py-1 rounded-full">
                                Admin
                            </span>
                        )}
                    </div>

                    {admin && (
                        <form
                            onSubmit={handleSubmit}
                            className="bg-white rounded-2xl shadow p-6 mb-8 border border-amber-200"
                        >
                            <h2 className="text-lg font-semibold mb-4">Post a new announcement</h2>
                            <input
                                type="text"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                placeholder="Announcement title"
                                className="w-full px-4 py-2 mb-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-400"
                                maxLength={120}
                                required
                            />
                            <textarea
                                value={message}
                                onChange={(e) => setMessage(e.target.value)}
                                placeholder="Write your message for all students..."
                                className="w-full px-4 py-3 mb-4 border border-gray-300 rounded-lg h-28 resize-none focus:outline-none focus:ring-2 focus:ring-green-400"
                                maxLength={1000}
                                required
                            />
                            <button
                                type="submit"
                                disabled={submitting}
                                className="bg-green-500 hover:bg-green-600 disabled:opacity-60 text-white font-semibold px-6 py-2 rounded-lg"
                            >
                                {submitting ? "Posting..." : "Publish Announcement"}
                            </button>
                        </form>
                    )}

                    {success && (
                        <div className="bg-green-50 text-green-800 border border-green-200 rounded-lg px-4 py-3 mb-4">
                            {success}
                        </div>
                    )}

                    {loading && <p className="text-gray-500">Loading announcements...</p>}
                    {error && (
                        <div className="bg-red-50 text-red-700 border border-red-200 rounded-lg px-4 py-3 mb-4">
                            {error}
                        </div>
                    )}

                    {!loading && !error && announcements.length === 0 && (
                        <div className="bg-white rounded-2xl shadow p-10 text-center text-gray-500">
                            No announcements yet.{admin ? " Post the first one above." : " Check back later."}
                        </div>
                    )}

                    <div className="space-y-4">
                        {announcements.map((item) => (
                            <article
                                key={item._id}
                                className="bg-white rounded-2xl shadow p-6 border-l-4 border-green-500"
                            >
                                <div className="flex items-start justify-between gap-4">
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 mb-1">
                                            <span className="text-lg">📢</span>
                                            <h3 className="text-xl font-bold text-gray-900">{item.title}</h3>
                                        </div>
                                        <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">
                                            {item.message}
                                        </p>
                                        <p className="text-xs text-gray-400 mt-3">
                                            Posted by {item.authorName || "Admin"} · {formatDate(item.createdAt)}
                                        </p>
                                    </div>
                                    {admin && (
                                        <button
                                            type="button"
                                            onClick={() => handleDelete(item._id)}
                                            className="text-red-500 hover:text-red-700 text-sm shrink-0"
                                        >
                                            Delete
                                        </button>
                                    )}
                                </div>
                            </article>
                        ))}
                    </div>
                </main>
            </div>
        </div>
    );
}
