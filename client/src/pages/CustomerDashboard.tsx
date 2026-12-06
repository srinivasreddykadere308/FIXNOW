
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

export default function CustomerDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="space-y-8">
      {/* Welcome section */}
      <section className="rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 p-8 text-white shadow-sm">
        <p className="text-sm font-medium text-blue-100">
          CUSTOMER DASHBOARD
        </p>

        <h1 className="mt-3 text-3xl font-bold">
          Welcome, {user?.name ?? "Customer"}!
        </h1>

        <p className="mt-3 max-w-xl text-blue-100">
          Tell us what's wrong at home. FixNow will help you find the
          right repair professional.
        </p>
      </section>

      {/* Customer actions */}
      <section className="grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl bg-white p-6 shadow-sm">
          <div className="text-3xl" aria-hidden="true">
            🛠️
          </div>

          <h2 className="mt-4 text-xl font-bold text-slate-900">
            Request a Repair
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-600">
            Report plumbing, electrical, appliance, or other home repair
            problems.
          </p>

          <button
            type="button"
            onClick={() => navigate("/customer/create-request")}
            className="mt-5 rounded-lg bg-blue-600 px-5 py-3 font-medium text-white hover:bg-blue-700"
          >
            Create Repair Request
          </button>
        </div>

        <div className="rounded-2xl bg-white p-6 shadow-sm">
          <div className="text-3xl" aria-hidden="true">
            📋
          </div>

          <h2 className="mt-4 text-xl font-bold text-slate-900">
            My Repair Requests
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-600">
            View your repair bookings and check their current status.
          </p>

          <button
            type="button"
            onClick={() => navigate("/customer/requests")}
            className="mt-5 rounded-lg border border-slate-300 px-5 py-3 font-medium text-slate-700 hover:bg-slate-50"
          >
            View My Requests
          </button>
        </div>
      </section>

      {/* How it works */}
      <section className="rounded-2xl border border-blue-100 bg-blue-50 p-6">
        <h2 className="text-lg font-bold text-slate-900">
          How FixNow Works
        </h2>

        <div className="mt-5 grid gap-5 sm:grid-cols-3">
          <div>
            <div className="text-2xl" aria-hidden="true">
              1️⃣
            </div>
            <h3 className="mt-2 font-semibold text-slate-900">
              Report the issue
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              Describe your problem and provide your address.
            </p>
          </div>

          <div>
            <div className="text-2xl" aria-hidden="true">
              2️⃣
            </div>
            <h3 className="mt-2 font-semibold text-slate-900">
              Get matched
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              An agent classifies your issue and assigns a suitable worker.
            </p>
          </div>

          <div>
            <div className="text-2xl" aria-hidden="true">
              3️⃣
            </div>
            <h3 className="mt-2 font-semibold text-slate-900">
              Get it fixed
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              Track the repair and pay when the job is completed.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
