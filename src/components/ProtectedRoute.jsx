import { Navigate } from "react-router-dom";
import { getToken } from "../utils/auth.js";

export function ProtectedRoute({ children }) {
    if (!getToken()) {
        return <Navigate to="/signin" replace />;
    }
    return children;
}
