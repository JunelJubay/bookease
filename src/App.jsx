import { useEffect, useMemo, useState } from 'react'

const SERVICES = [
  { id: 'consult', name: 'Consultation', duration: '30 min', price: 500, icon: '🩺', desc: 'General consultation and assessment.' },
  { id: 'dental', name: 'Dental Cleaning', duration: '45 min', price: 1200, icon: '🦷', desc: 'Routine cleaning and oral checkup.' },
  { id: 'therapy', name: 'Therapy Session', duration: '60 min', price: 900, icon: '🧠', desc: 'Guided wellness and therapy session.' },
  { id: 'checkup', name: 'Health Checkup', duration: '40 min', price: 1500, icon: '📋', desc: 'Basic health screening package.' },
]

const TIME_SLOTS = ['09:00 AM', '10:00 AM', '11:00 AM', '01:00 PM', '02:00 PM', '03:00 PM', '04:00 PM']

const STORAGE_KEY = 'bookease-bookings-v1'

const getLocalDateString = (date = new Date()) => {
  const yyyy = date.getFullYear()
  const mm = String(date.getMonth() + 1).padStart(2, '0')
  const dd = String(date.getDate()).padStart(2, '0')
  return `${yyyy}-${mm}-${dd}`
}

const timeToMinutes = (timeLabel) => {
  const [time, meridiem] = timeLabel.split(' ')
  let [hours, minutes] = time.split(':').map(Number)
  if (meridiem === 'PM' && hours !== 12) hours += 12
  if (meridiem === 'AM' && hours === 12) hours = 0
  return hours * 60 + minutes
}

const seedBookings = () => {
  const today = new Date()
  const tomorrow = new Date(today)
  tomorrow.setDate(today.getDate() + 1)
  const d1 = getLocalDateString(today)
  const d2 = getLocalDateString(tomorrow)
  return [
    { id: 1, name: 'Maria Santos', email: 'maria@example.com', serviceId: 'consult', date: d1, time: '09:00 AM', status: 'approved', notes: 'First visit' },
    { id: 2, name: 'John Cruz', email: 'john@example.com', serviceId: 'dental', date: d1, time: '01:00 PM', status: 'pending', notes: '' },
    { id: 3, name: 'Ana Reyes', email: 'ana@example.com', serviceId: 'therapy', date: d2, time: '11:00 AM', status: 'completed', notes: 'Follow-up session' },
  ]
}

function loadBookings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return seedBookings()
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : seedBookings()
  } catch {
    return seedBookings()
  }
}

function formatDate(dateStr) {
  if (!dateStr) return ''
  const d = new Date(dateStr + 'T00:00:00')
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

export default function App() {
  const [role, setRole] = useState('customer')
  const [bookings, setBookings] = useState(loadBookings)
  const [selectedService, setSelectedService] = useState(SERVICES[0].id)
  const [form, setForm] = useState({ name: '', email: '', date: '', time: '', notes: '' })
  const [message, setMessage] = useState(null)
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings))
  }, [bookings])

  const selectedServiceObj = SERVICES.find((s) => s.id === selectedService)

  const stats = useMemo(() => {
    const total = bookings.length
    const pending = bookings.filter((b) => b.status === 'pending').length
    const todayStr = getLocalDateString()
    const today = bookings.filter((b) => b.date === todayStr).length
    const completed = bookings.filter((b) => b.status === 'completed').length
    return { total, pending, today, completed }
  }, [bookings])

  const bookedSlots = useMemo(() => {
    if (!form.date) return new Set()
    return new Set(
      bookings
        .filter((b) => b.date === form.date && b.status !== 'cancelled')
        .map((b) => b.time)
    )
  }, [bookings, form.date])

  const filteredBookings = useMemo(() => {
    const sorted = [...bookings].sort((a, b) => {
      const dateCompare = a.date.localeCompare(b.date)
      if (dateCompare !== 0) return dateCompare
      return timeToMinutes(a.time) - timeToMinutes(b.time)
    })
    if (filter === 'all') return sorted
    return sorted.filter((b) => b.status === filter)
  }, [bookings, filter])

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
    if (name === 'date') setForm((prev) => ({ ...prev, date: value, time: '' }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    setMessage(null)
    if (!form.name.trim() || !form.email.trim() || !form.date || !form.time) {
      setMessage({ type: 'error', text: 'Please complete all required fields and select a time slot.' })
      return
    }
    const isTaken = bookings.some((b) => b.date === form.date && b.time === form.time && b.status !== 'cancelled')
    if (isTaken) {
      setMessage({ type: 'error', text: 'That time slot is already booked. Please choose another slot.' })
      return
    }
    const newBooking = {
      id: Date.now(),
      name: form.name.trim(),
      email: form.email.trim(),
      serviceId: selectedService,
      date: form.date,
      time: form.time,
      notes: form.notes.trim(),
      status: 'pending',
    }
    setBookings((prev) => [...prev, newBooking])
    setForm({ name: '', email: '', date: '', time: '', notes: '' })
    setMessage({ type: 'success', text: `Booking submitted for ${selectedServiceObj.name} on ${formatDate(newBooking.date)} at ${newBooking.time}.` })
  }

  const updateStatus = (id, status) => {
    setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, status } : b)))
  }

  const deleteBooking = (id) => {
    setBookings((prev) => prev.filter((b) => b.id !== id))
  }

  const serviceName = (id) => SERVICES.find((s) => s.id === id)?.name || 'Service'
  const todayMin = getLocalDateString()

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <div className="logo">B</div>
          <div>
            <h1>BookEase</h1>
            <p>Appointment Booking & Management</p>
          </div>
        </div>
        <div className="topbar-actions">
          <span className="pill">Personal Project</span>
          <div className="role-switch" aria-label="Role switch">
            <button className={role === 'customer' ? 'active' : ''} onClick={() => setRole('customer')}>Customer</button>
            <button className={role === 'admin' ? 'active' : ''} onClick={() => setRole('admin')}>Admin</button>
          </div>
        </div>
      </header>

      <section className="hero">
        <div className="hero-card">
          <span className="kicker">Personal project</span>
          <h2>Book appointments with <span>ease</span>.</h2>
          <p>
            BookEase is a personal project I built to make appointment scheduling simple. Customers can pick a service,
            choose an available time slot, and book in minutes, while the admin view makes it easy to manage and update
            booking statuses.
          </p>
          <div className="hero-stats">
            <div className="stat"><div className="value">{stats.total}</div><div className="label">Total Bookings</div></div>
            <div className="stat"><div className="value">{stats.pending}</div><div className="label">Pending</div></div>
            <div className="stat"><div className="value">{stats.today}</div><div className="label">Today</div></div>
          </div>
        </div>
        <div className="hero-side">
          <div className="mini-card">
            <h3>How it works</h3>
            <ul>
              <li><span className="dot" />Choose a service and preferred date.</li>
              <li><span className="dot" />Pick an available time slot and submit.</li>
              <li><span className="dot" />Track bookings and update statuses in admin view.</li>
            </ul>
          </div>
          <div className="mini-card">
            <h3>Key features</h3>
            <ul>
              <li><span className="dot" />Real booking flow with slot conflict prevention.</li>
              <li><span className="dot" />Admin status management (pending, approved, completed).</li>
              <li><span className="dot" />Saved bookings using localStorage for persistence.</li>
            </ul>
          </div>
        </div>
      </section>

      <div className="grid">
        <section className="panel">
          <div className="panel-header">
            <div>
              <h3>Services</h3>
              <p>Select a service to book. Prices are sample values.</p>
            </div>
            <span className="badge">{SERVICES.length} available</span>
          </div>
          <div className="services">
            {SERVICES.map((service) => (
              <button
                key={service.id}
                type="button"
                className={`service-card ${selectedService === service.id ? 'selected' : ''}`}
                onClick={() => setSelectedService(service.id)}
              >
                <div className="service-top">
                  <span className="service-icon">{service.icon}</span>
                  <span className="service-price">₱{service.price}</span>
                </div>
                <h4>{service.name}</h4>
                <div className="meta">{service.duration} • {service.desc}</div>
              </button>
            ))}
          </div>
        </section>

        <section className="panel">
          <div className="panel-header">
            <div>
              <h3>Book an appointment</h3>
              <p>Fill in your details and confirm a slot.</p>
            </div>
            <span className="badge">{selectedServiceObj?.name}</span>
          </div>
          <form className="form" onSubmit={handleSubmit}>
            <div className="row">
              <div className="field">
                <label htmlFor="name">Full name *</label>
                <input id="name" name="name" value={form.name} onChange={handleChange} placeholder="Your name" />
              </div>
              <div className="field">
                <label htmlFor="email">Email *</label>
                <input id="email" name="email" type="email" value={form.email} onChange={handleChange} placeholder="you@example.com" />
              </div>
            </div>
            <div className="row">
              <div className="field">
                <label htmlFor="date">Date *</label>
                <input id="date" name="date" type="date" min={todayMin} value={form.date} onChange={handleChange} />
              </div>
              <div className="field">
                <label htmlFor="service">Service</label>
                <select id="service" value={selectedService} onChange={(e) => setSelectedService(e.target.value)}>
                  {SERVICES.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
            </div>
            <div className="field">
              <label>Available time slots *</label>
              <div className="slots">
                {TIME_SLOTS.map((slot) => {
                  const taken = bookedSlots.has(slot)
                  return (
                    <button
                      key={slot}
                      type="button"
                      className={`slot ${form.time === slot ? 'selected' : ''}`}
                      onClick={() => setForm((p) => ({ ...p, time: slot }))}
                      disabled={taken || !form.date}
                      title={!form.date ? 'Select a date first' : taken ? 'Slot already booked' : 'Select slot'}
                    >
                      {slot}
                    </button>
                  )
                })}
              </div>
            </div>
            <div className="field">
              <label htmlFor="notes">Notes (optional)</label>
              <input id="notes" name="notes" value={form.notes} onChange={handleChange} placeholder="Any special request" />
            </div>
            {message && <div className={`message ${message.type}`}>{message.text}</div>}
            <button type="submit" className="btn-primary">Confirm Booking</button>
          </form>
        </section>
      </div>

      <section className="panel">
        <div className="panel-header">
          <div>
            <h3>{role === 'admin' ? 'Booking Management' : 'Recent Bookings'}</h3>
            <p>{role === 'admin' ? 'Review appointments and update their status.' : 'Track your submitted appointments and their status.'}</p>
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            <select className="field-select" value={filter} onChange={(e) => setFilter(e.target.value)} style={{ padding: '9px 12px', borderRadius: 10, border: '1px solid rgba(255,255,255,0.12)', background: 'rgba(255,255,255,0.04)', color: '#eef2ff' }}>
              <option value="all">All statuses</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
            <span className="badge">{filteredBookings.length} shown</span>
          </div>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Customer</th>
                <th>Service</th>
                <th>Date</th>
                <th>Time</th>
                <th>Status</th>
                {role === 'admin' && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {filteredBookings.length === 0 ? (
                <tr><td colSpan={role === 'admin' ? 6 : 5} className="empty">No bookings found.</td></tr>
              ) : (
                filteredBookings.map((b) => (
                  <tr key={b.id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{b.name}</div>
                      <div className="muted" style={{ fontSize: '0.8rem', marginTop: 3 }}>{b.email}</div>
                    </td>
                    <td>{serviceName(b.serviceId)}</td>
                    <td className="muted">{formatDate(b.date)}</td>
                    <td className="muted">{b.time}</td>
                    <td><span className={`status ${b.status}`}>{b.status}</span></td>
                    {role === 'admin' && (
                      <td>
                        <div className="actions">
                          {b.status !== 'approved' && b.status !== 'completed' && (
                            <button className="action-btn approve" onClick={() => updateStatus(b.id, 'approved')}>Approve</button>
                          )}
                          {b.status !== 'completed' && b.status !== 'cancelled' && (
                            <button className="action-btn complete" onClick={() => updateStatus(b.id, 'completed')}>Complete</button>
                          )}
                          {b.status !== 'cancelled' && (
                            <button className="action-btn cancel" onClick={() => updateStatus(b.id, 'cancelled')}>Cancel</button>
                          )}
                          <button className="action-btn" onClick={() => deleteBooking(b.id)}>Delete</button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <p className="footer-note">BookEase — a personal project by Junel Jubay. Bookings are saved locally in your browser.</p>
    </div>
  )
}
