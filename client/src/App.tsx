
import {
  Navigate,
  Route,
  Routes,
  useNavigate,
} from "react-router-dom";

import { useAuth } from "./context/AuthContext";
import Login from "./pages/Login";
import Register from "./pages/Register";
import CustomerDashboard from "./pages/CustomerDashboard";
import CreateRepairRequest from "./pages/CreateRepairRequest";
import AddAddress from "./pages/AddAddress";

function App() {
  const { user, loading, logout } = useAuth();
  const navigate = useNavigate();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <p className="text-lg text-slate-600">Loading FixNow...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <nav className="border-b bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <button
            type="button"
            onClick={() => navigate("/")}
            className="text-2xl font-bold text-blue-600"
          >
            FixNow
          </button>

          {user && (
            <div className="flex items-center gap-4">
              <span className="text-sm text-slate-600">
                {user.name}
              </span>

              <button
                type="button"
                onClick={logout}
                className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700"
              >
                Logout
              </button>
            </div>
          )}
        </div>
      </nav>

      <main className="mx-auto max-w-7xl px-6 py-12">
        <Routes>
          <Route
            path="/"
            element={
              user ? (
                user.role ? (
                  <Navigate to={`/${user.role.toLowerCase()}`} replace />
                ) : (
                  <div className="rounded-2xl bg-white p-8 shadow-sm">
                    <h2 className="text-2xl font-bold text-slate-900">
                      Account information incomplete
                    </h2>
                    <p className="mt-3 text-slate-600">
                      Your account role could not be loaded. Please log out
                      and sign in again.
                    </p>
                    <button
                      type="button"
                      onClick={logout}
                      className="mt-5 rounded-lg bg-blue-600 px-5 py-3 text-white hover:bg-blue-700"
                    >
                      Log out
                    </button>
                  </div>
                )
              ) : (
                <div className="rounded-2xl bg-white p-10 shadow-sm">
                  <h2 className="text-4xl font-bold text-slate-900">
                    Welcome to FixNow
                  </h2>
                  <p className="mt-4 max-w-2xl text-lg text-slate-600">
                    Your trusted platform for fast and reliable home repair
                    services.
                  </p>
                  <div className="mt-8 flex flex-wrap gap-4">
                    <button
                      type="button"
                      onClick={() => navigate("/login")}
                      className="rounded-lg bg-blue-600 px-6 py-3 font-medium text-white hover:bg-blue-700"
                    >
                      Login
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate("/register")}
                      className="rounded-lg border border-slate-300 bg-white px-6 py-3 font-medium text-slate-700 hover:bg-slate-50"
                    >
                      Create Account
                    </button>
                  </div>
                </div>
              )
            }
          />

          <Route
            path="/login"
            element={
              user?.role ? (
                <Navigate to={`/${user.role.toLowerCase()}`} replace />
              ) : (
                <Login />
              )
            }
          />

          <Route
            path="/register"
            element={
              user?.role ? (
                <Navigate to={`/${user.role.toLowerCase()}`} replace />
              ) : (
                <Register />
              )
            }
          />

          <Route
            path="/customer"
            element={
              user?.role === "CUSTOMER" ? (
                <CustomerDashboard />
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />

          <Route
            path="/customer/create-request"
            element={
              user?.role === "CUSTOMER" ? (
                <CreateRepairRequest />
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />

          {/* Add Address Page */}
          <Route
            path="/customer/add-address"
            element={
              user?.role === "CUSTOMER" ? (
                <AddAddress />
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />

          <Route
            path="/customer/requests"
            element={
              user?.role === "CUSTOMER" ? (
                <div className="rounded-2xl bg-white p-8 shadow-sm">
                  <h2 className="text-3xl font-bold">
                    My Repair Requests
                  </h2>
                  <p className="mt-3 text-slate-600">
                    Your repair history will appear here.
                  </p>
                </div>
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />

          <Route
            path="/worker"
            element={
              user?.role === "WORKER" ? (
                <div className="rounded-2xl bg-white p-8 shadow-sm">
                  <h2 className="text-3xl font-bold">Worker Dashboard</h2>
                  <p className="mt-3 text-slate-600">
                    Welcome, {user.name}!
                  </p>
                </div>
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />

          <Route
            path="/agent"
            element={
              user?.role === "AGENT" ? (
                <div className="rounded-2xl bg-white p-8 shadow-sm">
                  <h2 className="text-3xl font-bold">Agent Dashboard</h2>
                  <p className="mt-3 text-slate-600">
                    Welcome, {user.name}!
                  </p>
                </div>
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />

          <Route
            path="/admin"
            element={
              user?.role === "ADMIN" ? (
                <div className="rounded-2xl bg-white p-8 shadow-sm">
                  <h2 className="text-3xl font-bold">Admin Dashboard</h2>
                  <p className="mt-3 text-slate-600">
                    Welcome, {user.name}!
                  </p>
                </div>
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
