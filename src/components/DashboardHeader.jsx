import { useNavigate } from "react-router-dom";

export function DashboardHeader({ placeholder = "Welcome" }) {
    const navigate = useNavigate();

    return (
        <header className="flex items-center gap-6 px-8 py-4 bg-white rounded-2xl shadow mb-8 mt-4 w-[95%] mx-auto">
            <img
                src="/images/logo.svg"
                alt="App Logo"
                className="w-10 h-10 cursor-pointer"
                onClick={() => navigate("/dashboard")}
            />
            <input
                type="text"
                placeholder={placeholder}
                className="flex-1 px-4 py-2 rounded-full bg-gray-200 text-gray-700 focus:outline-none"
            />
            <div className="flex items-center space-x-6">
                <span className="text-2xl">🔔</span>
                <span className="text-2xl">✏️</span>
                <span className="text-2xl">🧑</span>
            </div>
        </header>
    );
}
