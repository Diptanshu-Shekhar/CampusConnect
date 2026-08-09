import { useNavigate, useLocation } from "react-router-dom";

const navItems = [
    { icon: "🏠", label: "Home", path: "/dashboard" },
    { icon: "📢", label: "Announcements", path: "/announcements" },
    { icon: "📚", label: "Book Shelf", path: "/books" },
    { icon: "🤝", label: "Committee", path: "/committee" },
    { icon: "📅", label: "Calendar", path: "/calendar" },
    { icon: "🔎", label: "Lost & Found", path: "/lostAfound" },
];

function SidebarItem({ icon, label, active, onClick }) {
    return (
        <div
            className={`flex items-center space-x-3 px-4 py-3 rounded-lg cursor-pointer ${
                active ? "bg-gray-200 font-bold" : "hover:bg-gray-100"
            }`}
            onClick={onClick}
        >
            <span className="text-xl">{icon}</span>
            <span>{label}</span>
        </div>
    );
}

export function DashboardSidebar({ className = "" }) {
    const navigate = useNavigate();
    const { pathname } = useLocation();

    return (
        <aside
            className={`rounded-2xl bg-white border border-amber-300 flex flex-col py-6 px-4 w-64 shadow-lg items-center ${className}`}
        >
            <nav className="flex-1 w-full space-y-2">
                <div className="mb-10 text-orange-300 text-2xl font-bold">Side Bar</div>
                {navItems.map(({ icon, label, path }) => (
                    <SidebarItem
                        key={path}
                        icon={icon}
                        label={label}
                        active={pathname === path}
                        onClick={() => navigate(path)}
                    />
                ))}
            </nav>
        </aside>
    );
}
