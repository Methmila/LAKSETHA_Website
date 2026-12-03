import { useEffect, useState } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import {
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
  updateBookingStatus,
  uploadNewsImage,
} from '../lib/backendApi';
import {
  supabase,
  type Booking,
  type BookingStatus,
  type Center,
  type CenterType,
  type DiagnosticTest,
  type Doctor,
  type NewsPost,
} from '../lib/supabase';

export const Route = createFileRoute('/admin')({
  component: AdminDashboardPage,
});

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

function AdminDashboardPage() {
  const [authenticated, setAuthenticated] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');

  const [tab, setTab] = useState<'bookings' | 'doctors' | 'centers' | 'tests' | 'news'>('doctors');
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [centers, setCenters] = useState<Center[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [tests, setTests] = useState<DiagnosticTest[]>([]);
  const [newsPosts, setNewsPosts] = useState<NewsPost[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploadingImg, setUploadingImg] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [newCenter, setNewCenter] = useState({
    name: '',
    type: 'both' as CenterType,
    city: '',
    address: '',
    phone: '',
    whatsapp: '',
    open_hours: '7:00 AM – 8:00 PM',
    maps_url: '',
  });
  const [newDoctor, setNewDoctor] = useState({
    name: '',
    specialty: '',
    qualifications: '',
  });
  const [newSchedule, setNewSchedule] = useState({
    doctor_id: '',
    center_id: '',
    day_of_week: 'Monday',
    start_time: '04:00 PM',
    end_time: '06:30 PM',
  });
  const [newTest, setNewTest] = useState({
    name: '',
    category: 'Routine Blood Tests',
    preparation: '',
    price_lkr: '',
  });
  const [newPost, setNewPost] = useState({
    title: '',
    category: 'Company News',
    summary: '',
    content: '',
    image_url: '',
  });

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data }) => {
      if (data.session) {
        const { data: staff } = await supabase
          .from('staff_users')
          .select('user_id')
          .eq('user_id', data.session.user.id)
          .maybeSingle();
        setAuthenticated(Boolean(staff));
      }
      setCheckingAuth(false);
    });
  }, []);

  async function loadAllData() {
    setLoading(true);
    try {
      const [b, c, d, t, n] = await Promise.all([
        fetchAllBookings(),
        fetchCenters(),
        fetchDoctorsWithSchedules(),
        fetchDiagnosticTests(),
        fetchNewsPosts(),
      ]);
      setBookings(b);
      setCenters(c);
      setDoctors(d);
      setTests(t);
      setNewsPosts(n);
    } catch (err: any) {
      setFeedback({ type: 'error', text: err.message || 'Failed to load data from Supabase.' });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (authenticated) loadAllData();
  }, [authenticated]);

  async function runAction(action: () => Promise<void>, successMessage: string) {
    setSaving(true);
    setFeedback(null);
    try {
      await action();
      setFeedback({ type: 'success', text: successMessage });
      await loadAllData();
    } catch (err: any) {
      setFeedback({ type: 'error', text: err.message || 'Action failed. Check console.' });
    } finally {
      setSaving(false);
    }
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setAuthError('');
    try {
      await signInStaff(email, password);
      setAuthenticated(true);
    } catch (err: any) {
      setAuthError(err.message || 'Login failed');
    }
  }

  if (checkingAuth) {
    return <div className="p-10 text-center text-slate-600">Checking session...</div>;
  }

  if (!authenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
        <form
          onSubmit={handleLogin}
          className="w-full max-w-md bg-white p-8 rounded-2xl shadow-sm border border-slate-200 space-y-4"
        >
          <h1 className="text-2xl font-bold text-slate-900">Laksetha Staff Portal</h1>
          <p className="text-sm text-slate-500">Sign in to manage doctors, schedules, and bookings.</p>
          {authError && (
            <div className="p-3 text-sm bg-red-50 text-red-700 rounded-lg">{authError}</div>
          )}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-3 py-2"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-3 py-2"
            />
          </div>
          <button
            type="submit"
            className="w-full bg-teal-600 hover:bg-teal-700 text-white font-semibold py-2.5 rounded-lg"
          >
            Sign In
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Laksetha Admin Dashboard</h1>
          <p className="text-xs text-slate-500">Manage Channeling Schedules, Centers & Inquiries</p>
        </div>
        <div className="flex items-center gap-3">
          <a href="/" className="text-sm text-teal-700 hover:underline">
            View Public Site
          </a>
          <button
            type="button"
            onClick={async () => {
              await signOutStaff();
              setAuthenticated(false);
            }}
            className="px-3 py-1.5 text-sm bg-slate-100 hover:bg-slate-200 rounded-lg"
          >
            Sign Out
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto p-6 space-y-6">
        <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
          {(['doctors', 'centers', 'tests', 'bookings', 'news'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => {
                setTab(t);
                setFeedback(null);
              }}
              className={`px-4 py-2 rounded-lg text-sm font-medium capitalize ${
                tab === t
                  ? 'bg-teal-600 text-white'
                  : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              {t === 'news' ? 'News & Photos' : t}
            </button>
          ))}
        </div>

        {feedback && (
          <div
            className={`p-3 rounded-lg text-sm font-medium ${
              feedback.type === 'success'
                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                : 'bg-red-50 text-red-700 border border-red-200'
            }`}
          >
            {feedback.text}
          </div>
        )}

        {loading && <p className="text-sm text-slate-500">Syncing with database...</p>}

        {/* DOCTORS & SCHEDULES TAB */}
        {tab === 'doctors' && (
          <div className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  runAction(async () => {
                    await saveDoctor({
                      name: newDoctor.name.trim(),
                      specialty: newDoctor.specialty.trim(),
                      qualifications: newDoctor.qualifications.trim() || null,
                    });
                    setNewDoctor({ name: '', specialty: '', qualifications: '' });
                  }, 'Doctor added successfully!');
                }}
                className="bg-white p-5 rounded-xl border border-slate-200 space-y-3"
              >
                <h2 className="font-semibold text-slate-900">1. Add Visiting Doctor</h2>
                <input
                  required
                  placeholder="Doctor Name (e.g., Dr. Nimal Perera)"
                  value={newDoctor.name}
                  onChange={(e) => setNewDoctor({ ...newDoctor, name: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2 text-sm"
                />
                <input
                  required
                  placeholder="Specialty (e.g., Cardiologist)"
                  value={newDoctor.specialty}
                  onChange={(e) => setNewDoctor({ ...newDoctor, specialty: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2 text-sm"
                />
                <input
                  placeholder="Qualifications (e.g., MBBS, MD)"
                  value={newDoctor.qualifications}
                  onChange={(e) => setNewDoctor({ ...newDoctor, qualifications: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  disabled={saving}
                  className="bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white px-4 py-2 rounded-lg text-sm font-medium"
                >
                  {saving ? 'Saving...' : 'Save Doctor'}
                </button>
              </form>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newSchedule.doctor_id || !newSchedule.center_id) {
                    setFeedback({ type: 'error', text: 'Please select both a Doctor and a Center first.' });
                    return;
                  }
                  runAction(async () => {
                    await saveSchedule(newSchedule);
                  }, 'Channeling time slot added!');
                }}
                className="bg-white p-5 rounded-xl border border-slate-200 space-y-3"
              >
                <h2 className="font-semibold text-slate-900">2. Assign Channeling Timetable</h2>
                <select
                  required
                  value={newSchedule.doctor_id}
                  onChange={(e) => setNewSchedule({ ...newSchedule, doctor_id: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2 text-sm"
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
                  value={newSchedule.center_id}
                  onChange={(e) => setNewSchedule({ ...newSchedule, center_id: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2 text-sm"
                >
                  <option value="">Select Channeling Center (Add a center first if empty)</option>
                  {centers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <div className="grid grid-cols-3 gap-2">
                  <select
                    value={newSchedule.day_of_week}
                    onChange={(e) => setNewSchedule({ ...newSchedule, day_of_week: e.target.value })}
                    className="border rounded-lg px-2 py-2 text-sm"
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
                    value={newSchedule.start_time}
                    onChange={(e) => setNewSchedule({ ...newSchedule, start_time: e.target.value })}
                    className="border rounded-lg px-2 py-2 text-sm"
                  />
                  <input
                    required
                    placeholder="End (6:30 PM)"
                    value={newSchedule.end_time}
                    onChange={(e) => setNewSchedule({ ...newSchedule, end_time: e.target.value })}
                    className="border rounded-lg px-2 py-2 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  disabled={saving}
                  className="bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white px-4 py-2 rounded-lg text-sm font-medium"
                >
                  {saving ? 'Adding...' : 'Add Time Slot'}
                </button>
              </form>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 divide-y">
              {doctors.map((doc) => (
                <div key={doc.id} className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <div className="font-semibold text-slate-900">
                      {doc.name}{' '}
                      <span className="text-xs font-normal text-slate-500">{doc.qualifications}</span>
                    </div>
                    <div className="text-sm text-teal-700">{doc.specialty}</div>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {doc.doctor_schedules?.map((s) => (
                        <span
                          key={s.id}
                          className="inline-flex items-center gap-2 text-xs bg-slate-100 px-2.5 py-1 rounded-full"
                        >
                          {s.center?.name}: {s.day_of_week} ({s.start_time} – {s.end_time})
                          <button
                            type="button"
                            onClick={() => runAction(() => deleteSchedule(s.id), 'Time slot removed.')}
                            className="text-red-600 font-bold"
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => runAction(() => deleteDoctor(doc.id), 'Doctor deleted.')}
                    className="text-xs text-red-600 hover:underline self-start"
                  >
                    Delete Doctor
                  </button>
                </div>
              ))}
              {doctors.length === 0 && (
                <div className="p-6 text-center text-sm text-slate-400">No doctors added yet.</div>
              )}
            </div>
          </div>
        )}

        {/* CENTERS TAB */}
        {tab === 'centers' && (
          <div className="space-y-6">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                runAction(async () => {
                  await saveCenter({
                    ...newCenter,
                    maps_url: newCenter.maps_url.trim() || null,
                  });
                  setNewCenter({
                    name: '',
                    type: 'both',
                    city: '',
                    address: '',
                    phone: '',
                    whatsapp: '',
                    open_hours: '7:00 AM – 8:00 PM',
                    maps_url: '',
                  });
                }, 'Center added successfully!');
              }}
              className="bg-white p-5 rounded-xl border border-slate-200 grid md:grid-cols-3 gap-3"
            >
              <input
                required
                placeholder="Center Name"
                value={newCenter.name}
                onChange={(e) => setNewCenter({ ...newCenter, name: e.target.value })}
                className="border rounded-lg px-3 py-2 text-sm"
              />
              <select
                value={newCenter.type}
                onChange={(e) => setNewCenter({ ...newCenter, type: e.target.value as CenterType })}
                className="border rounded-lg px-3 py-2 text-sm"
              >
                <option value="both">Channeling & Lab</option>
                <option value="channeling">Channeling Center</option>
                <option value="collection">Blood Collection Point</option>
              </select>
              <input
                required
                placeholder="City"
                value={newCenter.city}
                onChange={(e) => setNewCenter({ ...newCenter, city: e.target.value })}
                className="border rounded-lg px-3 py-2 text-sm"
              />
              <input
                required
                placeholder="Full Address"
                value={newCenter.address}
                onChange={(e) => setNewCenter({ ...newCenter, address: e.target.value })}
                className="border rounded-lg px-3 py-2 text-sm"
              />
              <input
                required
                placeholder="Hotline (037222XXXX)"
                value={newCenter.phone}
                onChange={(e) => setNewCenter({ ...newCenter, phone: e.target.value })}
                className="border rounded-lg px-3 py-2 text-sm"
              />
              <input
                required
                placeholder="WhatsApp (9477XXXXXXX)"
                value={newCenter.whatsapp}
                onChange={(e) => setNewCenter({ ...newCenter, whatsapp: e.target.value })}
                className="border rounded-lg px-3 py-2 text-sm"
              />
              <input
                required
                placeholder="Open Hours"
                value={newCenter.open_hours}
                onChange={(e) => setNewCenter({ ...newCenter, open_hours: e.target.value })}
                className="border rounded-lg px-3 py-2 text-sm"
              />
              <input
                placeholder="Google Maps URL (Optional)"
                value={newCenter.maps_url}
                onChange={(e) => setNewCenter({ ...newCenter, maps_url: e.target.value })}
                className="border rounded-lg px-3 py-2 text-sm"
              />
              <button
                type="submit"
                disabled={saving}
                className="bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white px-4 py-2 rounded-lg text-sm font-medium"
              >
                {saving ? 'Adding...' : 'Add Center'}
              </button>
            </form>

            <div className="bg-white rounded-xl border border-slate-200 divide-y">
              {centers.map((c) => (
                <div key={c.id} className="p-4 flex items-center justify-between">
                  <div>
                    <div className="font-semibold">
                      {c.name} <span className="text-xs text-teal-700 uppercase">({c.type})</span>
                    </div>
                    <div className="text-xs text-slate-500">
                      {c.address} • {c.phone} • WhatsApp: {c.whatsapp}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => runAction(() => deleteCenter(c.id), 'Center deleted.')}
                    className="text-xs text-red-600 hover:underline"
                  >
                    Delete
                  </button>
                </div>
              ))}
              {centers.length === 0 && (
                <div className="p-6 text-center text-sm text-slate-400">No centers added yet.</div>
              )}
            </div>
          </div>
        )}

        {/* TESTS TAB */}
        {tab === 'tests' && (
          <div className="space-y-6">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                runAction(async () => {
                  await saveDiagnosticTest({
                    name: newTest.name.trim(),
                    category: newTest.category.trim(),
                    preparation: newTest.preparation.trim() || null,
                    price_lkr: newTest.price_lkr ? Number(newTest.price_lkr) : null,
                  });
                  setNewTest({ name: '', category: 'Routine Blood Tests', preparation: '', price_lkr: '' });
                }, 'Diagnostic test added!');
              }}
              className="bg-white p-5 rounded-xl border border-slate-200 grid md:grid-cols-4 gap-3"
            >
              <input
                required
                placeholder="Test Name (e.g., Full Blood Count)"
                value={newTest.name}
                onChange={(e) => setNewTest({ ...newTest, name: e.target.value })}
                className="border rounded-lg px-3 py-2 text-sm"
              />
              <input
                required
                placeholder="Category"
                value={newTest.category}
                onChange={(e) => setNewTest({ ...newTest, category: e.target.value })}
                className="border rounded-lg px-3 py-2 text-sm"
              />
              <input
                placeholder="Preparation (e.g., 10h Fasting)"
                value={newTest.preparation}
                onChange={(e) => setNewTest({ ...newTest, preparation: e.target.value })}
                className="border rounded-lg px-3 py-2 text-sm"
              />
              <button
                type="submit"
                disabled={saving}
                className="bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white px-4 py-2 rounded-lg text-sm font-medium"
              >
                {saving ? 'Adding...' : 'Add Test'}
              </button>
            </form>

            <div className="bg-white rounded-xl border border-slate-200 divide-y">
              {tests.map((t) => (
                <div key={t.id} className="p-4 flex items-center justify-between">
                  <div>
                    <div className="font-semibold">{t.name}</div>
                    <div className="text-xs text-slate-500">
                      {t.category} {t.preparation ? `• ${t.preparation}` : ''}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => runAction(() => deleteDiagnosticTest(t.id), 'Test deleted.')}
                    className="text-xs text-red-600 hover:underline"
                  >
                    Delete
                  </button>
                </div>
              ))}
              {tests.length === 0 && (
                <div className="p-6 text-center text-sm text-slate-400">No tests added yet.</div>
              )}
            </div>
          </div>
        )}

        {/* BOOKINGS TAB */}
        {tab === 'bookings' && (
          <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-600 border-b">
                <tr>
                  <th className="p-3">Ref ID</th>
                  <th className="p-3">Patient</th>
                  <th className="p-3">Type</th>
                  <th className="p-3">Details</th>
                  <th className="p-3">Date</th>
                  <th className="p-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {bookings.map((b) => (
                  <tr key={b.id}>
                    <td className="p-3 font-mono font-semibold text-teal-700">{b.reference_code}</td>
                    <td className="p-3">
                      <div className="font-medium">{b.patient_name}</div>
                      <div className="text-xs text-slate-500">{b.patient_phone || '—'}</div>
                    </td>
                    <td className="p-3 capitalize">{b.booking_type}</td>
                    <td className="p-3">
                      {b.is_home_visit ? 'Home Visit' : b.center?.name || '—'}
                      <div className="text-xs text-slate-500">
                        {b.doctor ? `${b.doctor.name} (${b.doctor.specialty})` : b.test?.name || ''}
                      </div>
                    </td>
                    <td className="p-3">{b.preferred_date}</td>
                    <td className="p-3">
                      <select
                        value={b.status}
                        onChange={(e) =>
                          runAction(
                            () => updateBookingStatus(b.id, e.target.value as BookingStatus),
                            'Booking status updated.'
                          )
                        }
                        className="border rounded px-2 py-1 text-xs"
                      >
                        <option value="pending">Pending</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </td>
                  </tr>
                ))}
                {bookings.length === 0 && (
                  <tr>
                    <td colSpan={6} className="p-6 text-center text-slate-400">
                      No patient bookings yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* NEWS & PHOTOS TAB */}
        {tab === 'news' && (
          <div className="space-y-6">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                runAction(async () => {
                  await saveNewsPost({
                    title: newPost.title.trim(),
                    category: newPost.category,
                    summary: newPost.summary.trim(),
                    content: newPost.content.trim() || null,
                    image_url: newPost.image_url.trim() || null,
                    is_featured_photo: true,
                    is_published: true,
                  });
                  setNewPost({ title: '', category: 'Company News', summary: '', content: '', image_url: '' });
                }, 'News post & photo published!');
              }}
              className="bg-white p-5 rounded-xl border border-slate-200 space-y-3"
            >
              <h2 className="font-semibold text-slate-900">Publish News Post or Company Photo</h2>
              <div className="grid md:grid-cols-2 gap-3">
                <input
                  required
                  placeholder="Post Headline (e.g., Free Diabetes Camp in Kurunegala)"
                  value={newPost.title}
                  onChange={(e) => setNewPost({ ...newPost, title: e.target.value })}
                  className="border rounded-lg px-3 py-2 text-sm"
                />
                <select
                  value={newPost.category}
                  onChange={(e) => setNewPost({ ...newPost, category: e.target.value })}
                  className="border rounded-lg px-3 py-2 text-sm"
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
                value={newPost.summary}
                onChange={(e) => setNewPost({ ...newPost, summary: e.target.value })}
                className="w-full border rounded-lg px-3 py-2 text-sm"
              />

              <textarea
                rows={3}
                placeholder="Full article details (optional)"
                value={newPost.content}
                onChange={(e) => setNewPost({ ...newPost, content: e.target.value })}
                className="w-full border rounded-lg px-3 py-2 text-sm"
              />

              <div className="grid md:grid-cols-2 gap-3 items-center">
                <input
                  placeholder="Image URL (or upload a photo on the right)"
                  value={newPost.image_url}
                  onChange={(e) => setNewPost({ ...newPost, image_url: e.target.value })}
                  className="border rounded-lg px-3 py-2 text-sm"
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
                      setNewPost((prev) => ({ ...prev, image_url: url }));
                      setFeedback({ type: 'success', text: 'Photo uploaded!' });
                    } catch (err: any) {
                      setFeedback({ type: 'error', text: err.message || 'Image upload failed' });
                    } finally {
                      setUploadingImg(false);
                    }
                  }}
                  className="text-xs text-slate-600"
                />
              </div>

              <button
                type="submit"
                disabled={saving || uploadingImg}
                className="bg-teal-600 text-white px-4 py-2 rounded-lg text-sm font-medium"
              >
                {uploadingImg ? 'Uploading Photo...' : saving ? 'Publishing...' : 'Publish Post'}
              </button>
            </form>

            <div className="bg-white rounded-xl border border-slate-200 divide-y">
              {newsPosts.map((p) => (
                <div key={p.id} className="p-4 flex items-center justify-between gap-4">
                  <div>
                    <div className="font-semibold text-slate-900">
                      {p.title}{' '}
                      <span className="text-xs font-normal text-teal-700">({p.category})</span>
                    </div>
                    <div className="text-xs text-slate-500">{p.summary}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => runAction(() => deleteNewsPost(p.id), 'Post deleted.')}
                    className="text-xs text-red-600 hover:underline shrink-0"
                  >
                    Delete
                  </button>
                </div>
              ))}
              {newsPosts.length === 0 && (
                <div className="p-6 text-center text-sm text-slate-400">No news posts published yet.</div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}