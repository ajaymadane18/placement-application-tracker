import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const API_URL = import.meta.env.VITE_API_URL;

const GENDERS = ["Male", "Female", "Other", "Prefer not to say"];

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800 " +
  "placeholder:text-slate-400 outline-none transition " +
  "focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/15";

function Field({ label, icon, children, full }) {
  return (
    <div className={full ? "sm:col-span-2" : ""}>
      <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
        {icon && <span className="text-base">{icon}</span>}
        {label}
      </label>
      {children}
    </div>
  );
}

function Section({ icon, title, subtitle, children }) {
  return (
    <section className="rounded-3xl bg-white p-6 shadow-xl shadow-indigo-100/60 ring-1 ring-slate-100 sm:p-8">
      <div className="mb-6 flex items-center gap-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 via-violet-500 to-pink-500 text-xl shadow-md">
          {icon}
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-900">{title}</h2>
          <p className="text-sm text-slate-500">{subtitle}</p>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">{children}</div>
    </section>
  );
}

function UpdateProfile() {
  const navigate = useNavigate();

  const [profile, setProfile] = useState({
    profilePhoto: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    country: "",
    pincode: "",
    dateOfBirth: "",
    gender: "",
    linkedin: "",
    github: "",
    leetcode: "",
    gfg: "",
    bio: "",
  });

  const [imagePreview, setImagePreview] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [imgFailed, setImgFailed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // Load existing profile
  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await axios.get(`${API_URL}/api/profile`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = response.data;

      setProfile({
        profilePhoto: data.profilePhoto || "",
        phone: data.phone || "",
        address: data.address || "",
        city: data.city || "",
        state: data.state || "",
        country: data.country || "",
        pincode: data.pincode || "",
        dateOfBirth: data.dateOfBirth || "",
        gender: data.gender || "",
        linkedin: data.linkedin || "",
        github: data.github || "",
        leetcode: data.leetcode || "",
        gfg: data.gfg || "",
        bio: data.bio || "",
      });
    } catch (err) {
      console.error(err);
      setError("Unable to load your profile.");
    } finally {
      setLoading(false);
    }
  };

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setProfile((prev) => ({ ...prev, [name]: value }));
  };

  // Handle profile image selection
  const handleImageChange = (e) => {
    const file = e.target.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image.");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setError("Image size must be less than 2MB.");
      return;
    }

    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    setImgFailed(false);
    setError("");
  };

  // Save profile
  const handleSubmit = async (e) => {
    e.preventDefault();

    setSaving(true);
    setError("");
    setMessage("");

    try {
      const token = localStorage.getItem("token");

      await axios.put(`${API_URL}/api/profile`, profile, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setMessage("Profile updated successfully!");

      setTimeout(() => {
        navigate("/profile");
      }, 1000);
    } catch (err) {
      console.error(err);
      setError("Failed to update profile. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-indigo-50 via-white to-pink-50">
        <div className="flex items-center gap-3 text-slate-500">
          <span className="h-6 w-6 animate-spin rounded-full border-[3px] border-indigo-200 border-t-indigo-600" />
          <p className="font-medium">Loading your profile...</p>
        </div>
      </div>
    );
  }

  const photoSrc = imagePreview || (!imgFailed && profile.profilePhoto) || "";

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-indigo-50 via-white to-pink-50 px-4 pb-16 pt-8 sm:px-6 lg:px-8">
      {/* Decorative blurred blobs */}
      <div className="pointer-events-none absolute -left-24 top-40 h-72 w-72 rounded-full bg-indigo-300/30 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 top-[28rem] h-72 w-72 rounded-full bg-pink-300/30 blur-3xl" />

      <form onSubmit={handleSubmit} className="relative mx-auto max-w-4xl space-y-8">
        {/* Header card with photo */}
        <div className="overflow-hidden rounded-3xl bg-white shadow-2xl shadow-indigo-200/60 ring-1 ring-slate-100">
          <div className="relative h-36 bg-gradient-to-r from-indigo-600 via-violet-600 to-pink-500">
            <div
              className="absolute inset-0 opacity-20"
              style={{
                backgroundImage:
                  "radial-gradient(circle at 1px 1px, white 1.5px, transparent 0)",
                backgroundSize: "24px 24px",
              }}
            />
            <div className="absolute -bottom-10 right-10 h-36 w-36 rounded-full bg-white/10" />

            <button
              type="button"
              onClick={() => navigate("/profile")}
              className="absolute left-5 top-5 rounded-xl bg-white/20 px-4 py-2 text-sm font-semibold text-white ring-1 ring-white/40 backdrop-blur transition hover:bg-white hover:text-indigo-700"
            >
              ← Back to profile
            </button>
          </div>

          <div className="px-6 pb-8 sm:px-10">
            <div className="relative z-10 -mt-14 flex flex-col items-center gap-5 sm:flex-row sm:items-end">
              {/* Avatar with upload button */}
              <div className="relative">
                <div className="rounded-full bg-gradient-to-br from-indigo-500 via-violet-500 to-pink-500 p-1 shadow-xl">
                  {photoSrc ? (
                    <img
                      src={photoSrc}
                      alt="Profile"
                      onError={() => setImgFailed(true)}
                      className="h-28 w-28 rounded-full border-4 border-white bg-white object-cover"
                    />
                  ) : (
                    <div className="flex h-28 w-28 items-center justify-center rounded-full border-4 border-white bg-gradient-to-br from-indigo-100 to-pink-100 text-4xl">
                      👤
                    </div>
                  )}
                </div>

                <label
                  title="Change photo"
                  className="absolute bottom-1 right-1 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-gradient-to-br from-indigo-600 to-violet-600 text-lg font-bold text-white shadow-lg ring-2 ring-white transition hover:scale-110"
                >
                  +
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                  />
                </label>
              </div>

              <div className="pb-1 text-center sm:text-left">
                <p className="text-xs font-semibold uppercase tracking-widest text-indigo-600">
                  Account settings
                </p>
                <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-900">
                  Update your profile
                </h1>
                <p className="mt-1 text-sm text-slate-500">
                  {imageFile
                    ? `Selected: ${imageFile.name}`
                    : "JPG, PNG or other image formats. Maximum 2MB."}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Messages */}
        {error && (
          <div
            role="alert"
            className="rounded-2xl bg-rose-50 px-5 py-4 text-sm font-medium text-rose-700 ring-1 ring-rose-200"
          >
            ⚠️ {error}
          </div>
        )}

        {message && (
          <div className="rounded-2xl bg-emerald-50 px-5 py-4 text-sm font-medium text-emerald-700 ring-1 ring-emerald-200">
            ✅ {message}
          </div>
        )}

        {/* Personal information */}
        <Section icon="👤" title="Personal information" subtitle="Add your basic personal details.">
          <Field label="Phone number" icon="📞">
            <input
              type="tel"
              name="phone"
              value={profile.phone}
              onChange={handleChange}
              placeholder="Enter phone number"
              className={inputClass}
            />
          </Field>

          <Field label="Date of birth" icon="🎂">
            <input
              type="date"
              name="dateOfBirth"
              value={profile.dateOfBirth}
              onChange={handleChange}
              className={`${inputClass} cursor-pointer`}
            />
          </Field>

          <Field label="Gender" icon="⚥" full>
            <div className="flex flex-wrap gap-2.5">
              {GENDERS.map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setProfile((prev) => ({ ...prev, gender: g }))}
                  className={`rounded-full px-5 py-2 text-sm font-medium transition ${
                    profile.gender === g
                      ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-200"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </Field>
        </Section>

        {/* Address */}
        <Section icon="📍" title="Address information" subtitle="Where are you currently located?">
          <Field label="Full address" icon="🏠" full>
            <textarea
              name="address"
              value={profile.address}
              onChange={handleChange}
              rows="3"
              placeholder="Enter your full address"
              className={`${inputClass} resize-none`}
            />
          </Field>

          <Field label="City" icon="🏙️">
            <input
              type="text"
              name="city"
              value={profile.city}
              onChange={handleChange}
              placeholder="Enter city"
              className={inputClass}
            />
          </Field>

          <Field label="State" icon="🗺️">
            <input
              type="text"
              name="state"
              value={profile.state}
              onChange={handleChange}
              placeholder="Enter state"
              className={inputClass}
            />
          </Field>

          <Field label="Country" icon="🌍">
            <input
              type="text"
              name="country"
              value={profile.country}
              onChange={handleChange}
              placeholder="Enter country"
              className={inputClass}
            />
          </Field>

          <Field label="Pincode" icon="📮">
            <input
              type="text"
              name="pincode"
              value={profile.pincode}
              onChange={handleChange}
              placeholder="Enter pincode"
              className={inputClass}
            />
          </Field>
        </Section>

        {/* Professional */}
        <Section icon="💼" title="Professional information" subtitle="Share your professional profiles.">
          <Field label="LinkedIn profile" icon="🔗">
            <input
              type="url"
              name="linkedin"
              value={profile.linkedin}
              onChange={handleChange}
              placeholder="https://linkedin.com/in/username"
              className={inputClass}
            />
          </Field>

          <Field label="GitHub profile" icon="🐙">
            <input
              type="url"
              name="github"
              value={profile.github}
              onChange={handleChange}
              placeholder="https://github.com/username"
              className={inputClass}
            />
          </Field>

          <Field label="LeetCode profile" icon="🧩">
            <input
              type="url"
              name="leetcode"
              value={profile.leetcode}
              onChange={handleChange}
              placeholder="https://leetcode.com/u/username"
              className={inputClass}
            />
          </Field>

          <Field label="GeeksforGeeks profile" icon="🌱">
            <input
              type="url"
              name="gfg"
              value={profile.gfg}
              onChange={handleChange}
              placeholder="https://www.geeksforgeeks.org/user/username"
              className={inputClass}
            />
          </Field>

          <Field label="About yourself" icon="✍️" full>
            <textarea
              name="bio"
              value={profile.bio}
              onChange={handleChange}
              rows="4"
              placeholder="Write a short introduction about yourself..."
              className={`${inputClass} resize-none`}
            />
            <p className="mt-1.5 text-right text-xs text-slate-400">
              {profile.bio.length} characters
            </p>
          </Field>
        </Section>

        {/* Actions */}
        <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
          <button
            type="button"
            onClick={() => navigate("/profile")}
            className="rounded-xl bg-white px-7 py-3 text-sm font-semibold text-slate-700 shadow-sm ring-1 ring-slate-200 transition hover:bg-slate-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-pink-500 px-9 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition hover:-translate-y-0.5 hover:shadow-xl focus:outline-none focus:ring-4 focus:ring-indigo-500/30 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
          >
            {saving ? "Saving..." : "Save changes"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default UpdateProfile;