import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const API_URL = import.meta.env.VITE_API_URL;

const getSocialUrl = (url) => {
  if (!url) return "";
  return url.startsWith("http") ? url : `https://${url}`;
};

const getInitials = (name) =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("") || "U";

const formatDate = (d) => {
  if (!d) return "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(d)) {
    return new Date(d + "T00:00:00").toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }
  return d;
};

const SOCIALS = [
  {
    key: "linkedin",
    label: "LinkedIn",
    mark: "in",
    badge: "bg-[#0A66C2]",
    hover: "hover:border-[#0A66C2] hover:shadow-[#0A66C2]/20",
  },
  {
    key: "github",
    label: "GitHub",
    mark: "GH",
    badge: "bg-slate-900",
    hover: "hover:border-slate-900 hover:shadow-slate-900/20",
  },
  {
    key: "leetcode",
    label: "LeetCode",
    mark: "LC",
    badge: "bg-[#FFA116]",
    hover: "hover:border-[#FFA116] hover:shadow-[#FFA116]/30",
  },
  {
    key: "gfg",
    label: "GeeksforGeeks",
    mark: "GfG",
    badge: "bg-[#2F8D46]",
    hover: "hover:border-[#2F8D46] hover:shadow-[#2F8D46]/25",
  },
];

function InfoTile({ icon, label, value, wide }) {
  return (
    <div
      className={`flex items-start gap-3.5 rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-100 transition hover:bg-white hover:shadow-md hover:ring-slate-200 ${
        wide ? "sm:col-span-2" : ""
      }`}
    >
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-lg shadow-sm ring-1 ring-slate-100">
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          {label}
        </p>
        <p
          className={`mt-1 break-words text-sm ${
            value ? "font-semibold text-slate-800" : "text-slate-400"
          }`}
        >
          {value || "Not provided"}
        </p>
      </div>
    </div>
  );
}

function Card({ title, subtitle, children }) {
  return (
    <section className="rounded-3xl bg-white p-6 shadow-xl shadow-indigo-100/60 ring-1 ring-slate-100 sm:p-8">
      <h2 className="text-xl font-bold text-slate-900">{title}</h2>
      {subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}
      <div className="mt-6">{children}</div>
    </section>
  );
}

function Profile() {
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");

      if (!token) {
        navigate("/login");
        return;
      }

      const response = await axios.get(`${API_URL}/api/profile`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setProfile(response.data);
    } catch (err) {
      console.error(err);

      if (err.response?.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("email");
        navigate("/login");
      } else {
        setError("Unable to load your profile.");
      }
    } finally {
      setLoading(false);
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

  if (error) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-gradient-to-br from-indigo-50 via-white to-pink-50 px-4">
        <p className="rounded-xl bg-rose-50 px-5 py-3 font-medium text-rose-700 ring-1 ring-rose-200">
          {error}
        </p>
        <button
          onClick={fetchProfile}
          className="rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition hover:-translate-y-0.5"
        >
          Try again
        </button>
      </div>
    );
  }

  const user = profile?.register || {};

  const fullName = user.fullname || "User";
  const email = user.email || localStorage.getItem("email") || "";

  // Profile completeness
  const trackedFields = [
    profile?.profilePhoto,
    profile?.bio,
    profile?.phone,
    profile?.dateOfBirth,
    profile?.gender,
    profile?.address,
    profile?.city,
    profile?.state,
    profile?.country,
    profile?.pincode,
    profile?.linkedin,
    profile?.github,
    profile?.leetcode,
    profile?.gfg,
  ];
  const filled = trackedFields.filter(Boolean).length;
  const completion = Math.round((filled / trackedFields.length) * 100);

  const location = [profile?.city, profile?.state, profile?.country]
    .filter(Boolean)
    .join(", ");

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-indigo-50 via-white to-pink-50 px-4 pb-16 pt-6 sm:px-6 lg:px-8">
      {/* Decorative blurred blobs */}
      <div className="pointer-events-none absolute -left-24 top-40 h-72 w-72 rounded-full bg-indigo-300/30 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 top-96 h-72 w-72 rounded-full bg-pink-300/30 blur-3xl" />

      <div className="relative mx-auto max-w-5xl">
        {/* Hero card */}
        <div className="overflow-hidden rounded-3xl bg-white shadow-2xl shadow-indigo-200/60 ring-1 ring-slate-100">
          {/* Cover */}
          <div className="relative h-44 bg-gradient-to-r from-indigo-600 via-violet-600 to-pink-500 sm:h-52">
            <div
              className="absolute inset-0 opacity-20"
              style={{
                backgroundImage:
                  "radial-gradient(circle at 1px 1px, white 1.5px, transparent 0)",
                backgroundSize: "24px 24px",
              }}
            />
            <div className="absolute -bottom-10 right-10 h-40 w-40 rounded-full bg-white/10" />
            <div className="absolute -top-10 left-1/3 h-32 w-32 rounded-full bg-white/10" />

            <button
              onClick={() => navigate("/dashboard")}
              className="absolute left-5 top-5 rounded-xl bg-white/20 px-5 py-2.5 text-sm font-semibold text-white ring-1 ring-white/40 backdrop-blur transition hover:bg-white hover:text-indigo-700"
            >
              ← Dashboard
            </button>

            <button
              onClick={() => navigate("/updateProfile")}
              className="absolute right-5 top-5 rounded-xl bg-white/20 px-5 py-2.5 text-sm font-semibold text-white ring-1 ring-white/40 backdrop-blur transition hover:bg-white hover:text-indigo-700"
            >
              ✎ Edit profile
            </button>
          </div>

          <div className="px-6 pb-8 sm:px-10">
            <div className="relative z-10 -mt-16 flex flex-col items-center gap-5 sm:-mt-14 sm:flex-row sm:items-end">
              {/* Avatar */}
              <div className="rounded-full bg-gradient-to-br from-indigo-500 via-violet-500 to-pink-500 p-1 shadow-xl">
                {profile?.profilePhoto && !imgFailed ? (
                  <img
                    src={profile.profilePhoto}
                    alt={fullName}
                    onError={() => setImgFailed(true)}
                    className="h-32 w-32 rounded-full border-4 border-white bg-white object-cover"
                  />
                ) : (
                  <div className="flex h-32 w-32 items-center justify-center rounded-full border-4 border-white bg-gradient-to-br from-indigo-100 to-pink-100 text-4xl font-extrabold text-indigo-700">
                    {getInitials(fullName)}
                  </div>
                )}
              </div>

              <div className="pb-1 text-center sm:text-left">
                <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
                  {fullName}
                </h1>
                {email && <p className="mt-1 text-slate-500">{email}</p>}
                {location && (
                  <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                    📍 {location}
                  </p>
                )}
              </div>
            </div>

            {profile?.bio && (
              <p className="mx-auto mt-6 max-w-3xl text-center leading-7 text-slate-600 sm:mx-0 sm:text-left">
                {profile.bio}
              </p>
            )}

            {/* Quick social buttons */}
            <div className="mt-6 flex flex-wrap justify-center gap-3 sm:justify-start">
              {SOCIALS.filter((s) => profile?.[s.key]).map((s) => (
                <a
                  key={s.key}
                  href={getSocialUrl(profile[s.key])}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-slate-50 py-1.5 pl-1.5 pr-4 text-sm font-semibold text-slate-700 ring-1 ring-slate-200 transition hover:-translate-y-0.5 hover:bg-white hover:shadow-md"
                >
                  <span
                    className={`flex h-7 w-7 items-center justify-center rounded-full text-[10px] font-bold text-white ${s.badge}`}
                  >
                    {s.mark}
                  </span>
                  {s.label}
                </a>
              ))}
            </div>

            {/* Completeness */}
            <div className="mt-8 rounded-2xl bg-gradient-to-r from-indigo-50 to-pink-50 p-5 ring-1 ring-indigo-100">
              <div className="flex items-center justify-between text-sm">
                <p className="font-semibold text-slate-800">
                  Profile completeness
                </p>
                <p className="font-bold text-indigo-700">{completion}%</p>
              </div>
              <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-white">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-indigo-600 via-violet-500 to-pink-500 transition-all duration-700"
                  style={{ width: `${completion}%` }}
                />
              </div>
              {completion < 100 && (
                <p className="mt-2.5 text-xs text-slate-500">
                  Add the missing details to complete your profile.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Details */}
        <div className="mt-8 grid gap-8 lg:grid-cols-2">
          <Card title="Personal information" subtitle="Your basic personal details.">
            <div className="grid gap-4 sm:grid-cols-2">
              <InfoTile icon="👤" label="Full name" value={fullName} />
              <InfoTile icon="✉️" label="Email" value={email} />
              <InfoTile icon="📞" label="Phone" value={profile?.phone} />
              <InfoTile
                icon="🎂"
                label="Date of birth"
                value={formatDate(profile?.dateOfBirth)}
              />
              <InfoTile icon="⚥" label="Gender" value={profile?.gender} />
            </div>
          </Card>

          <Card title="Address" subtitle="Your current location details.">
            <div className="grid gap-4 sm:grid-cols-2">
              <InfoTile icon="🏠" label="Address" value={profile?.address} wide />
              <InfoTile icon="🏙️" label="City" value={profile?.city} />
              <InfoTile icon="🗺️" label="State" value={profile?.state} />
              <InfoTile icon="🌍" label="Country" value={profile?.country} />
              <InfoTile icon="📮" label="Pincode" value={profile?.pincode} />
            </div>
          </Card>
        </div>

        {/* Professional profiles */}
        <div className="mt-8">
          <Card
            title="Professional profiles"
            subtitle="Your presence on the internet."
          >
            <div className="grid gap-4 sm:grid-cols-2">
              {SOCIALS.map((s) => {
                const url = profile?.[s.key];

                const inner = (
                  <>
                    <div
                      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-sm font-bold text-white shadow-md ${s.badge}`}
                    >
                      {s.mark}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-slate-900">{s.label}</p>
                      <p
                        className={`truncate text-sm ${
                          url ? "text-indigo-600" : "text-slate-400"
                        }`}
                      >
                        {url || "Not provided"}
                      </p>
                    </div>
                    {url && (
                      <span className="text-xl text-slate-300 transition group-hover:text-slate-700">
                        ↗
                      </span>
                    )}
                  </>
                );

                return url ? (
                  <a
                    key={s.key}
                    href={getSocialUrl(url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`group flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 transition hover:-translate-y-1 hover:shadow-xl ${s.hover}`}
                  >
                    {inner}
                  </a>
                ) : (
                  <div
                    key={s.key}
                    className="flex items-center gap-4 rounded-2xl border border-dashed border-slate-200 bg-slate-50/60 p-4 opacity-80"
                  >
                    {inner}
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default Profile;