
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const initialForm = {
  interviewRound: "",
  interviewDate: "",
  interviewTime: "",
  interviewMode: "Online",
  meetingLink: "",
  interviewStatus: "Scheduled",
  notes: "",
};

const fieldClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-teal-600 focus:ring-4 focus:ring-teal-600/15";

export default function InterviewManager({ application, onClose }) {
  const navigate = useNavigate();

  const API_URL = import.meta.env.VITE_API_URL;

  const [interviews, setInterviews] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const getAuthConfig = () => {
    const token = localStorage.getItem("token");

    return {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
  };

  const handleAuthError = (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("email");
      navigate("/login");
      return true;
    }

    return false;
  };

  // Get all interviews for this application
  const fetchInterviews = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(
        `${API_URL}/api/interviews/get/${application.application_id}`,
        getAuthConfig()
      );

      setInterviews(response.data);
    } catch (err) {
      console.error("Unable to fetch interviews:", err);

      if (!handleAuthError(err)) {
        setError("Unable to load interviews. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInterviews();
  }, [application.application_id]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Add or update interview
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");

      if (editingId) {
        await axios.put(
          `${API_URL}/api/interviews/update/${editingId}`,
          form,
          getAuthConfig()
        );

        alert("Interview updated successfully!");
      } else {
        await axios.post(
          `${API_URL}/api/interviews/add/${application.application_id}`,
          form,
          getAuthConfig()
        );

        alert("Interview added successfully!");
      }

      setForm(initialForm);
      setEditingId(null);

      await fetchInterviews();
    } catch (err) {
      console.error("Unable to save interview:", err);

      if (!handleAuthError(err)) {
        setError(
          err.response?.data?.message ||
            "Unable to save interview. Please check your details."
        );
      }
    } finally {
      setSaving(false);
    }
  };

  // Load interview details into the form
  const handleEdit = (interview) => {
    setEditingId(interview.interview_id);

    setForm({
      interviewRound: interview.interviewRound || "",
      interviewDate: interview.interviewDate || "",
      interviewTime: interview.interviewTime || "",
      interviewMode: interview.interviewMode || "Online",
      meetingLink: interview.meetingLink || "",
      interviewStatus: interview.interviewStatus || "Scheduled",
      notes: interview.notes || "",
    });
  };

  // Delete interview
  const handleDelete = async (interviewId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this interview?"
    );

    if (!confirmed) return;

    try {
      await axios.delete(
        `${API_URL}/api/interviews/delete/${interviewId}`,
        getAuthConfig()
      );

      setInterviews((prev) =>
        prev.filter((item) => item.interview_id !== interviewId)
      );

      if (editingId === interviewId) {
        handleCancelEdit();
      }

      alert("Interview deleted successfully!");
    } catch (err) {
      console.error("Unable to delete interview:", err);

      if (!handleAuthError(err)) {
        setError("Unable to delete interview.");
      }
    }
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setForm(initialForm);
  };

  const formatInterviewDate = (date) => {
    if (!date) return "—";

    return new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
      <div className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl sm:p-7">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-5">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Manage Interviews
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              {application.companyName} · {application.jobRole}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-3 py-1 text-2xl text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close"
          >
            &times;
          </button>
        </div>

        {/* Interview Form */}
        <section className="mt-6">
          <h3 className="mb-4 font-semibold text-slate-900">
            {editingId ? "Update interview" : "Add new interview"}
          </h3>

          <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Interview round
              </label>
              <input
                name="interviewRound"
                value={form.interviewRound}
                onChange={handleChange}
                placeholder="e.g. Technical Round 1"
                className={fieldClass}
                required
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Interview date
              </label>
              <input
                type="date"
                name="interviewDate"
                value={form.interviewDate}
                onChange={handleChange}
                className={fieldClass}
                required
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Interview time
              </label>
              <input
                type="time"
                name="interviewTime"
                value={form.interviewTime}
                onChange={handleChange}
                className={fieldClass}
                required
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Interview mode
              </label>
              <select
                name="interviewMode"
                value={form.interviewMode}
                onChange={handleChange}
                className={fieldClass}
              >
                <option value="Online">Online</option>
                <option value="Offline">Offline</option>
                <option value="Phone">Phone</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Interview status
              </label>
              <select
                name="interviewStatus"
                value={form.interviewStatus}
                onChange={handleChange}
                className={fieldClass}
              >
                <option value="Scheduled">Scheduled</option>
                <option value="Completed">Completed</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Meeting link
              </label>
              <input
                type="url"
                name="meetingLink"
                value={form.meetingLink}
                onChange={handleChange}
                placeholder="https://meet.google.com/..."
                className={fieldClass}
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Notes
              </label>
              <textarea
                name="notes"
                value={form.notes}
                onChange={handleChange}
                rows="3"
                placeholder="Topics to prepare, interviewer details, etc."
                className={`${fieldClass} resize-y`}
              />
            </div>

            {error && (
              <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700 sm:col-span-2">
                {error}
              </div>
            )}

            <div className="flex flex-wrap justify-end gap-3 sm:col-span-2">
              {editingId && (
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel edit
                </button>
              )}

              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-teal-700 px-6 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-60"
              >
                {saving
                  ? "Saving..."
                  : editingId
                    ? "Update interview"
                    : "Add interview"}
              </button>
            </div>
          </form>
        </section>

        {/* Interview List */}
        <section className="mt-8 border-t border-slate-100 pt-6">
          <h3 className="mb-4 font-semibold text-slate-900">
            Interview rounds ({interviews.length})
          </h3>

          {loading ? (
            <p className="py-6 text-center text-sm text-slate-500">
              Loading interviews...
            </p>
          ) : interviews.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center">
              <p className="font-medium text-slate-700">
                No interviews added yet
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Add your first interview using the form above.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {interviews.map((interview) => (
                <div
                  key={interview.interview_id}
                  className="rounded-xl border border-slate-200 p-4"
                >
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                    <div>
                      <h4 className="font-semibold text-slate-900">
                        {interview.interviewRound}
                      </h4>

                      <p className="mt-2 text-sm text-slate-600">
                        {formatInterviewDate(interview.interviewDate)} ·{" "}
                        {interview.interviewTime?.slice(0, 5) || "—"} ·{" "}
                        {interview.interviewMode || "—"}
                      </p>

                      <span
                        className={`mt-2 inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                          interview.interviewStatus === "Scheduled"
                            ? "bg-amber-50 text-amber-700"
                            : interview.interviewStatus === "Completed"
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-rose-50 text-rose-700"
                        }`}
                      >
                        {interview.interviewStatus}
                      </span>

                      {interview.meetingLink && (
                        <p className="mt-2">
                          <a
                            href={interview.meetingLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm font-medium text-teal-700 hover:underline"
                          >
                            Open meeting link ↗
                          </a>
                        </p>
                      )}

                      {interview.notes && (
                        <p className="mt-2 whitespace-pre-wrap text-sm text-slate-500">
                          {interview.notes}
                        </p>
                      )}
                    </div>

                    <div className="flex shrink-0 gap-2">
                      <button
                        type="button"
                        onClick={() => handleEdit(interview)}
                        className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDelete(interview.interview_id)}
                        className="rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
