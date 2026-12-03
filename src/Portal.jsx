import { useEffect, useState } from 'react';
import { Link, Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { api } from './api';
import { useAuth } from './useAuth';

const Card = ({ children }) => <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">{children}</section>;
const formatError = (error) => error.response?.data?.message || 'Could not connect to the portfolio API. Check that the server is running.';

function AuthPage({ mode }) {
  const { user, signIn, signUp, loading } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  if (loading) return <p role="status" className="p-8 text-center">Loading account…</p>;
  if (user) return <Navigate to="/workspace" replace />;
  const submit = async (event) => {
    event.preventDefault(); setBusy(true); setError('');
    try { await (mode === 'register' ? signUp(form) : signIn(form)); navigate('/workspace'); }
    catch (requestError) { setError(formatError(requestError)); }
    finally { setBusy(false); }
  };
  return <main className="mx-auto grid min-h-screen max-w-5xl items-center gap-8 p-5 md:grid-cols-2 md:p-10">
    <div><p className="font-semibold text-emerald-700">PORTFOLIO TRACKER 2</p><h1 className="mt-3 text-4xl font-bold tracking-tight text-slate-900">Your investments, in one clear view.</h1><p className="mt-4 leading-7 text-slate-600">Track positions, see performance, and manage your portfolio securely.</p><Link className="mt-6 inline-block text-sm font-semibold text-emerald-700 underline" to="/">Open the original portfolio app →</Link></div>
    <Card><h2 className="text-2xl font-semibold">{mode === 'register' ? 'Create your account' : 'Welcome back'}</h2><p className="mt-2 text-sm text-slate-500">MongoDB-backed portfolio workspace</p>
      <form onSubmit={submit} className="mt-6 space-y-4">
        {mode === 'register' && <label className="block text-sm font-medium">Name<input autoComplete="name" required maxLength="80" className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></label>}
        <label className="block text-sm font-medium">Email<input type="email" autoComplete="email" required className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} /></label>
        <label className="block text-sm font-medium">Password<input type="password" autoComplete={mode === 'register' ? 'new-password' : 'current-password'} required minLength={mode === 'register' ? 8 : undefined} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} /></label>
        {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        <button disabled={busy} className="w-full rounded-lg bg-emerald-700 px-4 py-3 font-semibold text-white hover:bg-emerald-800 disabled:opacity-60">{busy ? 'Please wait…' : mode === 'register' ? 'Create account' : 'Sign in'}</button>
      </form>
      <p className="mt-4 text-sm text-slate-600">{mode === 'register' ? 'Already registered?' : 'New here?'} <Link className="font-semibold text-emerald-700 underline" to={mode === 'register' ? '/login' : '/register'}>{mode === 'register' ? 'Sign in' : 'Create an account'}</Link></p>
    </Card>
  </main>;
}

function Workspace() {
  const { user, loading, signOut } = useAuth();
  const [assets, setAssets] = useState([]);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [exchange, setExchange] = useState(null);
  const [form, setForm] = useState({ name: '', symbol: '', type: 'stock', quantity: '', purchasePrice: '', currentPrice: '' });
  const [search, setSearch] = useState('');
  const loadAssets = async () => { setBusy(true); setError(''); try { const { data } = await api.assets({ search, sort: 'name', order: 'asc' }); setAssets(data.assets); } catch (requestError) { setError(formatError(requestError)); } finally { setBusy(false); } };
  useEffect(() => { if (!loading && user) { setBusy(true); setError(''); api.assets({ search, sort: 'name', order: 'asc' }).then(({ data }) => setAssets(data.assets)).catch((requestError) => setError(formatError(requestError))).finally(() => setBusy(false)); } }, [loading, user, search]);
  useEffect(() => { fetch('https://open.er-api.com/v6/latest/USD').then((response) => { if (!response.ok) throw new Error('Exchange service unavailable'); return response.json(); }).then((data) => setExchange(data.rates?.INR)).catch(() => setExchange(null)); }, []);
  if (loading) return <p role="status" className="p-8 text-center">Loading account…</p>;
  if (!user) return <Navigate to="/login" replace />;
  const submitAsset = async (event) => { event.preventDefault(); setError(''); setNotice(''); try { await api.createAsset({ ...form, quantity: Number(form.quantity), purchasePrice: Number(form.purchasePrice), currentPrice: Number(form.currentPrice) }); setForm({ name: '', symbol: '', type: 'stock', quantity: '', purchasePrice: '', currentPrice: '' }); setNotice('Asset added to your portfolio.'); await loadAssets(); } catch (requestError) { setError(formatError(requestError)); } };
  const deleteAsset = async (id) => { try { await api.deleteAsset(id); setNotice('Asset removed.'); await loadAssets(); } catch (requestError) { setError(formatError(requestError)); } };
  const totalValue = assets.reduce((sum, asset) => sum + asset.quantity * asset.currentPrice, 0);
  const totalCost = assets.reduce((sum, asset) => sum + asset.quantity * asset.purchasePrice, 0);
  const money = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
  return <main className="mx-auto min-h-screen max-w-7xl space-y-6 p-4 sm:p-8">
    <header className="flex flex-wrap items-center justify-between gap-4"><div><p className="text-sm font-semibold text-emerald-700">PORTFOLIO TRACKER 2</p><h1 className="mt-1 text-3xl font-bold">Investment workspace</h1><p className="mt-1 text-sm text-slate-600">Signed in as {user.name}</p></div><button onClick={signOut} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold">Sign out</button></header>
    {error && <p role="alert" className="rounded-lg bg-red-50 p-4 text-red-700">{error}</p>}{notice && <p role="status" className="rounded-lg bg-emerald-50 p-4 text-emerald-800">{notice}</p>}
    <section aria-label="Portfolio summary" className="grid gap-4 sm:grid-cols-3"><Card><p className="text-sm text-slate-500">Current value</p><p className="mt-2 text-2xl font-bold">{money.format(totalValue)}</p></Card><Card><p className="text-sm text-slate-500">Invested</p><p className="mt-2 text-2xl font-bold">{money.format(totalCost)}</p></Card><Card><p className="text-sm text-slate-500">Gain / loss</p><p className={`mt-2 text-2xl font-bold ${totalValue >= totalCost ? 'text-emerald-700' : 'text-red-700'}`}>{money.format(totalValue - totalCost)}</p></Card></section>
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)]"><Card><div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-xl font-semibold">Holdings</h2><p className="mt-1 text-sm text-slate-500">Your data is stored in MongoDB.</p></div><label className="sr-only" htmlFor="asset-search">Search holdings</label><input id="asset-search" placeholder="Search holdings" value={search} onChange={(event) => setSearch(event.target.value)} className="rounded-lg border border-slate-300 px-3 py-2" /></div>
      {busy ? <p role="status" className="py-8 text-center text-slate-500">Loading holdings…</p> : assets.length ? <div className="mt-5 overflow-x-auto"><table className="w-full min-w-[620px] text-left text-sm"><thead className="border-b text-xs uppercase text-slate-500"><tr><th className="py-3">Asset</th><th>Type</th><th>Units</th><th>Current value</th><th>Gain / loss</th><th><span className="sr-only">Actions</span></th></tr></thead><tbody>{assets.map((asset) => { const value = asset.quantity * asset.currentPrice; const pnl = value - asset.quantity * asset.purchasePrice; return <tr key={asset._id} className="border-b border-slate-100"><td className="py-3 font-medium">{asset.name}<span className="block text-xs text-slate-500">{asset.symbol}</span></td><td className="capitalize">{asset.type}</td><td>{asset.quantity}</td><td>{money.format(value)}</td><td className={pnl >= 0 ? 'text-emerald-700' : 'text-red-700'}>{money.format(pnl)}</td><td><button onClick={() => deleteAsset(asset._id)} aria-label={`Delete ${asset.name}`} className="rounded-md px-2 py-1 text-red-700 hover:bg-red-50">Delete</button></td></tr>; })}</tbody></table></div> : <p className="py-8 text-center text-slate-500">No holdings yet. Add your first asset on the right.</p>}</Card>
      <div className="space-y-6"><Card><h2 className="text-xl font-semibold">Add an asset</h2><form onSubmit={submitAsset} className="mt-4 space-y-3"><label className="block text-sm">Asset name<input required maxLength="100" className="mt-1 w-full rounded-lg border px-3 py-2" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></label><label className="block text-sm">Symbol (optional)<input maxLength="12" className="mt-1 w-full rounded-lg border px-3 py-2" value={form.symbol} onChange={(event) => setForm({ ...form, symbol: event.target.value })} /></label><label className="block text-sm">Type<select className="mt-1 w-full rounded-lg border px-3 py-2" value={form.type} onChange={(event) => setForm({ ...form, type: event.target.value })}><option value="stock">Stock</option><option value="fund">Mutual fund</option><option value="gold">Gold</option><option value="cash">Cash</option><option value="other">Other</option></select></label><div className="grid grid-cols-2 gap-3">{[['quantity', 'Units'], ['purchasePrice', 'Buy price (INR)'], ['currentPrice', 'Current price (INR)']].map(([key, label]) => <label key={key} className="block text-sm">{label}<input required type="number" min="0" step="any" className="mt-1 w-full rounded-lg border px-3 py-2" value={form[key]} onChange={(event) => setForm({ ...form, [key]: event.target.value })} /></label>)}</div><button className="w-full rounded-lg bg-emerald-700 px-4 py-3 font-semibold text-white">Save asset</button></form></Card><Card><h2 className="font-semibold">Market reference</h2><p className="mt-2 text-sm text-slate-600">Live USD / INR reference rate from ExchangeRate-API:</p><p className="mt-2 text-2xl font-bold">{exchange ? `₹${exchange.toFixed(2)}` : 'Unavailable'}</p><p className="mt-2 text-xs text-slate-500">Informational only; entered prices are not updated automatically.</p></Card></div>
    </div><footer className="text-xs text-slate-500">Prices are user-entered and provided for tracking only.</footer>
  </main>;
}

export default function Portal() { return <Routes><Route path="/login" element={<AuthPage mode="login" />} /><Route path="/register" element={<AuthPage mode="register" />} /><Route path="/workspace" element={<Workspace />} /><Route path="*" element={<Navigate to="/login" replace />} /></Routes>; }
