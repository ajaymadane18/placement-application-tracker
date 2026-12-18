import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL

const JOB_TYPES = ['Full Time', 'Part Time', 'Internship', 'Contract', 'Freelance']

const STATUSES = [
  { value: 'Applied', dot: 'bg-sky-400' },
  { value: 'Online Test', dot: 'bg-violet-400' },
  { value: 'Interview Scheduled', dot: 'bg-amber-400' },
  { value: 'Interviewed', dot: 'bg-orange-400' },
  { value: 'Offer Received', dot: 'bg-emerald-400' },
  { value: 'Rejected', dot: 'bg-rose-400' },
  { value: 'Withdrawn', dot: 'bg-slate-400' },
]

const today = () => new Date().toISOString().split('T')[0]

const inputClass =
  'w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-800 ' +
  'placeholder:text-slate-400 outline-none transition ' +
  'focus:border-teal-600 focus:ring-4 focus:ring-teal-600/15'

function Field({ label, htmlFor, children }) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-medium text-slate-700">
        {label}
      </label>
      {children}
    </div>
  )
}

function Select({ id, name, value, onChange, options }) {
  return (
    <div className="relative">
      <select
        id={id}
        name={name}
        value={value}
        onChange={onChange}
        className={`${inputClass} cursor-pointer appearance-none pr-10`}
      >
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
      <svg
        className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
        viewBox="0 0 20 20"
        fill="currentColor"
        aria-hidden="true"
      >
        <path
          fillRule="evenodd"
          d="M5.23 7.21a.75.75 0 011.06.02L10 11.17l3.71-3.94a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
          clipRule="evenodd"
        />
      </svg>
    </div>
  )
}

function AddApplication() {
  const navigate = useNavigate()

  const [application, setApplication] = useState({
    companyName: '',
    jobRole: '',
    date: today(),
    location: '',
    jobType: 'Full Time',
    applicationStatus: 'Applied',
    applicationLink: '',
    jobDescription: '',
  })
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  // One handler for every field – uses the input's `name`
  const handleChange = (e) => {
    const { name, value } = e.target
    setApplication((prev) => ({ ...prev, [name]: value }))
  }

  const handleform = (e) => {
    e.preventDefault()
    postApplication(application)
  }

  const postApplication = (application) => {
    const token = localStorage.getItem('token')
    setSubmitting(true)
    setError('')

    axios
      .post(`${API_URL}/addApplication`, application, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then(() => {
        alert('Application submitted')
        setTimeout(() => navigate('/dashboard'), 1500)
      })
      .catch((err) => {
        console.log('Something went wrong', err)
        setError('Could not save the application. Check your details and try again.')
        setSubmitting(false)
      })
  }

  const currentStatus = STATUSES.find((s) => s.value === application.applicationStatus)

  const prettyDate = application.date
    ? new Date(application.date + 'T00:00:00').toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : 'No date'

  return (
    <div className="min-h-screen bg-slate-100 px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <div className="mx-auto grid max-w-5xl overflow-hidden rounded-3xl bg-white shadow-2xl shadow-slate-300/50 lg:grid-cols-[320px_1fr]">
        {/* Left panel: title + live preview */}
        <aside className="relative flex flex-col justify-between bg-slate-900 p-8 text-white">
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.07]"
            style={{
              backgroundImage:
                'radial-gradient(circle at 1px 1px, white 1px, transparent 0)',
              backgroundSize: '22px 22px',
            }}
          />

          <div className="relative">
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="mb-8 inline-flex items-center gap-1.5 text-sm text-slate-400 transition hover:text-white"
            >
              <span aria-hidden="true">←</span> Back to dashboard
            </button>

            <h1 className="text-3xl font-bold leading-tight tracking-tight">
              Log a new application
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-400">
              Save every job you apply to, so you always know where you stand and what to follow up on.
            </p>
          </div>

          {/* Live preview card */}
          <div className="relative mt-10 rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-sm">
            <p className="text-xs font-medium text-slate-400">Preview</p>
            <p className="mt-2 truncate text-lg font-semibold">
              {application.companyName || 'Company name'}
            </p>
            <p className="truncate text-sm text-slate-300">
              {application.jobRole || 'Job role'}
            </p>

            <div className="mt-4 flex flex-wrap gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1">
                <span className={`h-2 w-2 rounded-full ${currentStatus?.dot}`} />
                {application.applicationStatus}
              </span>
              <span className="rounded-full bg-white/10 px-2.5 py-1">
                {application.jobType}
              </span>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3 text-xs text-slate-400">
              <span className="truncate">{application.location || 'Location'}</span>
              <span className="shrink-0">{prettyDate}</span>
            </div>
          </div>
        </aside>

        {/* Right panel: form */}
        <main className="p-6 sm:p-10">
          <h2 className="text-xl font-semibold text-slate-900">Application details</h2>
          <p className="mt-1 text-sm text-slate-500">
            Fill in the job you applied for. You can edit it later.
          </p>

          <form onSubmit={handleform} className="mt-8 space-y-6">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <Field label="Company name" htmlFor="companyName">
                <input
                  id="companyName"
                  type="text"
                  name="companyName"
                  required
                  placeholder="e.g. TCS"
                  value={application.companyName}
                  onChange={handleChange}
                  className={inputClass}
                />
              </Field>

              <Field label="Job role" htmlFor="jobRole">
                <input
                  id="jobRole"
                  type="text"
                  name="jobRole"
                  required
                  placeholder="e.g. Java Developer"
                  value={application.jobRole}
                  onChange={handleChange}
                  className={inputClass}
                />
              </Field>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <Field label="Application date" htmlFor="date">
                <input
                  id="date"
                  type="date"
                  name="date"
                  required
                  value={application.date}
                  onChange={handleChange}
                  className={`${inputClass} cursor-pointer`}
                />
              </Field>

              <Field label="Location" htmlFor="location">
                <input
                  id="location"
                  type="text"
                  name="location"
                  placeholder="e.g. Pune"
                  value={application.location}
                  onChange={handleChange}
                  className={inputClass}
                />
              </Field>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <Field label="Job type" htmlFor="jobType">
                <Select
                  id="jobType"
                  name="jobType"
                  value={application.jobType}
                  onChange={handleChange}
                  options={JOB_TYPES}
                />
              </Field>

              <Field label="Application status" htmlFor="applicationStatus">
                <Select
                  id="applicationStatus"
                  name="applicationStatus"
                  value={application.applicationStatus}
                  onChange={handleChange}
                  options={STATUSES.map((s) => s.value)}
                />
              </Field>
            </div>

            <Field label="Application link" htmlFor="applicationLink">
              <input
                id="applicationLink"
                type="url"
                name="applicationLink"
                placeholder="https://company.com/careers"
                value={application.applicationLink}
                onChange={handleChange}
                className={inputClass}
              />
            </Field>

            <Field label="Job description" htmlFor="jobDescription">
              <textarea
                id="jobDescription"
                name="jobDescription"
                rows="5"
                placeholder="Paste the required skills and responsibilities here"
                value={application.jobDescription}
                onChange={handleChange}
                className={`${inputClass} resize-y`}
              />
            </Field>

            {error && (
              <p
                role="alert"
                className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
              >
                {error}
              </p>
            )}

            <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => navigate('/dashboard')}
                className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="rounded-lg bg-teal-700 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-800 focus:outline-none focus:ring-4 focus:ring-teal-600/30 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? 'Saving…' : 'Save application'}
              </button>
            </div>
          </form>
        </main>
      </div>
    </div>
  )
}

export default AddApplication