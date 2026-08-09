import blog1 from "/images/blog1.svg";
import blog2 from "/images/blog2.svg";
import { useNavigate } from "react-router-dom";
import { DashboardSidebar } from "../components/DashboardSidebar.jsx";
import { DashboardHeader } from "../components/DashboardHeader.jsx";

export function Dashboard() {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen bg-gray-100 flex items-center justify-center">
            <DashboardSidebar className="h-[100vh] mr-8 justify-between" />

            <div className="flex-1 flex flex-col">
                <DashboardHeader />

                <div className="flex flex-1 p-2 space-x-8">
                    <main className="flex-1">
                        <h1 className="text-3xl font-bold mb-2">Dashboard</h1>
                        <h2 className="text-lg font-semibold mb-4">Blogs</h2>
                        <div className="flex space-x-6">
                            <BlogCard
                                image={blog1}
                                onClick={() => navigate("/blogs")}
                                title="Want to improve your CGPA? Tips from the pros!"
                            />
                            <BlogCard
                                image={blog2}
                                onClick={() => navigate("/blogs2")}
                                title="Why attending your classes is more important than ever!"
                            />
                        </div>
                    </main>
                </div>
            </div>
        </div>
    );
}

function BlogCard({ image, title, onClick }) {
    return (
        <div className="bg-white rounded-xl shadow p-4 w-72 flex flex-col">
            <img
                src={image}
                alt={title}
                className="w-full h-40 object-cover rounded-lg mb-4"
            />
            <div className="font-semibold mb-2">{title}</div>
            <div className="flex justify-end">
                <span
                    onClick={onClick}
                    className="text-2xl text-gray-400 transition-transform duration-200 hover:scale-105 cursor-pointer"
                >
                    ↗️
                </span>
            </div>
        </div>
    );
}
