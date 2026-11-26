import { useEffect, useMemo, useRef, useState } from 'react'
import { Html5Qrcode } from 'html5-qrcode'
import { QRCodeCanvas } from 'qrcode.react'
import PropTypes from 'prop-types'
import { CarFront, Search, Plus, ScanLine, LayoutDashboard, Users, QrCode, Settings, Bell, ChevronDown, MoreHorizontal, Phone, ArrowUpRight, X, Camera, Keyboard, Download, Copy, Check, ShieldCheck, Sparkles, Menu, ChevronRight } from 'lucide-react'
import './App.css'

const seed = [
  { id: 'VH-2048', name: 'Aarav Mehta', phone: '+91 98765 43210', car: 'MH 02 · AB 1234', model: 'Hyundai Creta · White', joined: 'Today' },
  { id: 'VH-2047', name: 'Diya Kapoor', phone: '+91 99887 76655', car: 'DL 8C · CD 5678', model: 'Honda City · Silver', joined: 'Yesterday' },
  { id: 'VH-2046', name: 'Kabir Sharma', phone: '+91 97654 32109', car: 'KA 03 · EF 9012', model: 'Tata Nexon · Blue', joined: 'Nov 23, 2026' },
  { id: 'VH-2045', name: 'Ananya Rao', phone: '+91 91234 56780', car: 'TN 09 · GH 3456', model: 'Maruti Brezza · Red', joined: 'Nov 21, 2026' },
  { id: 'VH-2044', name: 'Rohan Patel', phone: '+91 98989 12345', car: 'GJ 01 · JK 7890', model: 'Mahindra XUV700 · Black', joined: 'Nov 20, 2026' },
  { id: 'VH-2043', name: 'Isha Nair', phone: '+91 90123 45678', car: 'KL 07 · LM 2345', model: 'Kia Seltos · Grey', joined: 'Nov 18, 2026' },
]
const initialCustomers = () => { try { const saved = localStorage.getItem('parkly-customers'); return saved ? JSON.parse(saved) : seed } catch { return seed } }

function Scanner({ onResult, onError }) {
  const resultRef = useRef({ result: onResult, error: onError })
  resultRef.result = onResult; resultRef.error = onError
  useEffect(() => {
    const scanner = new Html5Qrcode('reader')
    const handleCameraError = resultRef.current.error
    scanner.start({ facingMode: 'environment' }, { fps: 10, qrbox: { width: 230, height: 230 } }, text => { scanner.stop().then(() => resultRef.result(text)).catch(() => resultRef.result(text)) }, () => {})
      .catch(() => resultRef.error('Camera access is unavailable. Try entering the code manually.'))
    return () => { if (scanner.isScanning) scanner.stop().catch(() => handleCameraError('Camera stopped.')) }
  }, [])
  return <div id="reader" className="reader" />
}
Scanner.propTypes = { onResult: PropTypes.func.isRequired, onError: PropTypes.func.isRequired }

function CustomerLogin() {
  const [form, setForm] = useState({ cas: '', phone: '', car: '', name: '' })
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState('')

  const submit = e => {
    e.preventDefault()
    const cas = form.cas.trim()
    const phone = form.phone.trim()
    const saved = (() => { try { return JSON.parse(localStorage.getItem('parkly-customers') || 'null') || seed } catch { return seed } })()
    const existing = saved.find(c => c.cas?.toLowerCase() === cas.toLowerCase() || c.phone?.replace(/\D/g, '') === phone.replace(/\D/g, ''))
    if (existing) {
      setError('These details are already registered. Please contact Parkly Auto Care for help signing in.')
      return
    }
    const nextId = String(Math.max(2040, ...saved.map(c => Number(c.id?.split('-')[1]) || 0)) + 1)
    const customer = { id: `VH-${nextId}`, cas, name: form.name.trim(), phone, car: form.car.trim(), model: 'Customer vehicle', joined: 'Today' }
    localStorage.setItem('parkly-customers', JSON.stringify([customer, ...saved]))
    setError('')
    setSubmitted(true)
  }

  return <main className="customer-login-page">
    <header className="customer-login-header"><a className="brand" href={import.meta.env.BASE_URL}><span className="brand-icon"><CarFront size={21}/></span><span>parkly<span className="brand-dot">.</span></span></a><span className="login-secure"><ShieldCheck size={15}/> Secure customer access</span></header>
    <section className="customer-login-card">
      <div className="login-eyebrow"><span className="eyebrow-line"/> CUSTOMER PORTAL</div>
      {!submitted ? <>
        <h1>Welcome to Parkly</h1>
        <p className="login-intro">Enter your details to register your vehicle and get started.</p>
        <form className="customer-login-form" onSubmit={submit}>
          <label>CAS number<input autoFocus required autoComplete="off" placeholder="Enter your CAS number" value={form.cas} onChange={e => setForm({ ...form, cas: e.target.value })}/></label>
          <label>Mobile number<input required type="tel" autoComplete="tel" inputMode="tel" placeholder="e.g. +91 98765 43210" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })}/></label>
          <label>Car / vehicle registration<input required autoComplete="off" placeholder="e.g. MH 02 AB 1234" value={form.car} onChange={e => setForm({ ...form, car: e.target.value })}/></label>
          <label>Your name<input required autoComplete="name" placeholder="Enter your full name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}/></label>
          {error && <p className="login-error" role="alert">{error}</p>}
          <button type="submit" className="primary-button login-submit">Continue <ChevronRight size={16}/></button>
        </form>
        <p className="login-privacy"><ShieldCheck size={14}/> Your details are stored on this device for this demo.</p>
      </> : <div className="login-success" role="status"><div className="login-success-icon"><Check size={24}/></div><h1>You're registered</h1><p>Your vehicle details have been saved. Parkly Auto Care can now help you using your CAS number and mobile.</p><a className="secondary-button" href={import.meta.env.BASE_URL}>Back to Parkly</a></div>}
    </section>
    <footer className="customer-login-footer">Parkly Auto Care <span>·</span> Customer vehicle access</footer>
  </main>
}

function App() {
  if (window.location.pathname.replace(/\/$/, '').endsWith('/customer') || window.location.pathname.endsWith('/customer.html')) return <CustomerLogin />
  const [customers, setCustomers] = useState(initialCustomers)
  const [query, setQuery] = useState('')
  const [modal, setModal] = useState('')
  const [selected, setSelected] = useState(null)
  const [scanText, setScanText] = useState('')
  const [scanError, setScanError] = useState('')
  const [notice, setNotice] = useState('')
  const [activeNav, setActiveNav] = useState('Customers')
  const [mobileMenu, setMobileMenu] = useState(false)
  const [form, setForm] = useState({ cas: '', name: '', phone: '', car: '', model: 'Customer vehicle' })
  useEffect(() => localStorage.setItem('parkly-customers', JSON.stringify(customers)), [customers])
  useEffect(() => { const id = new URLSearchParams(window.location.search).get('customer'); if (id) { const found = customers.find(c => c.id.toLowerCase() === id.toLowerCase()); if (found) { setSelected(found); setModal('details') } } }, [customers])
  const filtered = useMemo(() => customers.filter(c => `${c.name} ${c.phone} ${c.car} ${c.id}`.toLowerCase().includes(query.toLowerCase())), [customers, query])
  const flash = message => { setNotice(message); window.setTimeout(() => setNotice(''), 2400) }
  const resolveScan = raw => {
    const text = raw.trim(); let id = text
    try { const url = new URL(text, window.location.href); id = url.searchParams.get('customer') || url.pathname.split('/').filter(Boolean).pop() || text } catch { id = text }
    const found = customers.find(c => c.id.toLowerCase() === id.toLowerCase())
    if (found) { setSelected(found); setModal('details'); setScanError('') }
    else setScanError(`No customer found for “${id}”. Check the QR code or enter a customer ID.`)
  }
  const qrValue = customer => `${window.location.origin}${window.location.pathname}?customer=${encodeURIComponent(customer.id)}`
  const addCustomer = e => {
    e.preventDefault(); const n = String(Math.max(2040, ...customers.map(c => Number(c.id.split('-')[1]) || 0)) + 1)
    const customer = { id: `VH-${n}`, ...form, cas: form.cas.trim(), name: form.name.trim(), phone: form.phone.trim(), car: form.car.trim(), joined: 'Today' }; setCustomers([customer, ...customers]); setForm({ cas: '', name: '', phone: '', car: '', model: 'Customer vehicle' }); setModal(''); setSelected(customer); setTimeout(() => setModal('qr'), 80)
  }
  const copy = async text => { try { await navigator.clipboard.writeText(text); flash('Customer link copied') } catch { flash('Could not copy link') } }
  const downloadQr = customer => { const canvas = document.getElementById(`qr-${customer.id}`); if (!canvas) return; const a = document.createElement('a'); a.download = `${customer.id}-qr.png`; a.href = canvas.toDataURL('image/png'); a.click() }

  return <div className="app-shell">
    <aside className={`sidebar ${mobileMenu ? 'sidebar-open' : ''}`}>
      <div className="brand"><div className="brand-icon"><CarFront size={21}/></div><span>parkly<span className="brand-dot">.</span></span></div>
      <div className="workspace"><div className="workspace-avatar">P</div><div className="workspace-copy"><b>Parkly Auto Care</b><small>Workspace</small></div><ChevronDown size={15} className="muted"/></div>
      <div className="nav-label">WORKSPACE</div>
      <nav><button className={`nav-item ${activeNav === 'Overview' ? 'active' : ''}`} onClick={() => setActiveNav('Overview')}><LayoutDashboard size={17}/>Overview</button><button className={`nav-item ${activeNav === 'Customers' ? 'active' : ''}`} onClick={() => { setActiveNav('Customers'); setMobileMenu(false) }}><Users size={17}/>Customers<span className="nav-count">{customers.length}</span></button><button className={`nav-item ${activeNav === 'QR codes' ? 'active' : ''}`} onClick={() => setActiveNav('QR codes')}><QrCode size={17}/>QR codes</button></nav>
      <div className="side-bottom"><div className="help-card"><div className="help-spark"><Sparkles size={15}/></div><b>Need a hand?</b><p>We’re here to help you get set up.</p><button onClick={() => flash('Help center coming soon')}>Visit help center <ArrowUpRight size={13}/></button></div><button className="nav-item settings" onClick={() => flash('Settings coming soon')}><Settings size={17}/>Settings</button><div className="profile"><div className="profile-avatar">AM</div><div className="profile-copy"><b>Aditya Mehta</b><small>Administrator</small></div><MoreHorizontal size={18} className="muted"/></div></div>
    </aside>

    <main className="main-area">
      <header className="topbar"><button className="menu-toggle" onClick={() => setMobileMenu(!mobileMenu)}><Menu size={19}/></button><div className="crumb">Workspace <ChevronRight size={14}/> <b>Customers</b></div><div className="top-actions"><button className="icon-button" onClick={() => flash('You’re all caught up')} aria-label="Notifications"><Bell size={17}/><i/></button><div className="top-divider"/><div className="top-profile">AM <ChevronDown size={14}/></div></div></header>
      <div className="content">
        <div className="welcome-row"><div><div className="eyebrow"><span className="eyebrow-line"/>CUSTOMER MANAGEMENT</div><h1>Customers <span className="title-count">{customers.length}</span></h1><p className="subhead">Manage your customers and their vehicle QR codes.</p></div><button className="primary-button" onClick={() => { setForm({ cas: '', name: '', phone: '', car: '', model: 'Customer vehicle' }); setModal('add') }}><Plus size={17}/> Register customer</button></div>
        <section className="stats-grid"><div className="stat-card"><div className="stat-icon purple"><Users size={17}/></div><div className="stat-main"><span>Total customers</span><strong>{customers.length.toString().padStart(2, '0')}</strong><small><span className="green-text">↑ 12%</span> <em>from last month</em></small></div><div className="sparkline purple-line"><i/><i/><i/><i/><i/><i/><i/></div></div><div className="stat-card"><div className="stat-icon green"><QrCode size={17}/></div><div className="stat-main"><span>QR codes active</span><strong>{customers.length.toString().padStart(2, '0')}</strong><small><span className="green-text">100%</span> <em>coverage</em></small></div><div className="ring"><span>100%</span></div></div><div className="stat-card scan-stat"><div className="stat-icon orange"><ScanLine size={17}/></div><div className="stat-main"><span>Scans this month</span><strong>128</strong><small><span className="green-text">↑ 8.4%</span> <em>from last month</em></small></div><div className="sparkline orange-line"><i/><i/><i/><i/><i/><i/><i/></div></div></section>
        <section className="customer-panel"><div className="panel-top"><div><h2>All customers</h2><p>A list of everyone registered with Parkly.</p></div><button className="scan-button" onClick={() => { setScanText(''); setScanError(''); setModal('scan') }}><ScanLine size={16}/> Scan a QR</button></div><div className="table-toolbar"><div className="search-box"><Search size={16}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search by name, plate or phone..."/></div><div className="table-meta"><span><i/> All customers</span><span className="meta-sep"/><span>Sorted by <b>Recently added <ChevronDown size={13}/></b></span></div></div>
          <div className="table-wrap"><table><thead><tr><th>CUSTOMER</th><th>VEHICLE</th><th>PHONE NUMBER</th><th>ADDED</th><th>QR CODE</th><th></th></tr></thead><tbody>{filtered.map(c => <tr key={c.id}><td><div className="customer-cell"><div className={`customer-avatar tone-${Math.abs(c.name.charCodeAt(0)) % 5}`}>{c.name.split(' ').map(x => x[0]).slice(0, 2).join('')}</div><div><b>{c.name}</b><small>{c.id}</small></div></div></td><td><b className="plate">{c.car}</b><small className="vehicle-model">{c.model}</small></td><td><span className="phone-cell"><Phone size={13}/>{c.phone}</span></td><td className="date-cell">{c.joined}</td><td><button className="qr-pill" onClick={() => { setSelected(c); setModal('qr') }}><span><QrCode size={13}/></span> View QR</button></td><td><button className="row-menu" onClick={() => { setSelected(c); setModal('details') }} aria-label="View customer"><MoreHorizontal size={17}/></button></td></tr>)}</tbody></table>{filtered.length === 0 && <div className="empty-state"><Search size={21}/><b>No customers found</b><span>Try a different search or add a new customer.</span></div>}</div>
          <div className="table-footer"><span>Showing <b>{filtered.length ? 1 : 0}–{filtered.length}</b> of <b>{customers.length}</b> customers</span><div className="pagination"><button disabled>‹</button><button className="page-current">1</button><button disabled>›</button></div></div>
        </section>
        <footer className="security-note"><ShieldCheck size={14}/> Customer information is stored securely on this device <span>·</span> <a href={`${import.meta.env.BASE_URL}customer.html`}>Customer portal</a><span>·</span><a href="#privacy" onClick={e => { e.preventDefault(); flash('Privacy settings are stored locally') }}>Privacy</a></footer>
      </div>
    </main>
    {notice && <div className="toast"><Check size={16}/>{notice}</div>}
    {modal && <div className="overlay" onMouseDown={e => { if (e.target === e.currentTarget) setModal('') }}><div className={`dialog ${modal === 'scan' ? 'scan-dialog' : ''}`}><button className="close-button" onClick={() => setModal('')}><X size={18}/></button>
      {modal === 'add' && <><div className="modal-icon"><Users size={19}/></div><h2>Register a customer</h2><p className="modal-sub">Enter their details and we’ll create a customer profile and QR code.</p><form className="customer-form" onSubmit={addCustomer}><label>CAS number<input required autoFocus placeholder="Enter CAS number" value={form.cas} onChange={e => setForm({...form, cas: e.target.value})}/></label><label>Mobile number<input required type="tel" placeholder="e.g. +91 98765 43210" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})}/></label><label>Car / vehicle registration<input required placeholder="e.g. MH 02 AB 1234" value={form.car} onChange={e => setForm({...form, car: e.target.value})}/></label><label>Customer name<input required placeholder="Enter full name" value={form.name} onChange={e => setForm({...form, name: e.target.value})}/></label><div className="form-actions"><button type="button" className="secondary-button" onClick={() => setModal('')}>Cancel</button><button type="submit" className="primary-button"><Plus size={16}/> Register customer</button></div></form></>}
      {modal === 'qr' && selected && <><div className="modal-icon"><QrCode size={19}/></div><h2>Customer QR code</h2><p className="modal-sub">A unique code for <b>{selected.name}</b>. Scan it to view their vehicle details.</p><div className="qr-preview"><QRCodeCanvas id={`qr-${selected.id}`} value={qrValue(selected)} size={184} level="H" includeMargin/></div><div className="qr-customer"><div className="customer-avatar tone-1">{selected.name.split(' ').map(x => x[0]).slice(0,2).join('')}</div><div><b>{selected.name}</b><small>{selected.car} · {selected.id}</small></div></div><div className="qr-actions"><button className="secondary-button" onClick={() => copy(qrValue(selected))}><Copy size={15}/> Copy link</button><button className="primary-button" onClick={() => downloadQr(selected)}><Download size={15}/> Download QR</button></div></>}
      {modal === 'scan' && <><div className="modal-icon"><ScanLine size={19}/></div><h2>Scan a customer QR</h2><p className="modal-sub">Point your camera at a Parkly QR code to see vehicle details.</p><div className="scanner-wrap"><Scanner onResult={resolveScan} onError={setScanError}/></div>{scanError && <div className="scan-error">{scanError}</div>}<div className="or-line"><span>OR ENTER CODE MANUALLY</span></div><div className="manual-row"><div className="manual-input"><Keyboard size={16}/><input placeholder="e.g. VH-2048" value={scanText} onChange={e => setScanText(e.target.value)} onKeyDown={e => e.key === 'Enter' && resolveScan(scanText)}/></div><button className="primary-button" onClick={() => resolveScan(scanText)} disabled={!scanText.trim()}>Find</button></div><div className="scanner-hint"><Camera size={13}/> Camera access is requested by your browser when scanning starts.</div></>}
      {modal === 'details' && selected && <><div className="modal-icon"><CarFront size={19}/></div><div className="detail-id">{selected.id}</div><h2>{selected.name}</h2><p className="modal-sub">Customer vehicle information</p><div className="detail-card"><span>VEHICLE REGISTRATION</span><b>{selected.car}</b><small>{selected.model}</small><hr/><span>OWNER PHONE</span><b>{selected.phone}</b></div><div className="qr-actions"><button className="secondary-button" onClick={() => { setModal('qr') }}><QrCode size={15}/> View QR code</button><button className="primary-button" onClick={() => setModal('')}>Done</button></div></>}
    </div></div>}
  </div>
}

export default App
