import { useEffect, useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Activity } from "lucide-react";
import {
  archiveExpiredCompletedBookings,
  deleteCenter,
  deleteDiagnosticTest,
  deleteDoctor,
  deleteNewsPost,
  deleteSchedule,
  fetchAllBookings,
  fetchCenters,
  fetchDiagnosticTests,
  fetchDoctorsWithSchedules,
  fetchNewsPosts,
  saveCenter,
  saveDiagnosticTest,
  saveDoctor,
  saveNewsPost,
  saveSchedule,
  signInStaff,
  signOutStaff,
  updateBooking,
  updateBookingStatus,
  uploadDoctorImage,
  uploadNewsImage,
  uploadNewsVideo,
} from "../lib/backendApi";
import {
  DEFAULT_SITE_SETTINGS,
  fetchSiteSettings,
  saveSiteSettings,
  type SiteSettings,
} from "../lib/siteSettings";
import {
  supabase,
  type Booking,
  type BookingStatus,
  type Center,
  type CenterType,
  type DiagnosticTest,
  type Doctor,
  type DoctorGender,
  type DoctorSchedule,
  type NewsPost,
} from "../lib/supabase";
import { isSafeVideoUrl } from "../lib/media";

export const Route = createFileRoute("/admin")({
  component: AdminDashboardPage,
});

const DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];
const ONE_HOUR_MS = 60 * 60 * 1000;

const INPUT_CLASS =
  "w-full border border-input bg-background text-foreground placeholder:text-muted-foreground rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring/40 focus:border-primary";

const SELECT_CLASS =
  "w-full border border-input bg-background text-foreground rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring/40 focus:border-primary";

const PRIMARY_BTN_CLASS =
  "cursor-pointer bg-primary hover:bg-primary/90 disabled:opacity-50 text-primary-foreground px-4 py-2 rounded-xl text-sm font-medium shadow-2xs transition-colors";

const CANCEL_BTN_CLASS =
  "cursor-pointer px-3 py-2 text-sm text-secondary-foreground bg-secondary hover:bg-muted border border-border rounded-xl transition-colors";

type BookingWithMeta = Booking & {
  completed_at?: string | null;
  is_archived?: boolean;
};

const EMPTY_CENTER = {
  name: "",
  type: "both" as CenterType,
  city: "",
  address: "",
  phone: "",
  whatsapp: "",
  open_hours: "7:00 AM – 8:00 PM",
  maps_url: "",
};

const EMPTY_DOCTOR = {
  name: "",
  specialty: "",
  qualifications: "",
  gender: "male" as DoctorGender,
  image_url: "",
};

const EMPTY_SCHEDULE = {
  doctor_id: "",
  center_id: "",
  day_of_week: "Monday",
  start_time: "04:00 PM",
  end_time: "06:30 PM",
};

const EMPTY_TEST = {
  name: "",
  category: "Routine Blood Tests",
  preparation: "",
  price_lkr: "",
};

const EMPTY_POST = {
  title: "",
  category: "Company News",
  summary: "",
  content: "",
  image_url: "",
  media_type: "image" as "image" | "video",
  video_url: "",
  is_pinned: false,
};

function parseLocalDate(dateStr?: string | null): Date | null {
  if (!dateStr) return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    const parts = dateStr.split("-").map(Number);
    const y = parts[0];
    const m = parts[1];
    const d = parts[2];
    if (y !== undefined && m !== undefined && d !== undefined) {
      return new Date(y, m - 1, d);
    }
  }
  const parsed = new Date(dateStr);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function startOfLocalDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0, 0);
}

function isSameLocalDay(d: Date, target: Date): boolean {
  return startOfLocalDay(d).getTime() === startOfLocalDay(target).getTime();
}

function isYesterdayLocal(d: Date, now: Date): boolean {
  const yesterday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() - 1,
  );
  return isSameLocalDay(d, yesterday);
}

function isInCurrentWeek(d: Date, now: Date): boolean {
  const dayOfWeek = now.getDay();
  const diffToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
  const monday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() - diffToMonday,
    0,
    0,
    0,
    0,
  );
  const nextMonday = new Date(
    monday.getFullYear(),
    monday.getMonth(),
    monday.getDate() + 7,
    0,
    0,
    0,
    0,
  );
  const t = startOfLocalDay(d).getTime();
  return t >= monday.getTime() && t < nextMonday.getTime();
}

function isInCurrentMonth(d: Date, now: Date): boolean {
  return (
    d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth()
  );
}

function BrandLogo() {
  return (
    <>
      <img
        src="/logo.png"
        alt="Laksetha Diagnostic Service Logo"
        className="size-10 rounded-xl object-contain shrink-0"
        onError={(e) => {
          e.currentTarget.style.display = "none";
          const fallback = e.currentTarget.nextElementSibling;
          fallback?.classList.remove("hidden");
          fallback?.classList.add("flex");
        }}
      />
      <div className="hidden size-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-xs">
        <Activity className="size-5" aria-hidden="true" />
      </div>
    </>
  );
}

function AdminDashboardPage() {
  const [authenticated, setAuthenticated] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");

  const [tab, setTab] = useState<
    "bookings" | "doctors" | "centers" | "tests" | "news" | "settings"
  >("doctors");
  const [bookings, setBookings] = useState<BookingWithMeta[]>([]);
  const [centers, setCenters] = useState<Center[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [tests, setTests] = useState<DiagnosticTest[]>([]);
  const [newsPosts, setNewsPosts] = useState<NewsPost[]>([]);
  const [siteForm, setSiteForm] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploadingImg, setUploadingImg] = useState(false);
  const [uploadingDocImg, setUploadingDocImg] = useState(false);
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [statsPeriod, setStatsPeriod] = useState<
    "today" | "week" | "month" | "all"
  >("all");
  const [tableDateFilter, setTableDateFilter] = useState<
    "all" | "today" | "yesterday" | "week"
  >("all");
  const [tableDateField, setTableDateField] = useState<
    "created_at" | "preferred_date"
  >("created_at");
  const [tableStatusFilter, setTableStatusFilter] = useState<
    "all" | BookingStatus
  >("all");
  const [bookingSearch, setBookingSearch] = useState("");
  const [nowTick, setNowTick] = useState(() => Date.now());

  const [editingCenterId, setEditingCenterId] = useState<string | null>(null);
  const [editingDoctorId, setEditingDoctorId] = useState<string | null>(null);
  const [editingScheduleId, setEditingScheduleId] = useState<string | null>(
    null,
  );
  const [editingTestId, setEditingTestId] = useState<string | null>(null);
  const [editingPostId, setEditingPostId] = useState<string | null>(null);
  const [editingBooking, setEditingBooking] = useState<{
    id: string;
    reference_code: string;
    patient_name: string;
    patient_phone: string;
    preferred_date: string;
    notes: string;
    status: BookingStatus;
  } | null>(null);

  const [centerForm, setCenterForm] = useState(EMPTY_CENTER);
  const [doctorForm, setDoctorForm] = useState(EMPTY_DOCTOR);
  const [scheduleForm, setScheduleForm] = useState(EMPTY_SCHEDULE);
  const [testForm, setTestForm] = useState(EMPTY_TEST);
  const [postForm, setPostForm] = useState(EMPTY_POST);

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data }) => {
      if (data.session) {
        const { data: staff } = await supabase
          .from("staff_users")
          .select("user_id")
          .eq("user_id", data.session.user.id)
          .maybeSingle();
        setAuthenticated(Boolean(staff));
      }
      setCheckingAuth(false);
    });
  }, []);

  async function loadAllData() {
    setLoading(true);
    try {
      await archiveExpiredCompletedBookings().catch(() => {});
      const [b, c, d, t, n, s] = await Promise.all([
        fetchAllBookings(),
        fetchCenters(),
        fetchDoctorsWithSchedules(),
        fetchDiagnosticTests(),
        fetchNewsPosts(),
        fetchSiteSettings(),
      ]);
      setBookings(b as BookingWithMeta[]);
      setCenters(c);
      setDoctors(d);
      setTests(t);
      setNewsPosts(n);
      setSiteForm(s);
      setNowTick(Date.now());
    } catch (err: any) {
      setFeedback({
        type: "error",
        text: err.message || "Failed to load data from Supabase.",
      });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (authenticated) loadAllData();
  }, [authenticated]);

  useEffect(() => {
    if (!authenticated) return;
    const interval = window.setInterval(async () => {
      const now = Date.now();
      setNowTick(now);
      const hasExpired = bookings.some((b) => {
        if (b.is_archived || b.status !== "completed") return false;
        const completedMs = new Date(b.completed_at || b.created_at).getTime();
        return !Number.isNaN(completedMs) && now - completedMs >= ONE_HOUR_MS;
      });
      if (hasExpired) {
        await archiveExpiredCompletedBookings().catch(() => {});
        const updated = await fetchAllBookings().catch(() => null);
        if (updated) setBookings(updated as BookingWithMeta[]);
      }
    }, 30_000);

    return () => window.clearInterval(interval);
  }, [authenticated, bookings]);

  const bookingStats = useMemo(() => {
    const now = new Date(nowTick);

    const todayTotal = bookings.filter((b) => {
      const d = parseLocalDate(b.created_at);
      return d ? isSameLocalDay(d, now) : false;
    }).length;

    const scoped = bookings.filter((b) => {
      if (statsPeriod === "all") return true;
      const d = parseLocalDate(b.created_at);
      if (!d) return false;
      if (statsPeriod === "today") return isSameLocalDay(d, now);
      if (statsPeriod === "week") return isInCurrentWeek(d, now);
      if (statsPeriod === "month") return isInCurrentMonth(d, now);
      return true;
    });

    return {
      total: scoped.length,
      todayTotal,
      pending: scoped.filter((b) => b.status === "pending").length,
      confirmed: scoped.filter((b) => b.status === "confirmed").length,
      completed: scoped.filter((b) => b.status === "completed").length,
      cancelled: scoped.filter((b) => b.status === "cancelled").length,
    };
  }, [bookings, statsPeriod, nowTick]);

  const filteredTableBookings = useMemo(() => {
    const now = new Date(nowTick);
    const q = bookingSearch.trim().toLowerCase();

    return bookings.filter((b) => {
      if (b.is_archived) return false;
      if (b.status === "completed") {
        const completedMs = new Date(b.completed_at || b.created_at).getTime();
        if (
          !Number.isNaN(completedMs) &&
          nowTick - completedMs >= ONE_HOUR_MS
        ) {
          return false;
        }
      }

      if (tableStatusFilter !== "all" && b.status !== tableStatusFilter) {
        return false;
      }

      if (tableDateFilter !== "all") {
        const rawDate =
          tableDateField === "created_at" ? b.created_at : b.preferred_date;
        const d = parseLocalDate(rawDate);
        if (!d) return false;
        if (tableDateFilter === "today" && !isSameLocalDay(d, now))
          return false;
        if (tableDateFilter === "yesterday" && !isYesterdayLocal(d, now))
          return false;
        if (tableDateFilter === "week" && !isInCurrentWeek(d, now))
          return false;
      }

      if (q) {
        const matchRef = b.reference_code.toLowerCase().includes(q);
        const matchName = b.patient_name.toLowerCase().includes(q);
        const matchPhone = (b.patient_phone || "").toLowerCase().includes(q);
        const matchNearest = (b.nearest_center_name || "")
          .toLowerCase()
          .includes(q);
        const matchAddress = (b.home_address || "").toLowerCase().includes(q);
        if (
          !matchRef &&
          !matchName &&
          !matchPhone &&
          !matchNearest &&
          !matchAddress
        )
          return false;
      }

      return true;
    });
  }, [
    bookings,
    tableDateFilter,
    tableDateField,
    tableStatusFilter,
    bookingSearch,
    nowTick,
  ]);

  async function runAction(
    action: () => Promise<void>,
    successMessage: string,
  ) {
    setSaving(true);
    setFeedback(null);
    try {
      await action();
      setFeedback({ type: "success", text: successMessage });
      await loadAllData();
    } catch (err: any) {
      setFeedback({
        type: "error",
        text: err.message || "Action failed. Check console.",
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setAuthError("");
    try {
      await signInStaff(email, password);
      setAuthenticated(true);
    } catch (err: any) {
      setAuthError(err.message || "Login failed");
    }
  }

  function scrollToTop() {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  if (checkingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-hero text-muted-foreground text-sm">
        Checking session...
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-hero px-4">
        <form
          onSubmit={handleLogin}
          className="w-full max-w-md bg-card p-8 rounded-2xl shadow-card border border-border space-y-5"
        >
          <div className="flex items-center gap-3">
            <BrandLogo />
            <div className="leading-tight">
              <h1 className="text-xl font-bold tracking-tight text-foreground">
                Laksetha Staff Portal
              </h1>
              <span className="block text-[11px] font-medium tracking-wider text-primary uppercase">
                Diagnostic Service
              </span>
            </div>
          </div>

          <p className="text-sm text-muted-foreground">
            Sign in to manage doctors, schedules, centers, and bookings.
          </p>

          {authError && (
            <div className="p-3 text-sm bg-destructive/10 text-destructive border border-destructive/20 rounded-xl">
              {authError}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-foreground mb-1">
              Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-1">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>

          <button
            type="submit"
            className="w-full cursor-pointer bg-brand-gradient hover:opacity-95 text-primary-foreground font-semibold py-2.5 rounded-xl shadow-xs transition-opacity"
          >
            Sign In
          </button>

          <div className="text-center">
            <a
              href="/"
              className="text-xs font-medium text-primary hover:underline"
            >
              ← Back to Public Site
            </a>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-secondary/50 text-foreground">
      <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-18 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <BrandLogo />
            <div className="leading-tight min-w-0">
              <h1 className="text-base sm:text-lg font-bold tracking-tight text-foreground truncate">
                Laksetha Admin Dashboard
              </h1>
              <p className="text-[11px] font-medium tracking-wider text-primary uppercase truncate">
                Manage Channeling Schedules, Centers &amp; Inquiries
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <a
              href="/"
              className="hidden sm:inline-flex items-center rounded-full bg-accent px-3.5 py-1.5 text-sm font-semibold text-accent-foreground transition-colors hover:bg-primary/15"
            >
              View Public Site
            </a>
            <button
              type="button"
              onClick={async () => {
                await signOutStaff();
                setAuthenticated(false);
              }}
              className="cursor-pointer px-3.5 py-1.5 text-sm font-medium bg-secondary hover:bg-muted text-secondary-foreground border border-border rounded-xl transition-colors"
            >
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto p-4 sm:p-6 space-y-6">
        <div className="flex flex-wrap gap-2 border-b border-border pb-3">
          {(
            [
              "doctors",
              "centers",
              "tests",
              "news",
              "bookings",
              "settings",
            ] as const
          ).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => {
                setTab(t);
                setFeedback(null);
              }}
              className={`cursor-pointer px-4 py-2 rounded-xl text-sm font-medium capitalize transition-colors ${
                tab === t
                  ? "bg-primary text-primary-foreground shadow-2xs"
                  : "bg-card text-foreground border border-border hover:bg-accent hover:text-accent-foreground"
              }`}
            >
              {t === "news"
                ? "News & Photos"
                : t === "settings"
                  ? "Site & Contact"
                  : t}
            </button>
          ))}
        </div>

        {feedback && (
          <div
            className={`p-3 rounded-xl text-sm font-medium ${
              feedback.type === "success"
                ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                : "bg-destructive/10 text-destructive border border-destructive/20"
            }`}
          >
            {feedback.text}
          </div>
        )}

        {loading && (
          <p className="text-sm text-muted-foreground">
            Syncing with database...
          </p>
        )}

        {/* DOCTORS & SCHEDULES TAB */}
        {tab === "doctors" && (
          <div className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  runAction(
                    async () => {
                      await saveDoctor({
                        ...(editingDoctorId ? { id: editingDoctorId } : {}),
                        name: doctorForm.name.trim(),
                        specialty: doctorForm.specialty.trim(),
                        qualifications:
                          doctorForm.qualifications.trim() || null,
                        gender: doctorForm.gender,
                        image_url: doctorForm.image_url.trim() || null,
                      });
                      setDoctorForm(EMPTY_DOCTOR);
                      setEditingDoctorId(null);
                    },
                    editingDoctorId
                      ? "Doctor details updated!"
                      : "Doctor added successfully!",
                  );
                }}
                className={`bg-card p-5 rounded-2xl border shadow-card space-y-3 ${
                  editingDoctorId
                    ? "border-amber-400 ring-2 ring-amber-100"
                    : "border-border"
                }`}
              >
                <div className="flex items-center justify-between">
                  <h2 className="font-semibold text-foreground">
                    {editingDoctorId
                      ? "Edit Visiting Doctor"
                      : "1. Add Visiting Doctor"}
                  </h2>
                  {editingDoctorId && (
                    <span className="text-xs font-semibold bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full">
                      Editing Mode
                    </span>
                  )}
                </div>

                <input
                  required
                  placeholder="Doctor Name (e.g., Dr. Nimal Perera)"
                  value={doctorForm.name}
                  onChange={(e) =>
                    setDoctorForm({ ...doctorForm, name: e.target.value })
                  }
                  className={INPUT_CLASS}
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    required
                    placeholder="Specialty (e.g., Cardiologist)"
                    value={doctorForm.specialty}
                    onChange={(e) =>
                      setDoctorForm({
                        ...doctorForm,
                        specialty: e.target.value,
                      })
                    }
                    className={INPUT_CLASS}
                  />
                  <select
                    value={doctorForm.gender}
                    onChange={(e) =>
                      setDoctorForm({
                        ...doctorForm,
                        gender: e.target.value as DoctorGender,
                      })
                    }
                    className={SELECT_CLASS}
                  >
                    <option value="male">Male Doctor</option>
                    <option value="female">Female Doctor</option>
                  </select>
                </div>
                <input
                  placeholder="Qualifications (e.g., MBBS, MD)"
                  value={doctorForm.qualifications}
                  onChange={(e) =>
                    setDoctorForm({
                      ...doctorForm,
                      qualifications: e.target.value,
                    })
                  }
                  className={INPUT_CLASS}
                />

                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-muted-foreground">
                    Doctor Profile Photo (Optional — uses Male/Female icon if
                    empty)
                  </label>
                  <div className="flex items-center gap-3">
                    <input
                      type="file"
                      accept="image/*"
                      disabled={uploadingDocImg}
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        setUploadingDocImg(true);
                        try {
                          const url = await uploadDoctorImage(file);
                          setDoctorForm((prev) => ({
                            ...prev,
                            image_url: url,
                          }));
                          setFeedback({
                            type: "success",
                            text: "Doctor photo uploaded!",
                          });
                        } catch (err: any) {
                          setFeedback({
                            type: "error",
                            text: err.message || "Doctor photo upload failed",
                          });
                        } finally {
                          setUploadingDocImg(false);
                        }
                      }}
                      className="text-xs text-muted-foreground file:mr-2 file:rounded-lg file:border-0 file:bg-accent file:px-2.5 file:py-1 file:text-xs file:font-semibold file:text-accent-foreground hover:file:bg-primary/15"
                    />
                    {doctorForm.image_url && (
                      <div className="flex items-center gap-2">
                        <img
                          src={doctorForm.image_url}
                          alt="Preview"
                          className="size-10 rounded-xl object-cover border border-border"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setDoctorForm({ ...doctorForm, image_url: "" })
                          }
                          className="cursor-pointer text-xs text-destructive hover:underline"
                        >
                          Remove
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="submit"
                    disabled={saving || uploadingDocImg}
                    className={PRIMARY_BTN_CLASS}
                  >
                    {uploadingDocImg
                      ? "Uploading Photo..."
                      : saving
                        ? "Saving..."
                        : editingDoctorId
                          ? "Update Doctor"
                          : "Save Doctor"}
                  </button>
                  {editingDoctorId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingDoctorId(null);
                        setDoctorForm(EMPTY_DOCTOR);
                      }}
                      className={CANCEL_BTN_CLASS}
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!scheduleForm.doctor_id || !scheduleForm.center_id) {
                    setFeedback({
                      type: "error",
                      text: "Please select both a Doctor and a Center first.",
                    });
                    return;
                  }
                  runAction(
                    async () => {
                      await saveSchedule({
                        ...(editingScheduleId ? { id: editingScheduleId } : {}),
                        ...scheduleForm,
                      });
                      setEditingScheduleId(null);
                      setScheduleForm((prev) => ({
                        ...EMPTY_SCHEDULE,
                        doctor_id: prev.doctor_id,
                        center_id: prev.center_id,
                      }));
                    },
                    editingScheduleId
                      ? "Time slot updated!"
                      : "Channeling time slot added!",
                  );
                }}
                className={`bg-card p-5 rounded-2xl border shadow-card space-y-3 ${
                  editingScheduleId
                    ? "border-amber-400 ring-2 ring-amber-100"
                    : "border-border"
                }`}
              >
                <div className="flex items-center justify-between">
                  <h2 className="font-semibold text-foreground">
                    {editingScheduleId
                      ? "Edit Channeling Time Slot"
                      : "2. Assign Channeling Timetable"}
                  </h2>
                  {editingScheduleId && (
                    <span className="text-xs font-semibold bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full">
                      Editing Slot
                    </span>
                  )}
                </div>

                <select
                  required
                  value={scheduleForm.doctor_id}
                  onChange={(e) =>
                    setScheduleForm({
                      ...scheduleForm,
                      doctor_id: e.target.value,
                    })
                  }
                  className={SELECT_CLASS}
                >
                  <option value="">Select Doctor</option>
                  {doctors.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name} ({d.specialty})
                    </option>
                  ))}
                </select>
                <select
                  required
                  value={scheduleForm.center_id}
                  onChange={(e) =>
                    setScheduleForm({
                      ...scheduleForm,
                      center_id: e.target.value,
                    })
                  }
                  className={SELECT_CLASS}
                >
                  <option value="">
                    Select Channeling Center (Add a center first if empty)
                  </option>
                  {centers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <div className="grid grid-cols-3 gap-2">
                  <select
                    value={scheduleForm.day_of_week}
                    onChange={(e) =>
                      setScheduleForm({
                        ...scheduleForm,
                        day_of_week: e.target.value,
                      })
                    }
                    className={SELECT_CLASS}
                  >
                    {DAYS.map((day) => (
                      <option key={day} value={day}>
                        {day}
                      </option>
                    ))}
                  </select>
                  <input
                    required
                    placeholder="Start (4:00 PM)"
                    value={scheduleForm.start_time}
                    onChange={(e) =>
                      setScheduleForm({
                        ...scheduleForm,
                        start_time: e.target.value,
                      })
                    }
                    className={INPUT_CLASS}
                  />
                  <input
                    required
                    placeholder="End (6:30 PM)"
                    value={scheduleForm.end_time}
                    onChange={(e) =>
                      setScheduleForm({
                        ...scheduleForm,
                        end_time: e.target.value,
                      })
                    }
                    className={INPUT_CLASS}
                  />
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="submit"
                    disabled={saving}
                    className={PRIMARY_BTN_CLASS}
                  >
                    {saving
                      ? "Saving..."
                      : editingScheduleId
                        ? "Update Time Slot"
                        : "Add Time Slot"}
                  </button>
                  {editingScheduleId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingScheduleId(null);
                        setScheduleForm(EMPTY_SCHEDULE);
                      }}
                      className={CANCEL_BTN_CLASS}
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            </div>

            <div className="bg-card rounded-2xl border border-border shadow-card divide-y divide-border overflow-hidden">
              {doctors.map((doc) => (
                <div
                  key={doc.id}
                  className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div>
                    <div className="font-semibold text-foreground flex flex-wrap items-center gap-2">
                      <span>{doc.name}</span>
                      <span className="text-xs font-normal text-muted-foreground">
                        {doc.qualifications}
                      </span>
                      <span className="text-[11px] uppercase bg-secondary text-secondary-foreground px-2 py-0.5 rounded-full">
                        {doc.gender || "male"}
                      </span>
                    </div>
                    <div className="text-sm font-medium text-primary">
                      {doc.specialty}
                    </div>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {doc.doctor_schedules?.map((s: DoctorSchedule) => (
                        <span
                          key={s.id}
                          className="inline-flex items-center gap-2 text-xs bg-accent/80 text-accent-foreground border border-primary/15 px-2.5 py-1 rounded-full"
                        >
                          <button
                            type="button"
                            title="Click to edit this time slot"
                            onClick={() => {
                              setEditingScheduleId(s.id);
                              setScheduleForm({
                                doctor_id: doc.id,
                                center_id: s.center_id,
                                day_of_week: s.day_of_week,
                                start_time: s.start_time,
                                end_time: s.end_time,
                              });
                              scrollToTop();
                            }}
                            className="cursor-pointer hover:text-primary hover:underline text-left"
                          >
                            {s.center?.name}: {s.day_of_week} ({s.start_time} –{" "}
                            {s.end_time}) ✎
                          </button>
                          <button
                            type="button"
                            title="Delete time slot"
                            onClick={() =>
                              runAction(
                                () => deleteSchedule(s.id),
                                "Time slot removed.",
                              )
                            }
                            className="cursor-pointer text-destructive font-bold"
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center gap-3 self-start shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingDoctorId(doc.id);
                        setDoctorForm({
                          name: doc.name,
                          specialty: doc.specialty,
                          qualifications: doc.qualifications || "",
                          gender: doc.gender === "female" ? "female" : "male",
                          image_url: doc.image_url || "",
                        });
                        scrollToTop();
                      }}
                      className="cursor-pointer text-xs font-semibold text-primary hover:underline"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        runAction(() => deleteDoctor(doc.id), "Doctor deleted.")
                      }
                      className="cursor-pointer text-xs text-destructive hover:underline"
                    >
                      Delete Doctor
                    </button>
                  </div>
                </div>
              ))}
              {doctors.length === 0 && (
                <div className="p-6 text-center text-sm text-muted-foreground">
                  No doctors added yet.
                </div>
              )}
            </div>
          </div>
        )}

        {/* CENTERS TAB */}
        {tab === "centers" && (
          <div className="space-y-6">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                runAction(
                  async () => {
                    await saveCenter({
                      ...(editingCenterId ? { id: editingCenterId } : {}),
                      ...centerForm,
                      maps_url: centerForm.maps_url.trim() || null,
                    });
                    setCenterForm(EMPTY_CENTER);
                    setEditingCenterId(null);
                  },
                  editingCenterId
                    ? "Center updated successfully!"
                    : "Center added successfully!",
                );
              }}
              className={`bg-card p-5 rounded-2xl border shadow-card space-y-3 ${
                editingCenterId
                  ? "border-amber-400 ring-2 ring-amber-100"
                  : "border-border"
              }`}
            >
              <div className="flex items-center justify-between">
                <h2 className="font-semibold text-foreground">
                  {editingCenterId
                    ? "Edit Center Details"
                    : "Add New Center / Collection Point"}
                </h2>
                {editingCenterId && (
                  <span className="text-xs font-semibold bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full">
                    Editing Mode
                  </span>
                )}
              </div>

              <div className="grid items-start gap-x-3 gap-y-6 md:grid-cols-3">
                <input
                  required
                  placeholder="Center Name"
                  value={centerForm.name}
                  onChange={(e) =>
                    setCenterForm({ ...centerForm, name: e.target.value })
                  }
                  className={INPUT_CLASS}
                />
                <select
                  value={centerForm.type}
                  onChange={(e) =>
                    setCenterForm({
                      ...centerForm,
                      type: e.target.value as CenterType,
                    })
                  }
                  className={SELECT_CLASS}
                >
                  <option value="both">Channeling &amp; Lab</option>
                  <option value="channeling">Channeling Center</option>
                  <option value="collection">Blood Collection Point</option>
                  <option value="diagnostic">Diagnostic Lab</option>
                </select>
                <input
                  required
                  placeholder="City"
                  value={centerForm.city}
                  onChange={(e) =>
                    setCenterForm({ ...centerForm, city: e.target.value })
                  }
                  className={INPUT_CLASS}
                />
                <input
                  required
                  placeholder="Full Address"
                  value={centerForm.address}
                  onChange={(e) =>
                    setCenterForm({ ...centerForm, address: e.target.value })
                  }
                  className={INPUT_CLASS}
                />
                <input
                  required
                  placeholder="Center Phone (037222XXXX)"
                  value={centerForm.phone}
                  onChange={(e) =>
                    setCenterForm({ ...centerForm, phone: e.target.value })
                  }
                  className={INPUT_CLASS}
                />
                <div className="relative pb-4">
                  <input
                    placeholder="WhatsApp (9477XXXXXXX)"
                    value={centerForm.whatsapp}
                    onChange={(e) =>
                      setCenterForm({ ...centerForm, whatsapp: e.target.value })
                    }
                    className={INPUT_CLASS}
                  />
                  <p className="absolute top-full left-4 mt-1 whitespace-normal text-[10px] leading-tight text-slate-500">
                    Enter this channeling center&apos;s WhatsApp number (not the hotline)
                  </p>
                </div>
                <input
                  required
                  placeholder="Open Hours"
                  value={centerForm.open_hours}
                  onChange={(e) =>
                    setCenterForm({ ...centerForm, open_hours: e.target.value })
                  }
                  className={INPUT_CLASS}
                />
                <input
                  placeholder="Google Maps URL (Optional)"
                  value={centerForm.maps_url}
                  onChange={(e) =>
                    setCenterForm({ ...centerForm, maps_url: e.target.value })
                  }
                  className={INPUT_CLASS}
                />
                <div className="flex items-center gap-2">
                  <button
                    type="submit"
                    disabled={saving}
                    className={`flex-1 ${PRIMARY_BTN_CLASS}`}
                  >
                    {saving
                      ? "Saving..."
                      : editingCenterId
                        ? "Update Center"
                        : "Add Center"}
                  </button>
                  {editingCenterId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCenterId(null);
                        setCenterForm(EMPTY_CENTER);
                      }}
                      className={CANCEL_BTN_CLASS}
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            </form>

            <div className="bg-card rounded-2xl border border-border shadow-card divide-y divide-border overflow-hidden">
              {centers.map((c) => (
                <div
                  key={c.id}
                  className="p-4 flex items-center justify-between gap-4"
                >
                  <div>
                    <div className="font-semibold text-foreground flex flex-wrap items-center gap-2">
                      <span>{c.name}</span>
                      <span className="rounded-full bg-accent px-2 py-0.5 text-[11px] font-semibold text-accent-foreground uppercase">
                        {c.type}
                      </span>
                    </div>
                    <div className="text-xs text-muted-foreground mt-0.5">
                      {c.address} ({c.city}) • {c.phone} • WhatsApp:{" "}
                      {c.whatsapp || (
                        <span className="font-semibold text-amber-700">
                          ⚠ WhatsApp missing
                        </span>
                      )}{" "}
                      • {c.open_hours}
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCenterId(c.id);
                        setCenterForm({
                          name: c.name,
                          type: c.type,
                          city: c.city,
                          address: c.address,
                          phone: c.phone,
                          whatsapp: c.whatsapp,
                          open_hours: c.open_hours,
                          maps_url: c.maps_url || "",
                        });
                        scrollToTop();
                      }}
                      className="cursor-pointer text-xs font-semibold text-primary hover:underline"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        runAction(() => deleteCenter(c.id), "Center deleted.")
                      }
                      className="cursor-pointer text-xs text-destructive hover:underline"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
              {centers.length === 0 && (
                <div className="p-6 text-center text-sm text-muted-foreground">
                  No centers added yet.
                </div>
              )}
            </div>
          </div>
        )}

        {/* TESTS TAB */}
        {tab === "tests" && (
          <div className="space-y-6">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                runAction(
                  async () => {
                    await saveDiagnosticTest({
                      ...(editingTestId ? { id: editingTestId } : {}),
                      name: testForm.name.trim(),
                      category: testForm.category.trim(),
                      preparation: testForm.preparation.trim() || null,
                      price_lkr: testForm.price_lkr
                        ? Number(testForm.price_lkr)
                        : null,
                    });
                    setTestForm(EMPTY_TEST);
                    setEditingTestId(null);
                  },
                  editingTestId
                    ? "Diagnostic test updated!"
                    : "Diagnostic test added!",
                );
              }}
              className={`bg-card p-5 rounded-2xl border shadow-card space-y-3 ${
                editingTestId
                  ? "border-amber-400 ring-2 ring-amber-100"
                  : "border-border"
              }`}
            >
              <div className="flex items-center justify-between">
                <h2 className="font-semibold text-foreground">
                  {editingTestId
                    ? "Edit Diagnostic Test"
                    : "Add Diagnostic Test"}
                </h2>
                {editingTestId && (
                  <span className="text-xs font-semibold bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full">
                    Editing Mode
                  </span>
                )}
              </div>

              <div className="grid md:grid-cols-5 gap-3">
                <input
                  required
                  placeholder="Test Name (e.g., Full Blood Count)"
                  value={testForm.name}
                  onChange={(e) =>
                    setTestForm({ ...testForm, name: e.target.value })
                  }
                  className={INPUT_CLASS}
                />
                <input
                  required
                  placeholder="Category"
                  value={testForm.category}
                  onChange={(e) =>
                    setTestForm({ ...testForm, category: e.target.value })
                  }
                  className={INPUT_CLASS}
                />
                <input
                  placeholder="Preparation (e.g., 10h Fasting)"
                  value={testForm.preparation}
                  onChange={(e) =>
                    setTestForm({ ...testForm, preparation: e.target.value })
                  }
                  className={INPUT_CLASS}
                />
                <input
                  type="number"
                  min="0"
                  placeholder="Price LKR (Optional)"
                  value={testForm.price_lkr}
                  onChange={(e) =>
                    setTestForm({ ...testForm, price_lkr: e.target.value })
                  }
                  className={INPUT_CLASS}
                />
                <div className="flex items-center gap-2">
                  <button
                    type="submit"
                    disabled={saving}
                    className={`flex-1 ${PRIMARY_BTN_CLASS}`}
                  >
                    {saving
                      ? "Saving..."
                      : editingTestId
                        ? "Update Test"
                        : "Add Test"}
                  </button>
                  {editingTestId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingTestId(null);
                        setTestForm(EMPTY_TEST);
                      }}
                      className={CANCEL_BTN_CLASS}
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            </form>

            <div className="bg-card rounded-2xl border border-border shadow-card divide-y divide-border overflow-hidden">
              {tests.map((t) => (
                <div
                  key={t.id}
                  className="p-4 flex items-center justify-between gap-4"
                >
                  <div>
                    <div className="font-semibold text-foreground">
                      {t.name}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {t.category}
                      {t.preparation ? ` • ${t.preparation}` : ""}
                      {t.price_lkr
                        ? ` • LKR ${Number(t.price_lkr).toLocaleString()}`
                        : ""}
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingTestId(t.id);
                        setTestForm({
                          name: t.name,
                          category: t.category,
                          preparation: t.preparation || "",
                          price_lkr:
                            t.price_lkr != null ? String(t.price_lkr) : "",
                        });
                        scrollToTop();
                      }}
                      className="cursor-pointer text-xs font-semibold text-primary hover:underline"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        runAction(
                          () => deleteDiagnosticTest(t.id),
                          "Test deleted.",
                        )
                      }
                      className="cursor-pointer text-xs text-destructive hover:underline"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
              {tests.length === 0 && (
                <div className="p-6 text-center text-sm text-muted-foreground">
                  No tests added yet.
                </div>
              )}
            </div>
          </div>
        )}

        {/* NEWS & PHOTOS TAB */}
        {tab === "news" && (
          <div className="space-y-6">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                runAction(
                  async () => {
                    if (
                      postForm.media_type === "video" &&
                      postForm.video_url.trim() &&
                      !isSafeVideoUrl(postForm.video_url)
                    ) {
                      throw new Error(
                        "Enter a valid http(s) YouTube or direct MP4/WebM video URL.",
                      );
                    }
                    await saveNewsPost({
                      ...(editingPostId ? { id: editingPostId } : {}),
                      title: postForm.title.trim(),
                      category: postForm.category,
                      summary: postForm.summary.trim(),
                      content: postForm.content.trim() || null,
                      image_url: postForm.image_url.trim() || null,
                      media_type: postForm.media_type,
                      video_url:
                        postForm.media_type === "video"
                          ? postForm.video_url.trim() || null
                          : null,
                      is_featured_photo: true,
                      is_pinned: postForm.is_pinned,
                      is_published: true,
                    });
                    setPostForm(EMPTY_POST);
                    setEditingPostId(null);
                  },
                  editingPostId
                    ? "News post updated!"
                    : "News post & photo published!",
                );
              }}
              className={`bg-card p-5 rounded-2xl border shadow-card space-y-3 ${
                editingPostId
                  ? "border-amber-400 ring-2 ring-amber-100"
                  : "border-border"
              }`}
            >
              <div className="flex items-center justify-between">
                <h2 className="font-semibold text-foreground">
                  {editingPostId
                    ? "Edit News Post or Photo"
                    : "Publish News Post or Company Photo"}
                </h2>
                {editingPostId && (
                  <span className="text-xs font-semibold bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full">
                    Editing Mode
                  </span>
                )}
              </div>

              <div className="grid md:grid-cols-2 gap-3">
                <input
                  required
                  placeholder="Post Headline (e.g., Free Diabetes Camp in Kurunegala)"
                  value={postForm.title}
                  onChange={(e) =>
                    setPostForm({ ...postForm, title: e.target.value })
                  }
                  className={INPUT_CLASS}
                />
                <select
                  value={postForm.category}
                  onChange={(e) =>
                    setPostForm({ ...postForm, category: e.target.value })
                  }
                  className={SELECT_CLASS}
                >
                  <option value="Company News">Company News</option>
                  <option value="Company Gallery">Company Gallery</option>
                  <option value="Health Tips">Health Tips</option>
                  <option value="Medical Camp">Medical Camp</option>
                </select>
              </div>

              <input
                required
                placeholder="Short Summary (shown on cards)"
                value={postForm.summary}
                onChange={(e) =>
                  setPostForm({ ...postForm, summary: e.target.value })
                }
                className={INPUT_CLASS}
              />

              <textarea
                rows={3}
                placeholder="Full article details (optional)"
                value={postForm.content}
                onChange={(e) =>
                  setPostForm({ ...postForm, content: e.target.value })
                }
                className={INPUT_CLASS}
              />

              <div className="grid gap-3 md:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-muted-foreground">
                    Media type
                  </label>
                  <select
                    value={postForm.media_type}
                    onChange={(e) =>
                      setPostForm({
                        ...postForm,
                        media_type: e.target.value as "image" | "video",
                      })
                    }
                    className={SELECT_CLASS}
                  >
                    <option value="image">Photo</option>
                    <option value="video">Video</option>
                  </select>
                </div>
                {postForm.media_type === "video" && (
                  <input
                    placeholder="YouTube or direct MP4/WebM video URL"
                    value={postForm.video_url}
                    onChange={(e) =>
                      setPostForm({ ...postForm, video_url: e.target.value })
                    }
                    className={INPUT_CLASS}
                  />
                )}
              </div>

              {postForm.media_type === "video" && (
                <div className="grid gap-2 md:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-muted-foreground">
                      Upload video (max 50 MB)
                    </label>
                    <input
                      type="file"
                      accept="video/mp4,video/webm,video/quicktime"
                      disabled={uploadingVideo}
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        setUploadingVideo(true);
                        try {
                          const url = await uploadNewsVideo(file);
                          setPostForm((prev) => ({ ...prev, video_url: url }));
                          setFeedback({ type: "success", text: "Video uploaded!" });
                        } catch (err: any) {
                          setFeedback({
                            type: "error",
                            text: err.message || "Video upload failed",
                          });
                        } finally {
                          setUploadingVideo(false);
                        }
                      }}
                      className="text-xs text-muted-foreground file:mr-2 file:rounded-lg file:border-0 file:bg-accent file:px-2.5 file:py-1 file:text-xs file:font-semibold file:text-accent-foreground"
                    />
                  </div>
                </div>
              )}

              <div className="grid md:grid-cols-2 gap-3 items-center">
                <input
                  placeholder="Image URL (or upload a photo on the right)"
                  value={postForm.image_url}
                  onChange={(e) =>
                    setPostForm({ ...postForm, image_url: e.target.value })
                  }
                  className={INPUT_CLASS}
                />
                <input
                  type="file"
                  accept="image/*"
                  disabled={uploadingImg}
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    setUploadingImg(true);
                    try {
                      const url = await uploadNewsImage(file);
                      setPostForm((prev) => ({ ...prev, image_url: url }));
                      setFeedback({ type: "success", text: "Photo uploaded!" });
                    } catch (err: any) {
                      setFeedback({
                        type: "error",
                        text: err.message || "Image upload failed",
                      });
                    } finally {
                      setUploadingImg(false);
                    }
                  }}
                  className="text-xs text-muted-foreground file:mr-2 file:rounded-lg file:border-0 file:bg-accent file:px-2.5 file:py-1 file:text-xs file:font-semibold file:text-accent-foreground hover:file:bg-primary/15"
                />
              </div>

              <label className="flex items-center gap-2 text-sm text-foreground cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={postForm.is_pinned}
                  onChange={(e) =>
                    setPostForm({ ...postForm, is_pinned: e.target.checked })
                  }
                  className="rounded border-input accent-primary"
                />
                <span>
                  Pin to Home Spotlight (keeps displaying in the rotating window
                  even after 7 days)
                </span>
              </label>

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="submit"
                  disabled={saving || uploadingImg || uploadingVideo}
                  className={PRIMARY_BTN_CLASS}
                >
                  {uploadingVideo
                    ? "Uploading Video..."
                    : uploadingImg
                    ? "Uploading Photo..."
                    : saving
                      ? "Saving..."
                      : editingPostId
                        ? "Update Post"
                        : "Publish Post"}
                </button>
                {editingPostId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingPostId(null);
                      setPostForm(EMPTY_POST);
                    }}
                    className={CANCEL_BTN_CLASS}
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>

            <div className="bg-card rounded-2xl border border-border shadow-card divide-y divide-border overflow-hidden">
              {newsPosts.map((p) => (
                <div
                  key={p.id}
                  className="p-4 flex items-center justify-between gap-4"
                >
                  <div>
                    <div className="font-semibold text-foreground flex flex-wrap items-center gap-2">
                      <span>{p.title}</span>
                      <span className="rounded-full bg-accent px-2 py-0.5 text-[11px] font-medium text-accent-foreground">
                        {p.category}
                      </span>
                      {p.is_pinned && (
                        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                          Pinned
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-muted-foreground mt-0.5">
                      {p.summary}
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingPostId(p.id);
                        setPostForm({
                          title: p.title,
                          category: p.category,
                          summary: p.summary,
                          content: p.content || "",
                          image_url: p.image_url || "",
                          media_type: p.media_type || "image",
                          video_url: p.video_url || "",
                          is_pinned: Boolean(p.is_pinned),
                        });
                        scrollToTop();
                      }}
                      className="cursor-pointer text-xs font-semibold text-primary hover:underline"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        runAction(
                          () =>
                            saveNewsPost({ id: p.id, is_pinned: !p.is_pinned }),
                          p.is_pinned
                            ? "Post unpinned from Home."
                            : "Post pinned to Home Spotlight!",
                        )
                      }
                      className={`cursor-pointer text-xs font-medium px-2.5 py-1 rounded-lg border transition-colors ${
                        p.is_pinned
                          ? "bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100"
                          : "bg-secondary text-secondary-foreground border-border hover:bg-muted"
                      }`}
                    >
                      {p.is_pinned ? "Unpin" : "Pin"}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        runAction(() => deleteNewsPost(p.id), "Post deleted.")
                      }
                      className="cursor-pointer text-xs text-destructive hover:underline"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
              {newsPosts.length === 0 && (
                <div className="p-6 text-center text-sm text-muted-foreground">
                  No news posts published yet.
                </div>
              )}
            </div>
          </div>
        )}

        {/* BOOKINGS TAB */}
        {tab === "bookings" && (
          <div className="space-y-5">
            <div className="bg-card p-5 rounded-2xl border border-border shadow-card space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="font-semibold text-foreground">
                    Booking Summary
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Completed bookings auto-remove from the table after 1 hour
                    while keeping their total count here.
                  </p>
                </div>

                <div className="inline-flex rounded-xl border border-border bg-secondary/70 p-1 self-start">
                  {(
                    [
                      { id: "today", label: "This Day" },
                      { id: "week", label: "This Week" },
                      { id: "month", label: "This Month" },
                      { id: "all", label: "All Time" },
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setStatsPeriod(item.id)}
                      className={`cursor-pointer px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                        statsPeriod === item.id
                          ? "bg-primary text-primary-foreground shadow-2xs"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                <div className="rounded-xl border border-border bg-secondary/60 p-3.5">
                  <div className="text-xs font-medium text-muted-foreground">
                    Total Bookings
                  </div>
                  <div className="mt-1 text-2xl font-bold text-foreground">
                    {bookingStats.total}
                  </div>
                </div>
                <div className="rounded-xl border border-primary/25 bg-accent p-3.5">
                  <div className="text-xs font-medium text-accent-foreground">
                    Today Total
                  </div>
                  <div className="mt-1 text-2xl font-bold text-primary">
                    {bookingStats.todayTotal}
                  </div>
                </div>
                <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5">
                  <div className="text-xs font-medium text-amber-800">
                    Pending
                  </div>
                  <div className="mt-1 text-2xl font-bold text-amber-900">
                    {bookingStats.pending}
                  </div>
                </div>
                <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-3.5">
                  <div className="text-xs font-medium text-blue-800">
                    Confirmed
                  </div>
                  <div className="mt-1 text-2xl font-bold text-blue-900">
                    {bookingStats.confirmed}
                  </div>
                </div>
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5">
                  <div className="text-xs font-medium text-emerald-800">
                    Completed
                  </div>
                  <div className="mt-1 text-2xl font-bold text-emerald-900">
                    {bookingStats.completed}
                  </div>
                </div>
                <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-3.5">
                  <div className="text-xs font-medium text-rose-800">
                    Cancelled
                  </div>
                  <div className="mt-1 text-2xl font-bold text-rose-900">
                    {bookingStats.cancelled}
                  </div>
                </div>
              </div>
            </div>

            {editingBooking && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  runAction(async () => {
                    await updateBooking(editingBooking.id, {
                      patient_name: editingBooking.patient_name.trim(),
                      patient_phone:
                        editingBooking.patient_phone.trim() || null,
                      preferred_date: editingBooking.preferred_date,
                      notes: editingBooking.notes.trim() || null,
                      status: editingBooking.status,
                    });
                    setEditingBooking(null);
                  }, `Booking ${editingBooking.reference_code} updated!`);
                }}
                className="bg-card p-5 rounded-2xl border border-amber-400 ring-2 ring-amber-100 shadow-card space-y-3"
              >
                <div className="flex items-center justify-between">
                  <h2 className="font-semibold text-foreground">
                    Edit Booking ({editingBooking.reference_code})
                  </h2>
                  <span className="text-xs font-semibold bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full">
                    Editing Request
                  </span>
                </div>

                <div className="grid md:grid-cols-4 gap-3">
                  <input
                    required
                    placeholder="Patient Name"
                    value={editingBooking.patient_name}
                    onChange={(e) =>
                      setEditingBooking({
                        ...editingBooking,
                        patient_name: e.target.value,
                      })
                    }
                    className={INPUT_CLASS}
                  />
                  <input
                    placeholder="Patient Phone"
                    value={editingBooking.patient_phone}
                    onChange={(e) =>
                      setEditingBooking({
                        ...editingBooking,
                        patient_phone: e.target.value,
                      })
                    }
                    className={INPUT_CLASS}
                  />
                  <input
                    type="date"
                    required
                    value={editingBooking.preferred_date}
                    onChange={(e) =>
                      setEditingBooking({
                        ...editingBooking,
                        preferred_date: e.target.value,
                      })
                    }
                    className={INPUT_CLASS}
                  />
                  <select
                    value={editingBooking.status}
                    onChange={(e) =>
                      setEditingBooking({
                        ...editingBooking,
                        status: e.target.value as BookingStatus,
                      })
                    }
                    className={SELECT_CLASS}
                  >
                    <option value="pending">Pending</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="completed">
                      Completed (Auto-deletes in 1h)
                    </option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>

                <input
                  placeholder="Staff Notes / Appointment Time (Optional)"
                  value={editingBooking.notes}
                  onChange={(e) =>
                    setEditingBooking({
                      ...editingBooking,
                      notes: e.target.value,
                    })
                  }
                  className={INPUT_CLASS}
                />

                <div className="flex items-center gap-2">
                  <button
                    type="submit"
                    disabled={saving}
                    className={PRIMARY_BTN_CLASS}
                  >
                    {saving ? "Saving..." : "Update Booking"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingBooking(null)}
                    className={CANCEL_BTN_CLASS}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            <div className="bg-card p-4 rounded-2xl border border-border shadow-card flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                {(
                  [
                    { id: "all", label: "All Active" },
                    { id: "today", label: "Today" },
                    { id: "yesterday", label: "Yesterday" },
                    { id: "week", label: "In This Week" },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTableDateFilter(item.id)}
                    className={`cursor-pointer px-3 py-1.5 text-xs font-semibold rounded-xl border transition-colors ${
                      tableDateFilter === item.id
                        ? "bg-primary text-primary-foreground border-primary"
                        : "bg-secondary/60 text-foreground border-border hover:bg-accent hover:text-accent-foreground"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}

                <select
                  aria-label="Date field to filter by"
                  value={tableDateField}
                  onChange={(e) =>
                    setTableDateField(
                      e.target.value as "created_at" | "preferred_date",
                    )
                  }
                  className="border border-input rounded-xl px-2.5 py-1.5 text-xs bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring/40"
                >
                  <option value="created_at">By Booked Date</option>
                  <option value="preferred_date">By Appointment Date</option>
                </select>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  aria-label="Filter by status"
                  value={tableStatusFilter}
                  onChange={(e) =>
                    setTableStatusFilter(
                      e.target.value as "all" | BookingStatus,
                    )
                  }
                  className="border border-input rounded-xl px-2.5 py-1.5 text-xs bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring/40"
                >
                  <option value="all">All Statuses</option>
                  <option value="pending">Pending</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>

                <input
                  type="text"
                  placeholder="Search Ref ID or Patient..."
                  value={bookingSearch}
                  onChange={(e) => setBookingSearch(e.target.value)}
                  className="border border-input bg-background text-foreground placeholder:text-muted-foreground rounded-xl px-3 py-1.5 text-xs w-48 focus:outline-none focus:ring-2 focus:ring-ring/40 focus:border-primary"
                />
              </div>
            </div>

            <div className="bg-card rounded-2xl border border-border shadow-card overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-secondary/70 text-muted-foreground border-b border-border">
                  <tr>
                    <th className="p-3 font-semibold">Ref ID</th>
                    <th className="p-3 font-semibold">Patient</th>
                    <th className="p-3 font-semibold">Type</th>
                    <th className="p-3 font-semibold">Details</th>
                    <th className="p-3 font-semibold">Appt. Date</th>
                    <th className="p-3 font-semibold">Status</th>
                    <th className="p-3 font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filteredTableBookings.map((b) => {
                    let minsLeft: number | null = null;
                    if (b.status === "completed") {
                      const completedMs = new Date(
                        b.completed_at || b.created_at,
                      ).getTime();
                      if (!Number.isNaN(completedMs)) {
                        minsLeft = Math.max(
                          1,
                          Math.ceil(
                            (ONE_HOUR_MS - (nowTick - completedMs)) / 60_000,
                          ),
                        );
                      }
                    }

                    return (
                      <tr
                        key={b.id}
                        className="hover:bg-secondary/30 transition-colors"
                      >
                        <td className="p-3 font-mono font-semibold text-primary">
                          <div>{b.reference_code}</div>
                          <div className="text-[11px] font-sans font-normal text-muted-foreground">
                            {new Date(b.created_at).toLocaleDateString()}
                          </div>
                        </td>
                        <td className="p-3">
                          <div className="font-medium text-foreground">
                            {b.patient_name}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {b.patient_phone || "—"}
                          </div>
                        </td>
                        <td className="p-3 text-foreground">
                          <div className="capitalize">{b.booking_type}</div>
                          {b.is_home_visit && (
                            <span className="mt-1 inline-flex rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-semibold text-primary">
                              Home Visit
                            </span>
                          )}
                        </td>
                        <td className="p-3 text-foreground">
                          {b.is_home_visit
                            ? b.nearest_center_name ||
                              b.center?.name ||
                              "Nearest center not specified"
                            : b.center?.name || "—"}
                          <div className="text-xs text-muted-foreground">
                            {b.doctor
                              ? `${b.doctor.name} (${b.doctor.specialty})`
                              : b.test?.name || ""}
                          </div>
                          {b.is_home_visit && b.home_address && (
                            <div className="mt-1 text-xs text-foreground">
                              Address: {b.home_address}
                            </div>
                          )}
                          {b.is_home_visit && b.location_url && (
                            <a
                              href={b.location_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="mt-1 inline-block text-xs font-semibold text-primary underline"
                            >
                              Open Home Location
                            </a>
                          )}
                          {b.notes && (
                            <div className="text-xs text-amber-700 mt-0.5">
                              Note: {b.notes}
                            </div>
                          )}
                        </td>
                        <td className="p-3 text-foreground">
                          {b.preferred_date}
                        </td>
                        <td className="p-3">
                          <select
                            value={b.status}
                            onChange={(e) =>
                              runAction(
                                () =>
                                  updateBookingStatus(
                                    b.id,
                                    e.target.value as BookingStatus,
                                  ),
                                e.target.value === "completed"
                                  ? "Marked Completed (will auto-remove from table in 1 hour)."
                                  : "Booking status updated.",
                              )
                            }
                            className="border border-input rounded-lg px-2 py-1 text-xs bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring/40"
                          >
                            <option value="pending">Pending</option>
                            <option value="confirmed">Confirmed</option>
                            <option value="completed">Completed</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                          {minsLeft !== null && (
                            <div className="mt-1 text-[11px] font-medium text-emerald-700">
                              Auto-deletes in {minsLeft}m
                            </div>
                          )}
                        </td>
                        <td className="p-3">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingBooking({
                                id: b.id,
                                reference_code: b.reference_code,
                                patient_name: b.patient_name,
                                patient_phone: b.patient_phone || "",
                                preferred_date: b.preferred_date,
                                notes: b.notes || "",
                                status: b.status,
                              });
                              scrollToTop();
                            }}
                            className="cursor-pointer text-xs font-semibold text-primary hover:underline"
                          >
                            Edit
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                  {filteredTableBookings.length === 0 && (
                    <tr>
                      <td
                        colSpan={7}
                        className="p-6 text-center text-muted-foreground"
                      >
                        No bookings match the selected filter.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* SITE & CONTACT SETTINGS TAB */}
        {tab === "settings" && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              runAction(
                () => saveSiteSettings(siteForm),
                "Site contact details & opening hours updated!",
              );
            }}
            className="bg-card p-6 rounded-2xl border border-border shadow-card space-y-6"
          >
            <div>
              <h2 className="text-lg font-semibold text-foreground">
                Common Contact Details, Opening Hours &amp; Social Links
              </h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                These details appear in the Header &quot;Call Me&quot; button,
                Footer Contact Desk, and default WhatsApp inquiry button.
                The global Hotline is configured here in Site Settings, not in individual center rows.
              </p>
            </div>

            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-primary border-b border-border pb-1">
                1. Common Contact &amp; Inquiry Desk
              </h3>
              <div className="grid md:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1">
                    emergency_hotline (Global Lab Hotline)
                  </label>
                  <input
                    required
                    placeholder="+94 71 448 8862"
                    value={siteForm.emergency_hotline}
                    onChange={(e) =>
                      setSiteForm({
                        ...siteForm,
                        emergency_hotline: e.target.value,
                      })
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1">
                    whatsapp_number (Global Floating WhatsApp)
                  </label>
                  <input
                    required
                    placeholder="94712999988"
                    value={siteForm.whatsapp_number}
                    onChange={(e) =>
                      setSiteForm({
                        ...siteForm,
                        whatsapp_number: e.target.value,
                      })
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1">
                    Official Email Address
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="laksethawariyapola@gmail.com"
                    value={siteForm.email}
                    onChange={(e) =>
                      setSiteForm({ ...siteForm, email: e.target.value })
                    }
                    className={INPUT_CLASS}
                  />
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-primary border-b border-border pb-1">
                2. Footer Opening Hours (Leave Row 2 blank for single
                Monday–Sunday schedule)
              </h3>
              <div className="grid md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1">
                    Row 1 Days (e.g., Monday – Sunday)
                  </label>
                  <input
                    placeholder="Monday – Sunday"
                    value={siteForm.hours_weekday_label}
                    onChange={(e) =>
                      setSiteForm({
                        ...siteForm,
                        hours_weekday_label: e.target.value,
                      })
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1">
                    Row 1 Time (e.g., 6:30 AM – 8:00 PM)
                  </label>
                  <input
                    placeholder="6:30 AM – 8:00 PM"
                    value={siteForm.hours_weekday_value}
                    onChange={(e) =>
                      setSiteForm({
                        ...siteForm,
                        hours_weekday_value: e.target.value,
                      })
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1">
                    Row 2 Days (Optional — e.g., Sunday &amp; Poya days)
                  </label>
                  <input
                    placeholder="Leave empty if Row 1 covers all days"
                    value={siteForm.hours_weekend_label}
                    onChange={(e) =>
                      setSiteForm({
                        ...siteForm,
                        hours_weekend_label: e.target.value,
                      })
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1">
                    Row 2 Time (Optional — e.g., 7:00 AM – 1:00 PM)
                  </label>
                  <input
                    placeholder="7:00 AM – 1:00 PM"
                    value={siteForm.hours_weekend_value}
                    onChange={(e) =>
                      setSiteForm({
                        ...siteForm,
                        hours_weekend_value: e.target.value,
                      })
                    }
                    className={INPUT_CLASS}
                  />
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-primary border-b border-border pb-1">
                3. Social Media Links
              </h3>
              <div className="grid md:grid-cols-2 gap-3">
                <input
                  placeholder="Facebook URL"
                  value={siteForm.facebook_url}
                  onChange={(e) =>
                    setSiteForm({ ...siteForm, facebook_url: e.target.value })
                  }
                  className={INPUT_CLASS}
                />
                <input
                  placeholder="Instagram URL"
                  value={siteForm.instagram_url}
                  onChange={(e) =>
                    setSiteForm({ ...siteForm, instagram_url: e.target.value })
                  }
                  className={INPUT_CLASS}
                />
                <input
                  placeholder="YouTube URL"
                  value={siteForm.youtube_url}
                  onChange={(e) =>
                    setSiteForm({ ...siteForm, youtube_url: e.target.value })
                  }
                  className={INPUT_CLASS}
                />
                <input
                  placeholder="TikTok URL"
                  value={siteForm.tiktok_url}
                  onChange={(e) =>
                    setSiteForm({ ...siteForm, tiktok_url: e.target.value })
                  }
                  className={INPUT_CLASS}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="cursor-pointer bg-brand-gradient hover:opacity-95 disabled:opacity-50 text-primary-foreground px-5 py-2.5 rounded-xl text-sm font-semibold shadow-xs transition-opacity"
            >
              {saving ? "Saving..." : "Save Site & Contact Details"}
            </button>
          </form>
        )}
      </main>
    </div>
  );
}
