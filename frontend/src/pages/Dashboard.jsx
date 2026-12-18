
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../Components/Navbar";
import InterviewManager from "../Components/InterviewManager";
import axios from "axios";

const JOB_TYPES = ["Full Time", "Part Time", "Internship", "Contract", "Freelance"];

const STATUSES = [
  { value: "Applied", dot: "bg-sky-500", badge: "bg-sky-50 text-sky-700 ring-sky-200" },
  { value: "Online Test", dot: "bg-violet-500", badge: "bg-violet-50 text-violet-700 ring-violet-200" },
  { value: "Interview Scheduled", dot: "bg-amber-500", badge: "bg-amber-50 text-amber-700 ring-amber-200" },
  { value: "Interviewed", dot: "bg-orange-500", badge: "bg-orange-50 text-orange-700 ring-orange-200" },
  { value: "Offer Received", dot: "bg-emerald-500", badge: "bg-emerald-50 text-emerald-700 ring-emerald-200" },
  { value: "Rejected", dot: "bg-rose-500", badge: "bg-rose-50 text-rose-700 ring-rose-200" },
  { value: "Withdrawn", dot: "bg-slate-400", badge: "bg-slate-100 text-slate-600 ring-slate-200" },
];

const FALLBACK_STATUS = {
  dot: "bg-slate-400",
  badge: "bg-slate-100 text-slate-600 ring-slate-200",
};

const getStatusMeta = (status) => {
  const v = status?.toLowerCase() || "";
  const exact = STATUSES.find((s) => s.value.toLowerCase() === v);

  if (exact) return exact;
  if (v.includes("interview")) return STATUSES[2];
  if (v === "selected" || v.includes("offer")) return STATUSES[4];

  return FALLBACK_STATUS;
};

const isOffer = (s) => {
  const v = s?.toLowerCase() || "";
  return v === "selected" || v.includes("offer");
};

const formatDate = (d) => {
  if (!d) return "—";

  if (/^\d{4}-\d{2}-\d{2}$/.test(d)) {
    return new Date(d + "T00:00:00").toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

  return d;
};

const fieldClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-800 " +
  "outline-none transition focus:border-teal-600 focus:ring-4 focus:ring-teal-600/15";

function ModalField({ label, children, full }) {
  return (
    <div className={full ? "sm:col-span-2" : ""}>
      <label className="mb-1.5 block text-sm font-medium text-slate-700">
        {label}
      </label>
      {children}
    </div>
  );
}

function StatCard({ label, value, dot }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="flex items-center gap-2 text-sm text-slate-500">
        {dot && <span className={`h-2.5 w-2.5 rounded-full ${dot}`} />}
        {label}
      </div>
      <p className="mt-3 text-3xl font-bold text-slate-900">{value}</p>
    </div>
  );
}

export default function Dashboard() {
  const [editingApplication, setEditingApplication] = useState(null);
  const [selectedInterviewApplication, setSelectedInterviewApplication] =
    useState(null);

  const [updating, setUpdating] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const navigate = useNavigate();

  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const API_URL = import.meta.env.VITE_API_URL;

  const fun = () => {
    navigate("/addApplication");
  };

  // Get applications
  const getApplication = async () => {
    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/login");
      return;
    }

    try {
      const response = await axios.get(`${API_URL}/getApplication`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setApplications(response.data);
      setError("");
    } catch (error) {
      console.log("Something went wrong:", error);

      if (error.response?.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("email");
        navigate("/login");
      } else {
        setError("Unable to load applications. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getApplication();
  }, []);

  // Application statistics
  const totalApplications = applications.length;

  const appliedCount = applications.filter(
    (app) => app.applicationStatus?.toLowerCase() === "applied"
  ).length;

  const interviewCount = applications.filter((app) =>
    app.applicationStatus?.toLowerCase().includes("interview")
  ).length;

  const offerCount = applications.filter((app) =>
    isOffer(app.applicationStatus)
  ).length;

  const rejectedCount = applications.filter(
    (app) => app.applicationStatus?.toLowerCase() === "rejected"
  ).length;

  // Search and status filter
  const filteredApplications = applications.filter((app) => {
    const search = searchTerm.toLowerCase().trim();

    const matchesSearch =
      app.companyName?.toLowerCase().includes(search) ||
      app.jobRole?.toLowerCase().includes(search) ||
      app.location?.toLowerCase().includes(search) ||
      app.applicationStatus?.toLowerCase().includes(search) ||
      app.jobType?.toLowerCase().includes(search);

    const matchesStatus =
      statusFilter === "All" ||
      app.applicationStatus?.toLowerCase() === statusFilter.toLowerCase();

    return matchesSearch && matchesStatus;
  });

  // Edit application
  const handleEdit = (app) => {
    setEditingApplication({ ...app });
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;

    setEditingApplication((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Update application
  const handleUpdate = async (e) => {
    e.preventDefault();

    const token = localStorage.getItem("token");

    try {
      setUpdating(true);

      await axios.put(
        `${API_URL}/updateApplication/${editingApplication.application_id}`,
        editingApplication,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setApplications((prev) =>
        prev.map((app) =>
          app.application_id === editingApplication.application_id
            ? editingApplication
            : app
        )
      );

      setEditingApplication(null);
      alert("Application updated successfully!");
    } catch (error) {
      console.log("Update failed:", error);

      if (error.response?.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("email");
        navigate("/login");
      } else {
        alert("Unable to update application.");
      }
    } finally {
      setUpdating(false);
    }
  };

  // Delete application
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this application?"
    );

    if (!confirmDelete) return;

    const token = localStorage.getItem("token");

    try {
      setDeletingId(id);

      await axios.delete(`${API_URL}/deleteApplication/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setApplications((prev) =>
        prev.filter((app) => app.application_id !== id)
      );

      // Close interview manager if its application is deleted
      if (selectedInterviewApplication?.application_id === id) {
        setSelectedInterviewApplication(null);
      }

      alert("Application deleted successfully!");
    } catch (error) {
      console.log("Delete failed:", error);

      if (error.response?.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("email");
        navigate("/login");
      } else {
        alert("Unable to delete application.");
      }
    } finally {
      setDeletingId(null);
    }
  };

  // Status options for edit form
  const statusOptions = editingApplication
    ? STATUSES.map((s) => s.value).concat(
        editingApplication.applicationStatus &&
          !STATUSES.some(
            (s) => s.value === editingApplication.applicationStatus
          )
          ? [editingApplication.applicationStatus]
          : []
      )
    : [];

  // Job type options for edit form
  const jobTypeOptions = editingApplication
    ? JOB_TYPES.concat(
        editingApplication.jobType &&
          !JOB_TYPES.includes(editingApplication.jobType)
          ? [editingApplication.jobType]
          : []
      )
    : [];

  return (
    <div className="min-h-screen bg-slate-100">
      <Navbar />

      <main className="px-4 py-8 md:px-8">
        <div className="mx-auto max-w-7xl">

          {/* Welcome header */}
          <section className="relative overflow-hidden rounded-3xl bg-slate-900 p-8 text-white md:p-10">
            <div
              className="pointer-events-none absolute inset-0 opacity-[0.07]"
              style={{
                backgroundImage:
                  "radial-gradient(circle at 1px 1px, white 1px, transparent 0)",
                backgroundSize: "22px 22px",
              }}
            />

            <div className="relative flex flex-col justify-between gap-8 md:flex-row md:items-center">
              <div className="max-w-2xl">
                <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
                  Your job search, in one place
                </h1>

                <p className="mt-3 leading-7 text-slate-300">
                  Track every application, see where each one stands and know
                  what needs a follow-up next.
                </p>

                <button
                  onClick={fun}
                  className="mt-7 rounded-lg bg-teal-500 px-6 py-3 text-sm font-semibold text-slate-900 transition hover:bg-teal-400 focus:outline-none focus:ring-4 focus:ring-teal-400/40"
                >
                  + Add new application
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 md:w-72">
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <p className="text-3xl font-bold">
                    {loading ? "–" : totalApplications}
                  </p>
                  <p className="mt-1 text-xs text-slate-400">Applications</p>
                </div>

                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <p className="text-3xl font-bold">
                    {loading ? "–" : interviewCount}
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    Interviews
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Statistics */}
          <section className="mt-8">
            <h2 className="mb-4 text-lg font-semibold text-slate-900">
              Overview
            </h2>

            {loading ? (
              <p className="py-6 text-slate-500">Loading overview...</p>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                <StatCard label="Total" value={totalApplications} />
                <StatCard label="Applied" value={appliedCount} dot="bg-sky-500" />
                <StatCard
                  label="Interviews"
                  value={interviewCount}
                  dot="bg-amber-500"
                />
                <StatCard
                  label="Offers"
                  value={offerCount}
                  dot="bg-emerald-500"
                />
                <StatCard
                  label="Rejected"
                  value={rejectedCount}
                  dot="bg-rose-500"
                />
              </div>
            )}
          </section>

          {/* My applications */}
          <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 md:p-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
              <div>
                <h2 className="text-xl font-semibold text-slate-900">
                  My applications
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  View, edit and manage all your saved jobs.
                </p>
              </div>

              <button
                onClick={fun}
                className="rounded-lg bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-800 focus:outline-none focus:ring-4 focus:ring-teal-600/30"
              >
                + Add application
              </button>
            </div>

            {/* Search */}
            <div className="mt-6">
              <div className="relative">
                <svg
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <circle cx="9" cy="9" r="6" />
                  <path d="M14 14l4 4" strokeLinecap="round" />
                </svg>

                <input
                  type="text"
                  placeholder="Search by company, role, location or type"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className={`${fieldClass} pl-10`}
                />
              </div>

              {/* Status filters */}
              <div className="mt-4 flex flex-wrap gap-2">
                {["All", ...STATUSES.map((s) => s.value)].map((name) => (
                  <button
                    key={name}
                    onClick={() => setStatusFilter(name)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                      statusFilter === name
                        ? "bg-slate-900 text-white"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    {name}
                  </button>
                ))}
              </div>

              <p className="mt-3 text-xs text-slate-500">
                Showing {filteredApplications.length} of {applications.length} applications
              </p>
            </div>

            {/* Application table */}
            <div className="mt-4">
              {loading ? (
                <div className="py-12 text-center text-slate-500">
                  Loading your applications...
                </div>
              ) : error ? (
                <div className="rounded-xl border border-rose-200 bg-rose-50 p-5 text-center text-rose-700">
                  {error}
                </div>
              ) : applications.length === 0 ? (
                <div className="py-14 text-center">
                  <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-2xl text-slate-500">
                    +
                  </div>

                  <h3 className="text-lg font-semibold text-slate-800">
                    No applications yet
                  </h3>

                  <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                    Add your first job application and keep all its details in
                    one place.
                  </p>

                  <button
                    onClick={fun}
                    className="mt-6 rounded-lg bg-teal-700 px-6 py-2.5 text-sm font-semibold text-white hover:bg-teal-800"
                  >
                    Add your first application
                  </button>
                </div>
              ) : (
                <div className="overflow-x-auto rounded-xl border border-slate-200">
                  <table className="w-full min-w-[1100px] text-left text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 text-slate-500">
                        <th className="px-4 py-3 font-medium">Company</th>
                        <th className="px-4 py-3 font-medium">Location</th>
                        <th className="px-4 py-3 font-medium">Applied on</th>
                        <th className="px-4 py-3 font-medium">Job type</th>
                        <th className="px-4 py-3 font-medium">Status</th>
                        <th className="px-4 py-3 font-medium">Link</th>
                        <th className="px-4 py-3 font-medium">Description</th>
                        <th className="px-4 py-3 text-right font-medium">
                          Actions
                        </th>
                      </tr>
                    </thead>

                    <tbody>
                      {filteredApplications.map((app) => {
                        const meta = getStatusMeta(app.applicationStatus);

                        return (
                          <tr
                            key={app.application_id}
                            className="border-b border-slate-100 transition last:border-0 hover:bg-slate-50"
                          >
                            <td className="px-4 py-4">
                              <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-900 text-sm font-semibold text-white">
                                  {app.companyName?.charAt(0)?.toUpperCase() || "?"}
                                </div>

                                <div>
                                  <p className="font-semibold text-slate-900">
                                    {app.companyName}
                                  </p>
                                  <p className="text-slate-500">
                                    {app.jobRole}
                                  </p>
                                </div>
                              </div>
                            </td>

                            <td className="px-4 py-4 text-slate-600">
                              {app.location || "—"}
                            </td>

                            <td className="whitespace-nowrap px-4 py-4 text-slate-600">
                              {formatDate(app.date)}
                            </td>

                            <td className="px-4 py-4 text-slate-600">
                              {app.jobType || "—"}
                            </td>

                            <td className="px-4 py-4">
                              <span
                                className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${meta.badge}`}
                              >
                                <span
                                  className={`h-1.5 w-1.5 rounded-full ${meta.dot}`}
                                />
                                {app.applicationStatus}
                              </span>
                            </td>

                            <td className="px-4 py-4">
                              {app.applicationLink ? (
                                <a
                                  href={
                                    app.applicationLink.startsWith("http")
                                      ? app.applicationLink
                                      : `https://${app.applicationLink}`
                                  }
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="whitespace-nowrap font-medium text-teal-700 hover:underline"
                                >
                                  Open link ↗
                                </a>
                              ) : (
                                <span className="text-slate-400">N/A</span>
                              )}
                            </td>

                            <td
                              className="max-w-[220px] truncate px-4 py-4 text-slate-600"
                              title={app.jobDescription || ""}
                            >
                              {app.jobDescription || "N/A"}
                            </td>

                            {/* Actions */}
                            <td className="px-4 py-4">
                              <div className="flex items-center justify-end gap-2">

                                {/* NEW: Manage Interviews */}
                                <button
                                  onClick={() =>
                                    setSelectedInterviewApplication(app)
                                  }
                                  className="rounded-lg border border-teal-200 bg-teal-50 px-3 py-1.5 text-xs font-semibold text-teal-700 transition hover:bg-teal-100"
                                >
                                  Interviews
                                </button>

                                <button
                                  onClick={() => handleEdit(app)}
                                  className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
                                >
                                  Edit
                                </button>

                                <button
                                  onClick={() =>
                                    handleDelete(app.application_id)
                                  }
                                  disabled={deletingId === app.application_id}
                                  className="rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-50 disabled:opacity-50"
                                >
                                  {deletingId === app.application_id
                                    ? "Deleting..."
                                    : "Delete"}
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}

                      {filteredApplications.length === 0 && (
                        <tr>
                          <td
                            colSpan="8"
                            className="py-10 text-center text-slate-500"
                          >
                            No matching applications found.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </section>

          {/* Planned AI features */}
          <section className="mt-8">
            <div className="mb-4 flex items-center gap-3">
              <h2 className="text-lg font-semibold text-slate-900">
                Coming soon
              </h2>

              <span className="rounded-full bg-slate-200 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                Planned
              </span>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              {[
                {
                  icon: "🤖",
                  title: "AI job analyzer",
                  text: "Understand the skills, responsibilities and qualifications in a job description.",
                },
                {
                  icon: "🎯",
                  title: "AI resume matcher",
                  text: "Compare your resume with a job and see your skill gaps.",
                },
                {
                  icon: "🎤",
                  title: "AI interview preparation",
                  text: "Practice role-specific technical and HR interview questions.",
                },
              ].map((f) => (
                <div
                  key={f.title}
                  className="rounded-xl border border-slate-200 bg-white p-5"
                >
                  <div className="text-2xl">{f.icon}</div>
                  <h3 className="mt-3 font-semibold text-slate-900">
                    {f.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-6 text-slate-500">
                    {f.text}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <div className="py-10 text-center text-sm text-slate-400">
            © {new Date().getFullYear()} Placement Application Tracker
          </div>
        </div>

        {/* Interview Manager Modal */}
        {selectedInterviewApplication && (
          <InterviewManager
            application={selectedInterviewApplication}
            onClose={() => setSelectedInterviewApplication(null)}
          />
        )}

        {/* Edit application modal */}
        {editingApplication && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
            <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl sm:p-8">
              <div className="mb-6 flex items-start justify-between">
                <div>
                  <h2 className="text-xl font-semibold text-slate-900">
                    Edit application
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    {editingApplication.companyName} ·{" "}
                    {editingApplication.jobRole}
                  </p>
                </div>

                <button
                  onClick={() => setEditingApplication(null)}
                  aria-label="Close"
                  className="rounded-lg p-1.5 text-2xl leading-none text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                >
                  &times;
                </button>
              </div>

              <form
                onSubmit={handleUpdate}
                className="grid gap-5 sm:grid-cols-2"
              >
                <ModalField label="Company name">
                  <input
                    type="text"
                    name="companyName"
                    value={editingApplication.companyName || ""}
                    onChange={handleEditChange}
                    className={fieldClass}
                    required
                  />
                </ModalField>

                <ModalField label="Job role">
                  <input
                    type="text"
                    name="jobRole"
                    value={editingApplication.jobRole || ""}
                    onChange={handleEditChange}
                    className={fieldClass}
                    required
                  />
                </ModalField>

                <ModalField label="Application date">
                  <input
                    type="date"
                    name="date"
                    value={editingApplication.date || ""}
                    onChange={handleEditChange}
                    className={`${fieldClass} cursor-pointer`}
                  />
                </ModalField>

                <ModalField label="Location">
                  <input
                    type="text"
                    name="location"
                    value={editingApplication.location || ""}
                    onChange={handleEditChange}
                    className={fieldClass}
                  />
                </ModalField>

                <ModalField label="Job type">
                  <select
                    name="jobType"
                    value={editingApplication.jobType || ""}
                    onChange={handleEditChange}
                    className={`${fieldClass} cursor-pointer`}
                  >
                    <option value="" disabled>
                      Select job type
                    </option>
                    {jobTypeOptions.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </ModalField>

                <ModalField label="Application status">
                  <select
                    name="applicationStatus"
                    value={editingApplication.applicationStatus || ""}
                    onChange={handleEditChange}
                    className={`${fieldClass} cursor-pointer`}
                  >
                    <option value="" disabled>
                      Select status
                    </option>
                    {statusOptions.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </ModalField>

                <ModalField label="Application link" full>
                  <input
                    type="text"
                    name="applicationLink"
                    value={editingApplication.applicationLink || ""}
                    onChange={handleEditChange}
                    className={fieldClass}
                  />
                </ModalField>

                <ModalField label="Job description" full>
                  <textarea
                    name="jobDescription"
                    value={editingApplication.jobDescription || ""}
                    onChange={handleEditChange}
                    rows="4"
                    className={`${fieldClass} resize-y`}
                  />
                </ModalField>

                <div className="flex justify-end gap-3 border-t border-slate-100 pt-5 sm:col-span-2">
                  <button
                    type="button"
                    onClick={() => setEditingApplication(null)}
                    className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={updating}
                    className="rounded-lg bg-teal-700 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-800 focus:outline-none focus:ring-4 focus:ring-teal-600/30 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {updating ? "Saving..." : "Save changes"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
