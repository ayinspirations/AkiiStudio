// Kontaktformular → E-Mail über Resend (https://resend.com)
//
// Läuft als Netlify Function unter /api/kontakt. Einstellungen in Netlify
// (Site configuration → Environment variables), nie im Code:
//   RESEND_API_KEY    API-Schlüssel aus Resend (Pflicht)
//   MAIL_TO           Empfänger der Anfragen, z. B. kontakt@akiistudio.de
//   MAIL_FROM         Absender, z. B. "akii studio <anfrage@akiistudio.de>"
//                     (die Domain muss in Resend verifiziert sein)
//   TURNSTILE_SECRET  optional: Cloudflare-Turnstile-Schlüssel; wenn gesetzt,
//                     muss jede Anfrage den Turnstile-Test bestehen
//
// Schutz gegen Bots und Missbrauch, in dieser Reihenfolge:
//   1. nur POST von der eigenen Website (Origin-Prüfung)
//   2. Honigtopf-Feld: unsichtbar für Menschen, Bots füllen es aus
//   3. Zeitfalle: wer in unter 3 Sekunden absendet, ist kein Mensch
//   4. Drosselung: höchstens 5 Anfragen pro IP in 10 Minuten
//   5. Inhaltsprüfung: Pflichtfelder, Längen, gültige E-Mail, wenige Links
//   6. optional Cloudflare Turnstile
// Die Mail geht nur an uns, nie an die angegebene Adresse – das Formular kann
// also nicht benutzt werden, um fremden Leuten Mails zu schicken.

const SITE_HOSTS = ['akiistudio.de', 'www.akiistudio.de']
const WINDOW_MS = 10 * 60 * 1000
const MAX_PER_WINDOW = 5
const hits = new Map() // ip -> [timestamps]; je Instanz, reicht gegen Serienabsender

const LIMITS = { name: 100, email: 200, company: 150, budget: 60, message: 5000 }

export const config = { path: '/api/kontakt' }

export default async (req, context) => {
  const wantsHtml = !(req.headers.get('accept') || '').includes('application/json')
  const done = (ok, msg, status = ok ? 200 : 400) =>
    wantsHtml
      ? Response.redirect(new URL(ok ? '/danke.html' : '/#kontakt', req.url), 303)
      : Response.json({ ok, message: msg }, { status })

  if (req.method !== 'POST') return new Response('Method Not Allowed', { status: 405, headers: { Allow: 'POST' } })

  // 1. Origin: nur die eigene Website (und Netlify-Vorschauen der eigenen Site)
  const origin = req.headers.get('origin') || req.headers.get('referer') || ''
  let host = ''
  try { host = new URL(origin).hostname } catch {}
  const ownSite = new URL(req.url).hostname
  if (host && !SITE_HOSTS.includes(host) && host !== ownSite) return done(false, 'Nicht erlaubt.', 403)

  // Formulardaten lesen (fetch mit JSON oder klassisches Formular ohne JavaScript)
  let data = {}
  const type = req.headers.get('content-type') || ''
  try {
    if (type.includes('application/json')) data = await req.json()
    else data = Object.fromEntries((await req.formData()).entries())
  } catch { return done(false, 'Ungültige Anfrage.') }

  // 2. Honigtopf: still „erfolgreich" antworten, damit Bots nichts lernen
  if (String(data['bot-field'] || '').trim()) return done(true, 'Danke!')

  // 3. Zeitfalle (t = Zeitpunkt, zu dem das Formular angezeigt wurde)
  const t = Number(data.t)
  if (t && Date.now() - t < 3000) return done(true, 'Danke!')

  // 4. Drosselung je IP
  const ip = context.ip || req.headers.get('x-nf-client-connection-ip') || 'unknown'
  const now = Date.now()
  const recent = (hits.get(ip) || []).filter((x) => now - x < WINDOW_MS)
  if (recent.length >= MAX_PER_WINDOW) return done(false, 'Zu viele Anfragen – bitte später erneut versuchen.', 429)
  recent.push(now)
  hits.set(ip, recent)

  // 5. Inhalt prüfen
  const f = {}
  for (const k of Object.keys(LIMITS)) f[k] = String(data[k] || '').trim().slice(0, LIMITS[k])
  if (!f.name || !f.company || !f.budget || !f.message || !/^[^\s@<>]+@[^\s@<>]+\.[a-z]{2,}$/i.test(f.email)) {
    return done(false, 'Bitte alle Felder ausfüllen und eine gültige E-Mail-Adresse angeben.')
  }
  if ((f.message.match(/https?:\/\//gi) || []).length > 3) return done(false, 'Bitte höchstens drei Links.')
  if (/[\r\n]/.test(f.name + f.email)) return done(false, 'Ungültige Angaben.')

  // 6. Cloudflare Turnstile, falls eingerichtet
  if (process.env.TURNSTILE_SECRET) {
    const token = String(data['cf-turnstile-response'] || '')
    const v = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body: new URLSearchParams({ secret: process.env.TURNSTILE_SECRET, response: token, remoteip: ip }),
    }).then((r) => r.json()).catch(() => ({ success: false }))
    if (!v.success) return done(false, 'Die Sicherheitsprüfung ist fehlgeschlagen. Bitte erneut versuchen.', 403)
  }

  if (!process.env.RESEND_API_KEY || !process.env.MAIL_TO || !process.env.MAIL_FROM) {
    console.error('kontakt: RESEND_API_KEY, MAIL_TO oder MAIL_FROM fehlt')
    return done(false, 'Der Versand ist gerade nicht eingerichtet.', 500)
  }

  const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
  const rows = [['Name', f.name], ['E-Mail', f.email], ['Unternehmen', f.company], ['Budget', f.budget]]
  const html = `<div style="font:15px/1.5 -apple-system,Helvetica,Arial,sans-serif;color:#2C2119">
  <h2 style="font-size:18px;margin:0 0 16px">Neue Anfrage über akiistudio.de</h2>
  <table style="border-collapse:collapse">${rows.map(([k, v]) => `<tr><td style="padding:4px 16px 4px 0;color:#7C6F60">${k}</td><td style="padding:4px 0">${esc(v)}</td></tr>`).join('')}</table>
  <p style="margin:20px 0 6px;color:#7C6F60">Nachricht</p>
  <p style="margin:0;white-space:pre-wrap">${esc(f.message)}</p>
</div>`
  const text = rows.map(([k, v]) => `${k}: ${v}`).join('\n') + `\n\nNachricht:\n${f.message}`

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: process.env.MAIL_FROM,
      to: process.env.MAIL_TO.split(',').map((s) => s.trim()),
      reply_to: f.email, // „Antworten" geht direkt an die anfragende Person
      subject: `Anfrage: ${f.name} · ${f.company}`,
      html,
      text,
    }),
  })
  if (!res.ok) {
    console.error('kontakt: Resend', res.status, await res.text().catch(() => ''))
    return done(false, 'Das hat leider nicht geklappt. Bitte schreiben Sie direkt an kontakt@akiistudio.de.', 502)
  }
  return done(true, 'Danke! Ihre Anfrage ist angekommen – Sie hören in Kürze von uns.')
}
