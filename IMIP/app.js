/* =========================================================
   IMIP — Portal Maintenance Tenant
   Data disimpan di localStorage (demo tanpa backend).
   ========================================================= */
(() => {
  "use strict";

  const STORE_KEY = "imip-mnt-tickets-v3";
  const LEGACY_KEYS = ["imip-mnt-tickets-v2", "imip-mnt-tickets-v1"];
  const MASTER_KEY = "imip-mnt-master-v1";
  const SETTINGS_KEY = "imip-mnt-settings-v1";
  const SESSION_KEY = "imip-admin-session";

  const ADMIN_ACCOUNTS = [
    { id: "enviro", pw: "Sulawesi1" },
    { id: "admin", pw: "imip2026" },
  ];

  const DEFAULT_TENANTS = [
    "PT Sulawesi Mining Investment (SMI)",
    "PT Indonesia Guang Ching Nickel and Stainless Steel Industry (GCNS)",
    "PT Indonesia Tsingshan Stainless Steel (ITSS)",
    "PT Indonesia Ruipu Nickel and Chrome Alloy (IRNC)",
    "PT Hengjaya Mineralindo (HML)",
    "PT Huayue Nickel Cobalt (HYNC)",
    "PT QMB New Energy Materials",
    "PT Dexin Steel Indonesia (DSI)",
    "PT Lestari Bukit Merapi (LBM)",
    "PT Bahodopi Nickel Smelting Indonesia (BNSI)",
  ];

  const DEFAULT_UNITS = [
    "PLTU & Power Plant Area",
    "Smelter Rotary Kiln–Electric Furnace (RKEF)",
    "High Pressure Acid Leach (HPAL) Pipeline",
    "Jetty & Coal Terminal Pelabuhan Khusus",
    "Jaringan Transmisi & Gardu Induk 150kV",
    "Instalasi Pengolahan Air & Limbah (WWTP)",
    "Dust Collector & Electrostatic Precipitator (ESP)",
    "Conveyor Belt & Ore Hauling Corridor",
  ];

  const DEFAULT_SETTINGS = {
    slaVerifHours: 24,
    slaSoundingDays: 2,
    publishHumasDate: true,
    allowTenantConfirm: true,
    serviceHours: "Senin–Sabtu, 08.00–17.00 WITA",
  };

  const STAGES = [
    { n: 1, name: "Tiket Baru", short: "Tiket Baru", panel: "Verifikasi Pengajuan", desc: "Tenant mengajukan permohonan maintenance secara online", tone: "var(--s1)" },
    { n: 2, name: "Proses Administrasi", short: "Administrasi", panel: "Administrasi Surat", desc: "Pemeriksaan dan administrasi surat oleh Tim IMIP", tone: "var(--s2)" },
    { n: 3, name: "Surat Diterima Humas", short: "Diterima Humas", panel: "Koordinasi Humas", desc: "Surat diteruskan dan penerimaan dicatat oleh Humas", tone: "var(--s3)" },
    { n: 4, name: "Proses Sounding", short: "Sounding", panel: "Sounding Warga", desc: "Koordinasi dan sosialisasi surat ke warga sekitar", tone: "var(--s4)" },
    { n: 5, name: "Diizinkan Maintenance", short: "Diizinkan", panel: "Penerbitan & Kirim Surat Izin", desc: "Ticketing diterima & surat izin dikirim ke tenant", tone: "var(--s5)" },
    { n: 6, name: "Sedang Maintenance", short: "Berjalan", panel: "Pemantauan Lapangan", desc: "Pekerjaan dilaksanakan tenant, dipantau Tim IMIP", tone: "var(--s6)" },
    { n: 7, name: "Selesai", short: "Selesai", panel: "Penutupan Tiket", desc: "Pekerjaan selesai dan tiket ditutup oleh IMIP", tone: "var(--s7)" },
  ];

  const STAGE_NOTES = {
    1: "Permohonan maintenance diajukan tenant melalui portal.",
    2: "Surat permohonan diperiksa dan diadministrasikan oleh Tim IMIP.",
    3: "Surat diteruskan ke Humas dan penerimaannya telah dicatat.",
    4: "Koordinasi dan sosialisasi (sounding) surat ke warga sekitar sedang berjalan.",
    5: "Ticketing diterima. Permohonan masuk tahap Diizinkan Maintenance.",
    6: "Pelaksanaan pekerjaan maintenance dimulai di lapangan.",
    7: "Pekerjaan selesai diverifikasi dan tiket ditutup oleh Tim IMIP.",
  };

  /* ---------------- Seed data ---------------- */
  const h = (stage, at, note) => ({ stage, at, note: note || STAGE_NOTES[stage] });
  const SEED = [
    {
      id: "IMIP-MNT-2026-0001", noSurat: "084/ITSS-MNT/XI/2026", tglSurat: "2026-11-18",
      tenant: DEFAULT_TENANTS[2], perihal: "Overhaul Electrostatic Precipitator (ESP) Line 3 & Pembersihan Ducting",
      unit: "Dust Collector & Electrostatic Precipitator (ESP)", mulai: "2026-11-26", selesai: "2026-11-29",
      files: [{ name: "Surat_Permohonan_084.pdf", size: 245760 }, { name: "JSA_ESP_Line3.pdf", size: 412000 }],
      soundingFiles: [{ name: "Bukti_Surat_Sounding_Fatufia.pdf", size: 192400, uploadedAt: "2026-11-23 14:15" }],
      permitFiles: [], permitSent: false,
      stage: 5, decision: "diterima", tglImip: "2026-11-19", tglHumas: "2026-11-20", tglWarga: "2026-11-23",
      izin: "IZIN-MNT/IMIP-OPS/2026/XI/0041", catatanIzin: "Wajib mematuhi batas waktu blow-off pukul 10.00–14.00 WITA.",
      catatanPublik: "Sounding Desa Fatufia selesai kondusif. Siap kirim surat izin ke tenant.",
      catatanInternal: "Koordinasi Humas dgn Kadus Fatufia selesai 23 Nov; pengawas K3 shift pagi ditugaskan.",
      progress: 0, laporan: "",
      history: [
        h(1, "2026-11-18 09:12"),
        h(2, "2026-11-19 10:30"),
        h(3, "2026-11-20 13:05"),
        h(4, "2026-11-23 08:40", "Sounding dilakukan di Desa Fatufia dan Labota; bukti surat ke warga terlampir."),
        h(5, "2026-11-24 15:20", "Ticketing diterima oleh Tim IMIP."),
      ],
    },
    {
      id: "IMIP-MNT-2026-0002", noSurat: "211/GCNS-ENG/XI/2026", tglSurat: "2026-11-21",
      tenant: DEFAULT_TENANTS[1], perihal: "Penggantian Refractory Rotary Kiln No. 4",
      unit: "Smelter Rotary Kiln–Electric Furnace (RKEF)", mulai: "2026-11-28", selesai: "2026-12-01",
      files: [{ name: "Surat_211_GCNS.pdf", size: 185000 }],
      soundingFiles: [], permitFiles: [], permitSent: false,
      stage: 4, decision: "menunggu", tglImip: "2026-11-22", tglHumas: "2026-11-24", tglWarga: "",
      izin: "", catatanIzin: "",
      catatanPublik: "Tim IMIP memantau proses sosialisasi jadwal shutdown kiln ke warga sekitar.",
      catatanInternal: "Menunggu file bukti surat sounding Labota dari Humas.",
      progress: 0, laporan: "",
      history: [h(1, "2026-11-21 08:05"), h(2, "2026-11-22 09:50"), h(3, "2026-11-24 11:15"), h(4, "2026-11-25 14:00")],
    },
    {
      id: "IMIP-MNT-2026-0003", noSurat: "019/HYNC-MTC/XII/2026", tglSurat: "2026-12-03",
      tenant: DEFAULT_TENANTS[5], perihal: "Inspeksi & Penggantian Valve Autoclave HPAL Train B",
      unit: "High Pressure Acid Leach (HPAL) Pipeline", mulai: "2026-12-10", selesai: "2026-12-12",
      files: [{ name: "Surat_019_HYNC.pdf", size: 164000 }, { name: "PFD_Train_B.pdf", size: 320000 }],
      soundingFiles: [], permitFiles: [], permitSent: false,
      stage: 1, decision: "menunggu", tglImip: "", tglHumas: "", tglWarga: "",
      izin: "", catatanIzin: "",
      catatanPublik: "Pengajuan baru diterima di sistem, menunggu verifikasi awal Tim IMIP.",
      catatanInternal: "",
      progress: 0, laporan: "",
      history: [h(1, "2026-12-03 16:42")],
    },
    {
      id: "IMIP-MNT-2026-0004", noSurat: "077/IRNC-MNT/XII/2026", tglSurat: "2026-12-02",
      tenant: DEFAULT_TENANTS[3], perihal: "Perbaikan Conveyor Belt Raw Material Handling BC-07",
      unit: "Conveyor Belt & Ore Hauling Corridor", mulai: "2026-12-08", selesai: "2026-12-10",
      files: [{ name: "Surat_077_IRNC.pdf", size: 142000 }],
      soundingFiles: [], permitFiles: [], permitSent: false,
      stage: 2, decision: "menunggu", tglImip: "2026-12-03", tglHumas: "", tglWarga: "",
      izin: "", catatanIzin: "",
      catatanPublik: "Kelengkapan surat sedang diperiksa sebelum diteruskan ke Humas.",
      catatanInternal: "JSA pekerjaan pengelasan sudah terlampir, menunggu tanda tangan koordinator area.",
      progress: 0, laporan: "",
      history: [h(1, "2026-12-02 10:20"), h(2, "2026-12-03 08:55")],
    },
    {
      id: "IMIP-MNT-2026-0005", noSurat: "130/DSI-ME/XI/2026", tglSurat: "2026-11-30",
      tenant: DEFAULT_TENANTS[7], perihal: "Pemeliharaan Cerobong Sinter Plant Unit 2",
      unit: "Dust Collector & Electrostatic Precipitator (ESP)", mulai: "2026-12-09", selesai: "2026-12-11",
      files: [{ name: "Surat_130_DSI.pdf", size: 210000 }, { name: "Gambar_Stack.png", size: 145000 }],
      soundingFiles: [], permitFiles: [], permitSent: false,
      stage: 3, decision: "menunggu", tglImip: "2026-12-01", tglHumas: "2026-12-02", tglWarga: "",
      izin: "", catatanIzin: "",
      catatanPublik: "Surat telah diterima Humas, dijadwalkan untuk sounding warga.",
      catatanInternal: "Jadwal sounding disatukan dengan info kegiatan desa.",
      progress: 0, laporan: "",
      history: [h(1, "2026-11-30 13:30"), h(2, "2026-12-01 09:10"), h(3, "2026-12-02 10:45")],
    },
    {
      id: "IMIP-MNT-2026-0006", noSurat: "045/QMB-OPS/XI/2026", tglSurat: "2026-11-26",
      tenant: DEFAULT_TENANTS[6], perihal: "Shutdown Terjadwal Instalasi Pengolahan Limbah (WWTP)",
      unit: "Instalasi Pengolahan Air & Limbah (WWTP)", mulai: "2026-12-02", selesai: "2026-12-03",
      files: [{ name: "Surat_045_QMB.pdf", size: 178000 }],
      soundingFiles: [], permitFiles: [], permitSent: false,
      stage: 4, decision: "menunggu", tglImip: "2026-11-27", tglHumas: "2026-11-28", tglWarga: "",
      izin: "", catatanIzin: "",
      catatanPublik: "Koordinasi dan sosialisasi pengendalian bau/limbah ke warga sekitar berlangsung.",
      catatanInternal: "Perlu monitoring pH outlet selama bypass sementara di kolam B.",
      progress: 0, laporan: "",
      history: [h(1, "2026-11-26 11:00"), h(2, "2026-11-27 10:15"), h(3, "2026-11-28 14:30"), h(4, "2026-11-29 09:00")],
    },
    {
      id: "IMIP-MNT-2026-0007", noSurat: "302/SMI-MNT/XI/2026", tglSurat: "2026-11-24",
      tenant: DEFAULT_TENANTS[0], perihal: "Perbaikan Cerobong CDKF 2 & Uji Emisi",
      unit: "PLTU & Power Plant Area", mulai: "2026-12-03", selesai: "2026-12-06",
      files: [{ name: "Surat_302_SMI.pdf", size: 205000 }],
      soundingFiles: [{ name: "Berita_Acara_Sounding_SMI.pdf", size: 165000, uploadedAt: "2026-11-28 15:00" }],
      permitFiles: [{ name: "Surat_Izin_Maintenance_0037_SMI.pdf", size: 224000, uploadedAt: "2026-11-30 16:00" }],
      permitSent: true,
      stage: 6, decision: "diterima", tglImip: "2026-11-25", tglHumas: "2026-11-26", tglWarga: "2026-11-28",
      izin: "IZIN-MNT/IMIP-OPS/2026/XI/0037", catatanIzin: "Pekerjaan di ketinggian wajib didampingi pengawas K3 IMIP.",
      catatanPublik: "Surat izin telah dikirim; pekerjaan berjalan di lapangan dengan pengawasan K3.",
      catatanInternal: "Inspeksi scaffolding harian lolos; progres pembongkaran casing 65%.",
      progress: 65, laporan: "",
      history: [
        h(1, "2026-11-24 08:30"), h(2, "2026-11-25 09:00"), h(3, "2026-11-26 10:20"),
        h(4, "2026-11-28 08:15"), h(5, "2026-11-30 16:00"), h(6, "2026-12-03 07:30"),
      ],
    },
    {
      id: "IMIP-MNT-2026-0008", noSurat: "098/BNSI-ENG/XI/2026", tglSurat: "2026-11-08",
      tenant: DEFAULT_TENANTS[9], perihal: "Penggantian Trafo Gardu Induk 150kV Line 2",
      unit: "Jaringan Transmisi & Gardu Induk 150kV", mulai: "2026-11-22", selesai: "2026-11-25",
      files: [{ name: "Surat_098_BNSI.pdf", size: 194000 }],
      soundingFiles: [{ name: "Bukti_Sounding_BNSI.pdf", size: 140000, uploadedAt: "2026-11-13 10:00" }],
      permitFiles: [{ name: "Surat_Izin_Maintenance_0029_BNSI.pdf", size: 215000, uploadedAt: "2026-11-16 15:45" }],
      permitSent: true,
      stage: 7, decision: "diterima", tglImip: "2026-11-09", tglHumas: "2026-11-10", tglWarga: "2026-11-13",
      izin: "IZIN-MNT/IMIP-OPS/2026/XI/0029", catatanIzin: "",
      catatanPublik: "Pekerjaan selesai dan lolos uji beban. Tiket ditutup.",
      catatanInternal: "Berita acara serah terima ditandatangani kedua pihak.",
      progress: 100, laporan: "Trafo baru terpasang dan lolos uji beban. Area kerja telah dibersihkan.",
      history: [
        h(1, "2026-11-08 09:00"), h(2, "2026-11-09 10:00"), h(3, "2026-11-10 11:30"),
        h(4, "2026-11-13 08:00"), h(5, "2026-11-16 15:45"), h(6, "2026-11-22 07:00"),
        h(7, "2026-11-25 16:00", "Tenant mengonfirmasi penyelesaian: trafo baru terpasang dan lolos uji beban."),
      ],
    },
    {
      id: "IMIP-MNT-2026-0009", noSurat: "156/HML-MNT/XII/2026", tglSurat: "2026-12-01",
      tenant: DEFAULT_TENANTS[4], perihal: "Pemeliharaan Jetty Conveyor & Dermaga Batubara",
      unit: "Jetty & Coal Terminal Pelabuhan Khusus", mulai: "2026-12-14", selesai: "2026-12-16",
      files: [], soundingFiles: [], permitFiles: [], permitSent: false,
      stage: 2, decision: "menunggu", tglImip: "2026-12-02", tglHumas: "", tglWarga: "",
      izin: "", catatanIzin: "",
      catatanPublik: "Dalam pemeriksaan administrasi dan pencocokan jadwal sandar kapal.",
      catatanInternal: "Koordinasikan dengan tim port operation sebelum teruskan ke Humas.",
      progress: 0, laporan: "",
      history: [h(1, "2026-12-01 14:10"), h(2, "2026-12-02 09:25")],
    },
  ];

  /* ---------------- Store helpers ---------------- */
  const normFileList = (arr) => (Array.isArray(arr) ? arr.map((f) => (typeof f === "string" ? { name: f, size: 0 } : f)) : []);
  const normalizeTicket = (t) => {
    const decision = t.decision || (t.stage >= 5 ? "diterima" : "menunggu");
    const lastHist = t.history && t.history.length ? t.history[t.history.length - 1] : null;
    const permitFiles = normFileList(t.permitFiles);
    return {
      ...t,
      decision,
      catatanPublik: t.catatanPublik ?? (lastHist ? lastHist.note : ""),
      catatanInternal: t.catatanInternal ?? "",
      izin: t.izin ?? "",
      catatanIzin: t.catatanIzin ?? "",
      files: normFileList(t.files),
      soundingFiles: normFileList(t.soundingFiles),
      permitFiles,
      permitSent: Boolean(t.permitSent || permitFiles.length > 0),
      history: Array.isArray(t.history) ? t.history : [],
    };
  };

  const loadTickets = () => {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) return JSON.parse(raw).map(normalizeTicket);
    } catch (_) { /* abaikan */ }
    return structuredClone(SEED).map(normalizeTicket);
  };

  const loadMaster = () => {
    try {
      const raw = localStorage.getItem(MASTER_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          tenants: Array.isArray(parsed.tenants) && parsed.tenants.length ? parsed.tenants : [...DEFAULT_TENANTS],
          units: Array.isArray(parsed.units) && parsed.units.length ? parsed.units : [...DEFAULT_UNITS],
        };
      }
    } catch (_) { /* abaikan */ }
    return { tenants: [...DEFAULT_TENANTS], units: [...DEFAULT_UNITS] };
  };

  const loadSettings = () => {
    try {
      const raw = localStorage.getItem(SETTINGS_KEY);
      if (raw) return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
    } catch (_) { /* abaikan */ }
    return { ...DEFAULT_SETTINGS };
  };

  let tickets = loadTickets();
  let master = loadMaster();
  let settings = loadSettings();

  const saveTickets = () => {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(tickets));
    } catch (_) {
      // jika dataUrl melebihi kuota localStorage, simpan metadata tanpa dataUrl
      const slim = tickets.map((t) => ({
        ...t,
        files: t.files.map(({ name, size, type, uploadedAt }) => ({ name, size, type, uploadedAt })),
        soundingFiles: t.soundingFiles.map(({ name, size, type, uploadedAt }) => ({ name, size, type, uploadedAt })),
        permitFiles: t.permitFiles.map(({ name, size, type, uploadedAt }) => ({ name, size, type, uploadedAt })),
      }));
      localStorage.setItem(STORE_KEY, JSON.stringify(slim));
    }
  };
  const saveMaster = () => localStorage.setItem(MASTER_KEY, JSON.stringify(master));
  const saveSettings = () => localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  const findTicket = (id) => tickets.find((t) => t.id === String(id || "").trim().toUpperCase());

  /* ---------------- Utilities ---------------- */
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
  const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];

  const fmtDate = (d) => {
    if (!d) return "—";
    const [y, m, day] = d.slice(0, 10).split("-");
    return `${+day} ${MONTHS[+m - 1]} ${y}`;
  };
  const fmtStamp = (s) => (s ? `${fmtDate(s)} · ${s.slice(11, 16)} WITA` : "—");
  const fmtSize = (b) => (!b ? "" : b > 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);

  const nowWita = () => {
    const p = Object.fromEntries(
      new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Makassar", year: "numeric", month: "2-digit", day: "2-digit",
        hour: "2-digit", minute: "2-digit", hour12: false,
      }).formatToParts(new Date()).map((x) => [x.type, x.value])
    );
    return `${p.year}-${p.month}-${p.day} ${p.hour === "24" ? "00" : p.hour}:${p.minute}`;
  };
  const today = () => nowWita().slice(0, 10);
  const daysBetween = (a, b) => Math.round((new Date(b) - new Date(a)) / 86400000);
  const parseWitaMs = (s) => {
    if (!s) return NaN;
    const iso = s.length <= 10 ? `${s}T08:00:00+08:00` : `${s.replace(" ", "T")}:00+08:00`;
    return Date.parse(iso);
  };

  // Jadwal Maintenance helpers
  const endDateOf = (t) => (t.selesai || t.mulai || "").slice(0, 10);
  const isOverdueSchedule = (t) => {
    const end = endDateOf(t);
    return !!(end && end < today() && t.stage < 7 && t.decision !== "ditolak");
  };
  const overdueDays = (t) => Math.max(1, daysBetween(endDateOf(t), today()));
  const getDurationDays = (t) => (t.selesai && t.mulai && t.selesai >= t.mulai ? daysBetween(t.mulai, t.selesai) + 1 : 1);
  const fmtSched = (t) => (t.selesai && t.selesai !== t.mulai ? `${t.mulai} s/d ${t.selesai}` : (t.mulai || "—"));
  const fmtSchedPretty = (t) => (t.selesai && t.selesai !== t.mulai ? `${fmtDate(t.mulai)} – ${fmtDate(t.selesai)}` : fmtDate(t.mulai));

  const stageOf = (n) => STAGES[Math.max(0, Math.min(6, n - 1))];
  const statusTag = (n) => `<span class="status-tag" style="--tone:${stageOf(n).tone}">${esc(stageOf(n).name)}</span>`;
  const decBadge = (d) => {
    if (d === "diterima") return `<span class="dec-pill dec-pill--ok">✓ Diterima</span>`;
    if (d === "ditolak") return `<span class="dec-pill dec-pill--bad">✕ Ditolak</span>`;
    return `<span class="dec-pill dec-pill--wait">◷ Menunggu Keputusan</span>`;
  };
  const nextTicketId = () => {
    const year = today().slice(0, 4);
    const maxNo = tickets.reduce((m, t) => Math.max(m, +t.id.split("-").pop() || 0), 0);
    return `IMIP-MNT-${year}-${String(maxNo + 1).padStart(4, "0")}`;
  };
  const genPermitNo = () => {
    const d = today();
    const seq = String(40 + tickets.filter((x) => x.izin).length + 1).padStart(4, "0");
    return `IZIN-MNT/IMIP-OPS/${d.slice(0, 4)}/${ROMAN[+d.slice(5, 7) - 1]}/${seq}`;
  };

  // Hitung status SLA + tenggat jadwal suatu tiket
  const getSlaStatus = (t) => {
    if (t.decision === "ditolak" || t.stage >= 7) return null;
    if (isOverdueSchedule(t)) {
      return { level: "bad", label: `Lewat jadwal ${overdueDays(t)} hari` };
    }
    const nowMs = Date.now();
    if (t.stage === 1) {
      const startMs = parseWitaMs((t.history[0] && t.history[0].at) || t.tglSurat);
      const hrs = (nowMs - startMs) / 3600000;
      if (hrs > settings.slaVerifHours) {
        return { level: "bad", label: `Lewat SLA verifikasi >${settings.slaVerifHours}j` };
      }
    }
    if (t.mulai) {
      const until = daysBetween(today(), t.mulai);
      if (until >= 0 && until <= 3) {
        return { level: "warn", label: until === 0 ? "Jadwal mulai hari ini" : `Mulai ${until} hari lagi` };
      }
    }
    return null;
  };

  const icon = {
    check: '<svg class="ico" viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
    bell: '<svg class="ico" viewBox="0 0 24 24"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>',
    alert: '<svg class="ico" viewBox="0 0 24 24"><path d="M12 3 2 20h20z"/><path d="M12 10v4"/><path d="M12 17h.01"/></svg>',
    cal: '<svg class="ico" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>',
    play: '<svg class="ico" viewBox="0 0 24 24"><path d="M7 4v16l13-8z"/></svg>',
    flag: '<svg class="ico" viewBox="0 0 24 24"><path d="M4 22V4"/><path d="M4 4h13l-2 4 2 4H4"/></svg>',
    next: '<svg class="ico" viewBox="0 0 24 24"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg>',
    lock: '<svg class="ico" viewBox="0 0 24 24"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>',
    eye: '<svg class="ico" viewBox="0 0 24 24"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>',
    plus: '<svg class="ico" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
    dl: '<svg class="ico" viewBox="0 0 24 24"><path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14"/></svg>',
    print: '<svg class="ico" viewBox="0 0 24 24"><path d="M6 9V2h12v7"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>',
    trash: '<svg class="ico" viewBox="0 0 24 24"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/></svg>',
    file: '<svg class="ico" viewBox="0 0 24 24"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/></svg>',
  };

  let toastTimer;
  const toast = (msg) => {
    const el = $("#toast");
    el.textContent = msg;
    el.classList.add("is-show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("is-show"), 2600);
  };

  // Baca file upload dengan aman (simpan dataUrl untuk file <= 350 KB)
  const readFileEntry = (file) => new Promise((resolve) => {
    const base = { name: file.name, size: file.size, type: file.type, uploadedAt: nowWita() };
    if (file.size <= 350 * 1024) {
      const r = new FileReader();
      r.onload = () => resolve({ ...base, dataUrl: r.result });
      r.onerror = () => resolve(base);
      r.readAsDataURL(file);
    } else {
      resolve(base);
    }
  });

  function downloadFileItem(item, fallbackDesc) {
    if (item && item.dataUrl) {
      const a = document.createElement("a");
      a.href = item.dataUrl;
      a.download = item.name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      toast(`Mengunduh ${item.name}`);
      return;
    }
    const text = [
      "DOKUMEN PORTAL MAINTENANCE IMIP (PRATINJAU DEMO)",
      `Nama File: ${item.name}`,
      item.uploadedAt ? `Diunggah: ${item.uploadedAt} WITA` : "",
      fallbackDesc || "",
    ].filter(Boolean).join("\n");
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${item.name}.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(a.href);
    toast(`Berkas demo "${item.name}" diunduh.`);
  }

  /* ---------------- Stage transitions ---------------- */
  function advance(t, note) {
    if (t.stage >= 7 || t.decision === "ditolak") return;
    const next = t.stage + 1;
    const stamp = nowWita();
    const d = stamp.slice(0, 10);
    if (next === 2 && !t.tglImip) t.tglImip = d;
    if (next === 3 && !t.tglHumas) t.tglHumas = d;
    if (next === 5) {
      t.tglWarga = t.tglWarga || d;
      t.decision = "diterima";
      t.izin = t.izin || genPermitNo();
      t.catatanIzin = t.catatanIzin || "Patuhi ketentuan K3 dan jam kerja yang telah disosialisasikan kepada warga.";
      t.progress = 0;
    }
    if (next === 6) t.progress = Math.max(t.progress || 0, 10);
    if (next === 7) t.progress = 100;
    t.stage = next;
    const finalNote = note || STAGE_NOTES[next];
    t.catatanPublik = finalNote;
    t.history.push({ stage: next, at: stamp, note: finalNote });
    saveTickets();
  }

  /* =========================================================
     Views & navigation
     ========================================================= */
  const HEADS = {
    ajukan: {
      eyebrow: "Portal Publik Tenant",
      title: "Pengajuan Permohonan Maintenance",
      desc: "Isi formulir di bawah untuk mengajukan jadwal pemeliharaan fasilitas. Nomor tiket terbit otomatis dan seluruh proses dikoordinasikan satu pintu oleh Tim IMIP.",
    },
    tracking: {
      eyebrow: "Portal Publik Tenant",
      title: "Tracking Status Pengajuan",
      desc: "Masukkan nomor tiket milik perusahaan Anda untuk melihat posisi tahap, keputusan, dan riwayat pengajuan secara tertutup.",
    },
    admin: {
      eyebrow: "Single Point of Control · Tim IMIP",
      title: "Dashboard Pengendalian Maintenance",
      desc: "Pusat kendali pengajuan tenant: verifikasi, pengiriman surat sounding warga & surat izin, monitoring jadwal maintenance, dan analitik SLA.",
    },
  };

  const getAdminUser = () => {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    return raw === "1" ? "enviro" : raw;
  };
  const isAdmin = () => !!getAdminUser();
  let currentView = "ajukan";
  let adminTab = "overview";

  function setView(view, { scroll = true } = {}) {
    if (view === "admin" && !isAdmin()) { openModal("#modal-login"); return; }
    currentView = view;
    $$("[data-view-panel]").forEach((p) => {
      const on = p.dataset.viewPanel === view;
      p.hidden = !on;
      if (on) { p.style.animation = "none"; void p.offsetWidth; p.style.animation = ""; }
    });
    $$("[data-view]").forEach((b) => {
      const on = b.dataset.view === view;
      b.classList.toggle("is-active", on);
      if (b.getAttribute("role") === "tab") b.setAttribute("aria-selected", on);
    });
    const head = HEADS[view];
    $("#page-eyebrow").textContent = head.eyebrow;
    $("#page-title").textContent = head.title;
    $("#page-desc").textContent = head.desc;
    if (view === "admin") renderAdmin();
    history.replaceState(null, "", `#${view}`);
    if (scroll && window.scrollY > 120) window.scrollTo({ top: 0, behavior: "smooth" });
  }

  $$("[data-view]").forEach((b) => b.addEventListener("click", () => setView(b.dataset.view)));
  $("#brand-link").addEventListener("click", (e) => { e.preventDefault(); setView("ajukan"); });

  function syncAdminButton() {
    const user = getAdminUser();
    const on = !!user;
    const btn = $("#btn-admin-login");
    $("#btn-admin-label").textContent = on ? "Keluar" : "Login Admin";
    btn.classList.toggle("btn--dark", !on);
    btn.classList.toggle("btn--ghost", on);
    $(".ico-lock", btn).toggleAttribute("hidden", on);
    $(".ico-out", btn).toggleAttribute("hidden", !on);
    $("#tab-admin").hidden = !on;
    if (user) $("#admin-operator-badge").textContent = `Operator: ${user}`;
  }

  $("#btn-admin-login").addEventListener("click", () => {
    if (!isAdmin()) { openModal("#modal-login"); return; }
    sessionStorage.removeItem(SESSION_KEY);
    syncAdminButton();
    if (currentView === "admin") setView("ajukan");
    toast("Anda telah keluar dari panel admin.");
  });

  /* ---------------- Modals ---------------- */
  let lastFocus = null;
  function openModal(sel) {
    lastFocus = document.activeElement;
    const m = $(sel);
    m.hidden = false;
    document.body.style.overflow = "hidden";
    const body = $(".mbody", m);
    if (body) body.scrollTop = 0;
    const first = m.querySelector(".mhead__x, input:not([type=hidden]), select, button.btn--primary");
    setTimeout(() => first && first.focus({ preventScroll: true }), 30);
  }
  function closeModal(m) {
    m.hidden = true;
    document.body.style.overflow = "";
    lastFocus && lastFocus.focus && lastFocus.focus({ preventScroll: true });
  }
  $$(".modal").forEach((m) => {
    m.addEventListener("click", (e) => { if (e.target.closest("[data-close]")) closeModal(m); });
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      $$(".modal:not([hidden])").forEach(closeModal);
      const pop = $("#notif-pop");
      if (pop && !pop.hidden) pop.hidden = true;
    }
  });

  $("#form-login").addEventListener("submit", (e) => {
    e.preventDefault();
    const id = $("#f-admin-id").value.trim().toLowerCase();
    const pw = $("#f-admin-pw").value;
    const match = ADMIN_ACCOUNTS.find((a) => a.id === id && a.pw === pw);
    if (match) {
      sessionStorage.setItem(SESSION_KEY, match.id);
      $("#login-error").hidden = true;
      e.target.reset();
      closeModal($("#modal-login"));
      syncAdminButton();
      setView("admin");
      toast(`Login berhasil. Selamat datang, Tim IMIP (${match.id}).`);
    } else {
      $("#login-error").hidden = false;
      $("#f-admin-pw").select();
    }
  });

  /* =========================================================
     Master Data Sync to Public Form & Header
     ========================================================= */
  function syncSettingsUI() {
    $("#utility-hours").textContent = `Layanan Tim IMIP: ${settings.serviceHours}`;
  }

  function populateFormMasterLists() {
    const fillSelect = (sel) => {
      if (!sel) return;
      const prev = sel.value;
      sel.innerHTML = master.tenants.map((t) => `<option>${esc(t)}</option>`).join("");
      if (prev && master.tenants.includes(prev)) sel.value = prev;
    };
    fillSelect($("#f-tenant"));
    fillSelect($("#ac-tenant"));
    const dl = $("#unit-suggestions");
    if (dl) dl.innerHTML = master.units.map((u) => `<option value="${esc(u)}"></option>`).join("");
  }

  /* =========================================================
     Ajukan Form
     ========================================================= */
  populateFormMasterLists();
  syncSettingsUI();

  $("#flow-list").innerHTML = STAGES.map((s) => `
    <li style="--tone:${s.tone}">
      <span class="flow__dot">${String(s.n).padStart(2, "0")}</span>
      <div><div class="flow__name">${esc(s.name)}</div><div class="flow__text">${esc(s.desc)}</div></div>
    </li>`).join("");

  const fMulai = $("#f-mulai"), fSelesai = $("#f-selesai"), fTglSurat = $("#f-tglsurat");
  fTglSurat.value = today();
  fMulai.min = today();

  function updateDurasi() {
    const hint = $("#durasi-hint");
    fSelesai.min = fMulai.value || today();
    if (fMulai.value && fSelesai.value && fSelesai.value >= fMulai.value) {
      const d = daysBetween(fMulai.value, fSelesai.value) + 1;
      hint.innerHTML = `Durasi pekerjaan: <strong>${d} hari</strong> (${fmtDate(fMulai.value)} – ${fmtDate(fSelesai.value)})`;
    } else if (fMulai.value) {
      const lead = daysBetween(today(), fMulai.value);
      hint.innerHTML = lead < 7 && lead >= 0
        ? "Jadwal mulai kurang dari 7 hari. Proses sounding ke warga umumnya butuh waktu, pertimbangkan jadwal yang lebih longgar."
        : "";
    } else hint.textContent = "";
  }
  fMulai.addEventListener("change", updateDurasi);
  fSelesai.addEventListener("change", updateDurasi);

  /* File upload */
  let files = [];
  const fileInput = $("#f-files"), dropzone = $("#dropzone"), fileList = $("#file-list");

  function addFiles(list) {
    const okExt = /\.(pdf|docx?|jpe?g|png)$/i;
    let rejected = 0;
    [...list].forEach((f) => {
      if (!okExt.test(f.name) || f.size > 10 * 1048576) { rejected++; return; }
      if (!files.some((x) => x.name === f.name && x.size === f.size)) files.push(f);
    });
    if (rejected) toast(`${rejected} file dilewati (format tidak didukung atau > 10 MB).`);
    renderFiles();
  }
  function renderFiles() {
    fileList.innerHTML = files.map((f, i) => `
      <li>
        <span class="files__ext">${esc(f.name.split(".").pop())}</span>
        <span class="files__name">${esc(f.name)}</span>
        <span class="files__size">${fmtSize(f.size)}</span>
        <button type="button" class="files__rm" data-rm="${i}" aria-label="Hapus ${esc(f.name)}">
          <svg class="ico" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>
        </button>
      </li>`).join("");
  }
  fileInput.addEventListener("change", () => { addFiles(fileInput.files); fileInput.value = ""; });
  fileList.addEventListener("click", (e) => {
    const b = e.target.closest("[data-rm]");
    if (b) { files.splice(+b.dataset.rm, 1); renderFiles(); }
  });
  ["dragenter", "dragover"].forEach((ev) => dropzone.addEventListener(ev, (e) => { e.preventDefault(); dropzone.classList.add("is-over"); }));
  ["dragleave", "drop"].forEach((ev) => dropzone.addEventListener(ev, (e) => { e.preventDefault(); dropzone.classList.remove("is-over"); }));
  dropzone.addEventListener("drop", (e) => addFiles(e.dataTransfer.files));

  /* Submit */
  const form = $("#form-ajukan");
  const setErr = (input, on) => input.closest(".field").classList.toggle("has-error", on);
  $$(".field input", form).forEach((i) => i.addEventListener("input", () => setErr(i, false)));

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    let firstBad = null;
    ["#f-nosurat", "#f-perihal", "#f-unit", "#f-mulai"].forEach((s) => {
      const el = $(s);
      const bad = !el.value.trim();
      setErr(el, bad);
      if (bad && !firstBad) firstBad = el;
    });
    const badRange = fSelesai.value && fMulai.value && fSelesai.value < fMulai.value;
    setErr(fSelesai, !!badRange);
    if (badRange && !firstBad) firstBad = fSelesai;
    if (firstBad) { firstBad.focus(); firstBad.scrollIntoView({ block: "center", behavior: "smooth" }); return; }

    const id = nextTicketId();
    const stamp = nowWita();
    const savedFiles = await Promise.all(files.map(readFileEntry));
    tickets.push(normalizeTicket({
      id,
      noSurat: $("#f-nosurat").value.trim(),
      tglSurat: fTglSurat.value,
      tenant: $("#f-tenant").value,
      perihal: $("#f-perihal").value.trim(),
      unit: $("#f-unit").value.trim(),
      mulai: fMulai.value,
      selesai: fSelesai.value,
      files: savedFiles,
      soundingFiles: [],
      permitFiles: [],
      permitSent: false,
      stage: 1, decision: "menunggu",
      tglImip: "", tglHumas: "", tglWarga: "", progress: 0, laporan: "",
      catatanPublik: STAGE_NOTES[1], catatanInternal: "",
      history: [{ stage: 1, at: stamp, note: STAGE_NOTES[1] }],
    }));
    saveTickets();

    form.reset();
    fTglSurat.value = today();
    files = []; renderFiles(); updateDurasi();

    $("#success-ticket").textContent = id;
    openModal("#modal-success");
  });

  $("#btn-copy").addEventListener("click", async () => {
    const id = $("#success-ticket").textContent;
    try { await navigator.clipboard.writeText(id); toast("Nomor tiket disalin."); }
    catch (_) { toast(id); }
  });
  $("#btn-success-track").addEventListener("click", () => {
    const id = $("#success-ticket").textContent;
    closeModal($("#modal-success"));
    setView("tracking");
    $("#f-ticket").value = id;
    showTicket(id);
  });

  /* =========================================================
     Tracking
     ========================================================= */
  const trackForm = $("#form-track"), trackInput = $("#f-ticket"), trackResult = $("#track-result");

  trackForm.addEventListener("submit", (e) => { e.preventDefault(); showTicket(trackInput.value); });
  $$("[data-sample]").forEach((b) => b.addEventListener("click", () => { trackInput.value = b.dataset.sample; showTicket(b.dataset.sample); }));

  function showTicket(id) {
    const t = id && findTicket(id);
    $("#track-error").hidden = !!t || !id.trim();
    $("#track-empty").hidden = !!t;
    trackResult.innerHTML = t ? renderTicket(t) : "";
  }

  function renderTicket(t) {
    const st = stageOf(t.stage);
    const when = (n) => { const e = [...t.history].reverse().find((x) => x.stage === n); return e ? fmtDate(e.at) : ""; };

    let decisionBanner = "";
    if (t.decision === "ditolak") {
      decisionBanner = `
        <div class="decision decision--rejected">
          <div class="decision__ico">${icon.alert}</div>
          <div>
            <div class="decision__label">Ticketing maintenance ditolak oleh Tim IMIP</div>
            <p class="decision__text">${esc(t.catatanPublik || "Permohonan belum dapat disetujui. Silakan hubungi Tim IMIP untuk penyesuaian jadwal atau kelengkapan dokumen.")}</p>
            <p class="decision__meta">Keputusan: Ditolak</p>
          </div>
        </div>`;
    } else if (t.decision === "diterima" || t.stage >= 5) {
      const permitBtns = t.permitFiles.length ? `
        <div class="permit-files">
          ${t.permitFiles.map((f, idx) => `
            <button type="button" class="permit-file-btn" data-dl-permit="${t.id}:${idx}">
              ${icon.dl}
              <span>Surat Izin: ${esc(f.name)}</span>
            </button>`).join("")}
        </div>` : "";

      decisionBanner = `
        <div class="decision">
          <div class="decision__ico">${icon.bell}</div>
          <div>
            <div class="decision__label">Ticketing diterima oleh Tim IMIP</div>
            <p class="decision__text">Permohonan <strong>${esc(t.perihal)}</strong> telah diizinkan dengan nomor izin <span class="mono">${esc(t.izin || "-")}</span>.${t.catatanIzin ? " " + esc(t.catatanIzin) : ""}</p>
            ${permitBtns}
            <p class="decision__meta">Keputusan: Diterima${t.permitSent ? " · Surat izin resmi dikirim ke tenant" : ""}</p>
          </div>
        </div>`;
    }

    const stepper = STAGES.map((s) => {
      const cls = s.n < t.stage || t.stage === 7 ? "is-done" : s.n === t.stage ? "is-current" : "";
      const dot = cls === "is-done" ? icon.check : String(s.n).padStart(2, "0");
      const w = s.n <= t.stage ? when(s.n) : "";
      return `<li class="${cls}"><span class="step__dot">${dot}</span><span class="step__name">${esc(s.name)}${w ? `<span class="step__when">${w}</span>` : ""}</span></li>`;
    }).join("");

    const decText = t.decision === "diterima" ? "Diterima" : t.decision === "ditolak" ? "Ditolak" : "Menunggu keputusan";
    const decClass = t.decision === "diterima" ? "is-ok" : t.decision === "ditolak" ? "is-bad" : "is-wait";
    const humasVal = settings.publishHumasDate
      ? fmtDate(t.tglHumas)
      : (t.tglHumas ? "Tercatat internal" : "—");

    const info = `
      <dl class="info">
        <div><dt>Keputusan ticketing</dt><dd class="${decClass}">${decText}</dd></div>
        <div><dt>Diterima IMIP</dt><dd>${fmtDate(t.tglImip)}</dd></div>
        <div><dt>Diterima Humas</dt><dd>${humasVal}</dd></div>
        <div><dt>Sounding ke warga</dt><dd>${fmtDate(t.tglWarga)}${t.soundingFiles.length ? " ✓" : ""}</dd></div>
      </dl>`;

    let confirm = "";
    if (t.decision !== "ditolak") {
      if (t.stage === 5) {
        confirm = `
          <div class="confirm">
            <div class="confirm__head"><h3>Konfirmasi pelaksanaan oleh tenant</h3><span class="confirm__pct">Progres lapangan: ${t.progress}%</span></div>
            <div class="progress"><span style="width:${t.progress}%"></span></div>
            ${settings.allowTenantConfirm
              ? `<p class="confirm__text">Izin sudah terbit. Tekan tombol di bawah saat tim Anda mulai bekerja di lapangan agar Tim IMIP dapat memantau pelaksanaan.</p>
                 <div class="confirm__actions"><button class="btn btn--primary" data-act="start" data-id="${t.id}" id="btn-confirm-start">${icon.play} Konfirmasi mulai pelaksanaan</button></div>`
              : `<p class="confirm__text">Izin sudah terbit. Konfirmasi jadwal pelaksanaan dikelola oleh Tim IMIP.</p>`}
          </div>`;
      } else if (t.stage === 6) {
        confirm = `
          <div class="confirm">
            <div class="confirm__head"><h3>Konfirmasi penyelesaian oleh tenant</h3><span class="confirm__pct">Progres lapangan: <span id="pct-val">${t.progress}</span>%</span></div>
            <div class="progress"><span style="width:${t.progress}%"></span></div>
            ${settings.allowTenantConfirm
              ? `<div class="field">
                   <label for="f-laporan">Laporan singkat penyelesaian pekerjaan</label>
                   <textarea id="f-laporan" placeholder="Ringkasan hasil pekerjaan, kondisi akhir unit, dan catatan K3…">${esc(t.laporan)}</textarea>
                 </div>
                 <div class="confirm__actions"><button class="btn btn--primary" data-act="finish" data-id="${t.id}" id="btn-confirm-finish">${icon.flag} Konfirmasi pekerjaan selesai</button></div>`
              : `<p class="confirm__text">Pekerjaan sedang berlangsung dan dipantau oleh Tim IMIP.</p>`}
          </div>`;
      } else if (t.stage === 7) {
        const last = t.history[t.history.length - 1];
        confirm = `
          <div class="confirm is-finished">
            <div class="confirm__head"><h3>Penyelesaian tercatat</h3><span class="confirm__pct">Progres lapangan: 100%</span></div>
            <div class="progress"><span style="width:100%"></span></div>
            <p class="confirm__text">Dikonfirmasi pada <span class="mono">${last ? fmtStamp(last.at) : "—"}</span>.${t.laporan ? ` Laporan: “${esc(t.laporan)}”` : ""}</p>
          </div>`;
      }
    }

    const hist = [...t.history].reverse().map((x) => `
      <li style="--tone:${stageOf(x.stage).tone}">
        <span class="history__dot"></span>
        <div>
          <div class="history__top"><span class="history__stage">${esc(stageOf(x.stage).name)}</span><span class="history__time">${fmtStamp(x.at)}</span></div>
          <p class="history__note">${esc(x.note)}</p>
        </div>
      </li>`).join("");

    return `
      <div class="result" data-testid="tracking-result">
        ${decisionBanner}
        <article class="card tk">
          <header class="tk__head">
            <div>
              <div class="tk__ids"><span class="tk__id">${esc(t.id)}</span><span>No. Surat <span class="mono">${esc(t.noSurat)}</span></span></div>
              <h2 class="tk__title">${esc(t.perihal)}</h2>
              <p class="tk__sub">${esc(t.tenant)} · ${esc(t.unit)}</p>
            </div>
            <div class="tk__status">
              <small>Posisi saat ini</small>
              <span class="status-tag" style="--tone:${st.tone}">${esc(st.name)}</span>
              <p class="tk__sched">Jadwal: <span class="mono">${fmtSchedPretty(t)}</span> (${getDurationDays(t)} hari)</p>
            </div>
          </header>

          <div class="section-title"><h3>Alur ticketing</h3><span>Tahap ${t.stage} dari 7</span></div>
          <ol class="stepper">${stepper}</ol>

          <div class="section-title"><h3>Ringkasan proses internal IMIP</h3></div>
          ${info}

          ${confirm}

          <div class="section-title"><h3>Riwayat perkembangan tiket</h3><span>${t.history.length} catatan</span></div>
          <ul class="history">${hist}</ul>
        </article>
      </div>`;
  }

  trackResult.addEventListener("click", (e) => {
    const dlPermit = e.target.closest("[data-dl-permit]");
    if (dlPermit) {
      const [tid, idx] = dlPermit.dataset.dlPermit.split(":");
      const t = findTicket(tid);
      if (t && t.permitFiles[+idx]) {
        downloadFileItem(t.permitFiles[+idx], `Surat Izin Maintenance ${t.id} (${t.izin || "-"})`);
      }
      return;
    }
    const b = e.target.closest("[data-act]");
    if (!b) return;
    const t = findTicket(b.dataset.id);
    if (!t) return;
    if (b.dataset.act === "start") {
      advance(t, "Tenant mengonfirmasi mulai pelaksanaan pekerjaan di lapangan.");
      toast("Pelaksanaan maintenance dikonfirmasi.");
    } else if (b.dataset.act === "finish") {
      const lap = $("#f-laporan").value.trim();
      if (!lap) { const f = $("#f-laporan"); f.closest(".field").classList.add("has-error"); f.focus(); toast("Isi laporan singkat terlebih dahulu."); return; }
      t.laporan = lap;
      advance(t, `Tenant mengonfirmasi penyelesaian: ${lap}`);
      toast("Penyelesaian pekerjaan dikonfirmasi. Tiket ditutup.");
    }
    showTicket(t.id);
  });

  /* =========================================================
     Admin Dashboard (5-Module Workspace)
     ========================================================= */
  let monStage = "all"; // "all" | "overdue" | "1".."7" | "rejected"
  let monDecision = "all";
  let monTenant = "all";
  let monQuery = "";
  let monMode = "table"; // "table" | "cards"

  function setAdminTab(tab) {
    adminTab = tab;
    $$("[data-admin-tab]").forEach((b) => {
      const on = b.dataset.adminTab === tab;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-selected", on);
    });
    $$("[data-admin-pane]").forEach((p) => { p.hidden = p.dataset.adminPane !== tab; });
    renderAdmin();
  }

  $("#admin-subnav").addEventListener("click", (e) => {
    const b = e.target.closest("[data-admin-tab]");
    if (b) setAdminTab(b.dataset.adminTab);
  });

  function renderAdmin() {
    const queueCount = tickets.filter((t) => t.stage <= 4 && t.decision !== "ditolak").length;
    $("#badge-queue-count").textContent = queueCount;
    if (adminTab === "overview") renderOverview();
    else if (adminTab === "monitoring") renderMonitoring();
    else if (adminTab === "analytics") renderAnalytics();
    else if (adminTab === "master") renderMaster();
    else if (adminTab === "settings") renderSettings();
  }

  /* ---------------- 1. Ringkasan (Overview + Bell Notifications) ---------------- */
  function renderOverview() {
    const pane = $("#pane-overview");
    const countStage = (n) => tickets.filter((t) => t.stage === n).length;
    const activeCount = tickets.filter((t) => t.stage < 7 && t.decision !== "ditolak").length;
    const doneCount = countStage(7);

    const newTickets = tickets.filter((t) => t.stage === 1 && t.decision !== "ditolak");
    const overdueTickets = tickets.filter(isOverdueSchedule).sort((a, b) => overdueDays(b) - overdueDays(a));
    const totalNotif = newTickets.length + overdueTickets.length;

    const notifBar = `
      <div class="card overview-bar">
        <div>
          <div class="overview-bar__title">Ringkasan Status &amp; Pengawasan Jadwal</div>
          <div class="overview-bar__sub">Klik kartu tahap di bawah atau ikon lonceng untuk menindaklanjuti tiket baru dan jadwal lewat tenggat.</div>
        </div>
        <div class="notif-wrap" id="notif-wrap">
          <button type="button" class="notif-btn ${totalNotif ? "has-alert" : ""}" id="btn-notif" aria-expanded="false" aria-controls="notif-pop">
            ${icon.bell}
            <span>Notifikasi</span>
            <span class="notif-badge" id="notif-count">${totalNotif}</span>
          </button>
          <div class="notif-pop" id="notif-pop" role="region" aria-label="Daftar Notifikasi Tim IMIP" hidden>
            <div class="notif-pop__head">
              <strong>Pusat Notifikasi IMIP</strong>
              <span>${newTickets.length} tiket baru · ${overdueTickets.length} lewat tenggat</span>
            </div>
            <div class="notif-pop__body">
              ${totalNotif === 0 ? `<p class="table-empty" style="padding:20px;">Tidak ada tiket baru atau jadwal maintenance lewat tenggat.</p>` : ""}
              ${newTickets.length ? `
                <div class="notif-group__label"><span>Tiket Baru Masuk</span><span class="mono">${newTickets.length}</span></div>
                ${newTickets.map((t) => `
                  <button type="button" class="notif-item" data-notif-open="${t.id}">
                    <div class="notif-item__top">
                      <span class="notif-item__id">${esc(t.id)}</span>
                      <span class="notif-item__tag notif-item__tag--new">Tiket Baru</span>
                    </div>
                    <span class="notif-item__title">${esc(t.perihal)}</span>
                    <span class="notif-item__meta">${esc(t.tenant)} · Jadwal ${fmtDate(t.mulai)}</span>
                  </button>`).join("")}
              ` : ""}
              ${overdueTickets.length ? `
                <div class="notif-group__label notif-group__label--bad"><span>Jadwal Maintenance Lewat Tenggat</span><span class="mono">${overdueTickets.length}</span></div>
                ${overdueTickets.map((t) => `
                  <button type="button" class="notif-item" data-notif-open="${t.id}">
                    <div class="notif-item__top">
                      <span class="notif-item__id">${esc(t.id)}</span>
                      <span class="notif-item__tag notif-item__tag--bad">Lewat ${overdueDays(t)} hari</span>
                    </div>
                    <span class="notif-item__title">${esc(t.perihal)}</span>
                    <span class="notif-item__meta">${esc(t.tenant)} · Tenggat ${fmtDate(endDateOf(t))} (${esc(stageOf(t.stage).short)})</span>
                  </button>`).join("")}
              ` : ""}
            </div>
            <div class="notif-pop__foot">
              <button type="button" class="linkish" data-jump-stage="overdue">Filter Lewat Jadwal →</button>
              <button type="button" class="linkish" data-jump-stage="1">Lihat Tiket Baru →</button>
            </div>
          </div>
        </div>
      </div>`;

    const pipeHtml = `
      <div class="pipeline" role="group" aria-label="Ringkasan 7 Tahap Maintenance">
        <button class="pipe-card pipe-card--total" data-jump-stage="all" id="kpi-total">
          <div class="pipe-card__top"><span class="pipe-card__label">Total Pengajuan</span><span class="pipe-card__step">SEMUA</span></div>
          <div class="pipe-card__val">${tickets.length}</div>
          <div class="pipe-card__sub">${activeCount} aktif · ${doneCount} selesai</div>
        </button>
        ${STAGES.map((s) => `
          <button class="pipe-card" style="--tone:${s.tone}" data-jump-stage="${s.n}" id="kpi-stage-${s.n}">
            <div class="pipe-card__top"><span class="pipe-card__label">${esc(s.short)}</span><span class="pipe-card__step">${String(s.n).padStart(2, "0")}</span></div>
            <div class="pipe-card__val">${countStage(s.n)}</div>
            <div class="pipe-card__sub">${esc(s.desc.split(" ").slice(0, 4).join(" "))}…</div>
          </button>`).join("")}
      </div>`;

    const rejectedCount = tickets.filter((t) => t.decision === "ditolak").length;
    const alertStrip = (overdueTickets.length || newTickets.length || rejectedCount) ? `
      <div class="sla-banner">
        <span>
          ${overdueTickets.length ? `<strong>${overdueTickets.length} tiket</strong> melewati jadwal pelaksanaan maintenance.` : ""}
          ${overdueTickets.length && newTickets.length ? " · " : ""}
          ${newTickets.length ? `<strong>${newTickets.length} tiket baru</strong> menunggu verifikasi awal.` : ""}
          ${rejectedCount ? ` · <strong>${rejectedCount} tiket</strong> ditolak.` : ""}
        </span>
        <button class="btn btn--ghost btn--xs" data-jump-stage="${overdueTickets.length ? "overdue" : "1"}">Tinjau sekarang →</button>
      </div>` : "";

    const priority = tickets
      .filter((t) => t.decision !== "ditolak" && t.stage <= 5)
      .sort((a, b) => Number(isOverdueSchedule(b)) - Number(isOverdueSchedule(a)) || a.stage - b.stage || (a.mulai || "").localeCompare(b.mulai || ""))
      .slice(0, 6);

    const priorityHtml = priority.length ? priority.map((t) => {
      const ov = isOverdueSchedule(t);
      const sla = getSlaStatus(t);
      return `
        <li class="priority-item">
          <div class="priority-item__top">
            <div class="priority-item__meta">
              <span class="tk__id" style="${ov ? "color:var(--red); border-color:#efb8b2; background:var(--red-50);" : ""}">${esc(t.id)}</span>
              <span>${esc(t.tenant)}</span>
              ${sla ? `<span class="sla-pill ${sla.level === "warn" ? "sla-pill--warn" : ""}">${esc(sla.label)}</span>` : ""}
            </div>
            ${statusTag(t.stage)}
          </div>
          <div class="priority-item__title">${esc(t.perihal)}</div>
          <div class="priority-item__sub">Unit: ${esc(t.unit)} · Surat: <span class="mono">${esc(t.noSurat)}</span></div>
          <div class="priority-item__foot">
            <div class="mini-dates">
              <span>Jadwal: ${fmtSched(t)} (${getDurationDays(t)} hari)</span>
            </div>
            <div class="priority-item__btns">
              <button class="btn btn--dark btn--xs" data-open-ticket="${t.id}">Beri Keputusan ↗</button>
            </div>
          </div>
        </li>`;
    }).join("") : `<li class="priority-item"><p class="table-empty">Semua pengajuan aktif sudah selesai diproses.</p></li>`;

    const upcoming = tickets
      .filter((t) => t.decision !== "ditolak" && t.stage >= 4 && t.stage <= 6 && t.mulai)
      .sort((a, b) => a.mulai.localeCompare(b.mulai))
      .slice(0, 4);

    const agendaHtml = upcoming.length ? upcoming.map((t) => `
      <li>
        <button class="agenda-item" data-open-ticket="${t.id}">
          <div class="agenda-item__row">
            <span class="agenda-item__date">${fmtSchedPretty(t)}</span>
            ${decBadge(t.decision)}
          </div>
          <span class="agenda-item__title">${esc(t.perihal)}</span>
          <span class="agenda-item__sub">${esc(t.tenant)} · ${esc(stageOf(t.stage).short)}${isOverdueSchedule(t) ? " · Lewat tenggat" : ""}</span>
        </button>
      </li>`).join("") : `<li class="table-empty">Belum ada agenda maintenance terjadwal.</li>`;

    const allEvents = tickets.flatMap((t) =>
      t.history.map((x) => ({ id: t.id, tenant: t.tenant, ...x }))
    ).sort((a, b) => b.at.localeCompare(a.at)).slice(0, 6);

    const actHtml = allEvents.map((ev) => `
      <li>
        <button class="activity-item" style="--tone:${stageOf(ev.stage).tone}" data-open-ticket="${ev.id}">
          <div class="activity-item__row">
            <span class="activity-item__id">${esc(ev.id)}</span>
            <span class="activity-item__time">${fmtStamp(ev.at)}</span>
          </div>
          <span class="activity-item__stage">${esc(stageOf(ev.stage).name)}</span>
          <span class="activity-item__note">${esc(ev.note)}</span>
        </button>
      </li>`).join("");

    pane.innerHTML = `
      ${notifBar}
      ${pipeHtml}
      ${alertStrip}
      <div class="overview-grid">
        <section class="card">
          <header class="panel-head">
            <div>
              <h2>Tiket Prioritas &amp; Pemberian Keputusan</h2>
              <p>Antrean tahap 1–5 yang menunggu pemeriksaan, bukti surat sounding warga, atau pengiriman surat izin.</p>
            </div>
            <button class="btn btn--ghost btn--sm" data-jump-stage="all">Monitoring Lengkap →</button>
          </header>
          <ul class="priority-list">${priorityHtml}</ul>
        </section>

        <div class="overview-side">
          <section class="card">
            <header class="panel-head">
              <div>
                <h2>Jadwal Maintenance Terdekat</h2>
                <p>Pekerjaan aktif &amp; rencana jadwal tahap 4–6.</p>
              </div>
            </header>
            <ul class="agenda-list">${agendaHtml}</ul>
          </section>

          <section class="card">
            <header class="panel-head">
              <div>
                <h2>Log Aktivitas Terbaru</h2>
                <p>Klik entri untuk membuka keputusan tiket terkait.</p>
              </div>
            </header>
            <ul class="activity-list">${actHtml}</ul>
          </section>
        </div>
      </div>`;
  }

  // Tutup popover notifikasi saat klik di luar
  document.addEventListener("click", (e) => {
    const pop = $("#notif-pop");
    const btn = $("#btn-notif");
    if (!pop || pop.hidden) return;
    if (!e.target.closest("#notif-wrap")) {
      pop.hidden = true;
      btn && btn.setAttribute("aria-expanded", "false");
    }
  });

  /* ---------------- 2. Monitoring & Proses (Focus Jadwal Maintenance) ---------------- */
  function getFilteredTickets() {
    const q = monQuery.trim().toLowerCase();
    return tickets.filter((t) => {
      if (monStage === "overdue" && !isOverdueSchedule(t)) return false;
      if (monStage === "rejected" && t.decision !== "ditolak") return false;
      if (!["all", "overdue", "rejected"].includes(monStage) && t.stage !== +monStage) return false;
      if (monDecision !== "all" && t.decision !== monDecision) return false;
      if (monTenant !== "all" && t.tenant !== monTenant) return false;
      if (q && ![t.id, t.tenant, t.perihal, t.unit, t.noSurat, t.izin].join(" ").toLowerCase().includes(q)) return false;
      return true;
    }).sort((a, b) => Number(isOverdueSchedule(b)) - Number(isOverdueSchedule(a)) || a.id.localeCompare(b.id));
  }

  function renderMonitoring() {
    const pane = $("#pane-monitoring");
    const tenantOpts = [`<option value="all">Semua Tenant (${master.tenants.length})</option>`]
      .concat(master.tenants.map((t) => `<option value="${esc(t)}" ${monTenant === t ? "selected" : ""}>${esc(t)}</option>`)).join("");

    pane.innerHTML = `
      <div class="card toolbar-card">
        <div class="toolbar-row">
          <div class="field">
            <input id="mon-search" type="search" placeholder="Cari Nomor Tiket, Nama Tenant, Nomor Surat, atau Perihal…" value="${esc(monQuery)}" />
          </div>
          <div class="field">
            <div class="select"><select id="mon-tenant" aria-label="Filter Tenant">${tenantOpts}</select></div>
          </div>
          <div class="field">
            <div class="select">
              <select id="mon-decision" aria-label="Filter Keputusan">
                <option value="all" ${monDecision === "all" ? "selected" : ""}>Semua Keputusan</option>
                <option value="menunggu" ${monDecision === "menunggu" ? "selected" : ""}>Menunggu Keputusan</option>
                <option value="diterima" ${monDecision === "diterima" ? "selected" : ""}>Diterima</option>
                <option value="ditolak" ${monDecision === "ditolak" ? "selected" : ""}>Ditolak</option>
              </select>
            </div>
          </div>
        </div>
        <div class="chips" id="mon-chips" role="group" aria-label="Filter Tahap & Jadwal"></div>
        <div class="toolbar-row--bottom">
          <span class="toolbar-count" id="mon-count"></span>
          <div class="toolbar-actions">
            <div class="mode-switch" role="group" aria-label="Mode Tampilan">
              <button type="button" data-mode="table" class="${monMode === "table" ? "is-active" : ""}" id="mode-table">Tabel</button>
              <button type="button" data-mode="cards" class="${monMode === "cards" ? "is-active" : ""}" id="mode-cards">Antrean Kartu</button>
            </div>
            <button type="button" class="btn btn--excel btn--sm" id="btn-export-xls">${icon.dl} Unduh Excel (.xls)</button>
            <button type="button" class="btn btn--primary btn--sm" id="btn-admin-new">${icon.plus} Input Tiket</button>
          </div>
        </div>
      </div>
      <div id="mon-content"></div>`;

    renderMonitoringResults();
  }

  function renderMonitoringResults() {
    const chipsEl = $("#mon-chips");
    if (!chipsEl) return;
    const stageCounts = (n) => tickets.filter((t) => t.stage === n).length;
    const overdueCount = tickets.filter(isOverdueSchedule).length;
    const rejectedCount = tickets.filter((t) => t.decision === "ditolak").length;

    chipsEl.innerHTML = [
      `<button class="chip ${monStage === "all" ? "is-active" : ""}" data-stage="all">Semua Tiket <b>${tickets.length}</b></button>`,
      `<button class="chip chip--danger ${monStage === "overdue" ? "is-active" : ""}" data-stage="overdue">⚠ Lewat Jadwal Maintenance <b>${overdueCount}</b></button>`,
      ...STAGES.map((s) => `<button class="chip ${monStage === String(s.n) ? "is-active" : ""}" data-stage="${s.n}">${esc(s.name)} <b>${stageCounts(s.n)}</b></button>`),
      rejectedCount ? `<button class="chip chip--danger ${monStage === "rejected" ? "is-active" : ""}" data-stage="rejected">Ditolak <b>${rejectedCount}</b></button>` : "",
    ].join("");

    const rows = getFilteredTickets();
    $("#mon-count").textContent = `Menampilkan ${rows.length} dari ${tickets.length} tiket.`;

    const box = $("#mon-content");
    if (!rows.length) {
      box.innerHTML = `<div class="card"><p class="table-empty">Tidak ada tiket yang cocok dengan filter saat ini.</p></div>`;
      return;
    }

    if (monMode === "table") {
      box.innerHTML = `
        <div class="card table-card">
          <div class="table-wrap">
            <table class="table">
              <thead>
                <tr>
                  <th style="text-align:center;">No.</th>
                  <th>Tiket &amp; Tenant Pelapor</th>
                  <th>Perihal &amp; Unit Maintenance</th>
                  <th>Jadwal Maintenance</th>
                  <th>Tahap Alur</th>
                  <th>Keputusan &amp; Keterangan</th>
                  <th class="ta-r">Aksi</th>
                </tr>
              </thead>
              <tbody>
                ${rows.map((t, idx) => {
                  const st = stageOf(t.stage);
                  const ov = isOverdueSchedule(t);
                  const dur = getDurationDays(t);
                  const soon = !ov && t.stage < 7 && t.decision !== "ditolak" && t.mulai && daysBetween(today(), t.mulai) >= 0 && daysBetween(today(), t.mulai) <= 3;
                  return `
                    <tr class="${ov ? "tr-overdue" : ""}">
                      <td class="t-no ${ov ? "is-overdue" : ""}">${idx + 1}</td>
                      <td>
                        <span class="t-id ${ov ? "is-overdue" : ""}">${esc(t.id)}</span>
                        <span class="t-sub">${esc(t.tenant)}</span>
                        <span class="t-sub mono">${esc(t.noSurat)}</span>
                      </td>
                      <td>
                        <strong>${esc(t.perihal)}</strong>
                        <span class="t-unit">Unit: ${esc(t.unit)}</span>
                      </td>
                      <td>
                        <div class="sched-cell">
                          <span class="sched-range ${ov ? "is-overdue" : ""}">${icon.cal} <span>${esc(t.mulai || "—")}${t.selesai && t.selesai !== t.mulai ? `<br/>s/d ${esc(t.selesai)}` : ""}</span></span>
                          <span class="sched-dur">Durasi: ${dur} Hari</span>
                          ${ov ? `<span class="overdue-pill">${icon.alert} Lewat Jadwal (${overdueDays(t)}h)</span>` : ""}
                          ${soon ? `<span class="soon-pill">Mulai ${daysBetween(today(), t.mulai) === 0 ? "hari ini" : `${daysBetween(today(), t.mulai)} hari lagi`}</span>` : ""}
                        </div>
                      </td>
                      <td>
                        ${statusTag(t.stage)}
                        <div class="t-prog" style="--tone:${st.tone}">
                          <div class="t-prog__bar ${ov ? "is-overdue" : ""}"><span style="width:${(t.stage / 7) * 100}%"></span></div>
                          <span class="t-prog__txt">${t.stage}/7</span>
                        </div>
                        ${(t.soundingFiles.length || t.permitFiles.length) ? `
                          <div class="doc-tags">
                            ${t.soundingFiles.length ? `<span class="doc-tag doc-tag--sound">✓ Surat Warga</span>` : ""}
                            ${t.permitFiles.length ? `<span class="doc-tag">✓ Surat Izin</span>` : ""}
                          </div>` : ""}
                      </td>
                      <td>
                        ${decBadge(t.decision)}
                        ${t.catatanPublik ? `<p class="t-note">${esc(t.catatanPublik)}</p>` : ""}
                        ${t.catatanInternal ? `<span class="t-secret" title="Memiliki catatan internal rahasia">${icon.lock} Catatan internal</span>` : ""}
                      </td>
                      <td>
                        <div class="t-actions t-actions--stack">
                          <button class="btn btn--dark btn--xs" data-open-ticket="${t.id}">Beri Keputusan ↗</button>
                          <button class="linkish" style="font-size:11.5px;" data-preview-track="${t.id}">Lihat Tracking</button>
                        </div>
                      </td>
                    </tr>`;
                }).join("")}
              </tbody>
            </table>
          </div>
        </div>`;
    } else {
      box.innerHTML = `<div class="queue-cards">${rows.map((t) => {
        const st = stageOf(t.stage);
        const ov = isOverdueSchedule(t);
        const dur = getDurationDays(t);
        return `
          <article class="card qcard ${ov ? "is-overdue" : ""}">
            <div class="qcard__top">
              <div>
                <div class="priority-item__meta">
                  <span class="tk__id" style="${ov ? "color:var(--red); border-color:#efb8b2;" : ""}">${esc(t.id)}</span>
                  <span class="mono">Surat: ${esc(t.noSurat)}</span>
                  ${statusTag(t.stage)}
                  ${ov ? `<span class="overdue-pill">${icon.alert} Lewat Jadwal Maintenance</span>` : ""}
                </div>
                <h3 class="qcard__title">${esc(t.perihal)}</h3>
                <p class="qcard__meta">${esc(t.tenant)} · Unit: <strong>${esc(t.unit)}</strong> · Jadwal: <span class="mono">${esc(fmtSched(t))}</span> (${dur} hari)</p>
              </div>
              <div class="qcard__actions">
                <button class="btn btn--dark btn--xs" data-open-ticket="${t.id}">Beri Keputusan ↗</button>
                <button class="btn btn--ghost btn--xs" data-preview-track="${t.id}" title="Lihat di Tracking">${icon.eye} Tracking</button>
              </div>
            </div>
            <div class="qcard__foot">
              <span>${esc(t.catatanPublik || st.desc)}</span>
              <span>Keputusan: ${decBadge(t.decision)}</span>
            </div>
          </article>`;
      }).join("")}</div>`;
    }
  }

  /* ---------------- 3. Laporan & Analitik ---------------- */
  function renderAnalytics() {
    const pane = $("#pane-analytics");
    const total = tickets.length || 1;
    const accepted = tickets.filter((t) => t.decision === "diterima").length;
    const rejected = tickets.filter((t) => t.decision === "ditolak").length;
    const waiting = tickets.filter((t) => t.decision === "menunggu").length;
    const overdueCount = tickets.filter(isOverdueSchedule).length;
    const decided = accepted + rejected;
    const approvalRate = decided ? Math.round((accepted / decided) * 100) : 0;

    const verifDiffs = tickets
      .filter((t) => t.tglSurat && t.tglImip)
      .map((t) => Math.max(0.5, daysBetween(t.tglSurat, t.tglImip)));
    const avgVerif = verifDiffs.length ? (verifDiffs.reduce((a, b) => a + b, 0) / verifDiffs.length).toFixed(1) : "—";

    const soundDiffs = tickets
      .filter((t) => t.tglImip && t.tglWarga)
      .map((t) => Math.max(1, daysBetween(t.tglImip, t.tglWarga)));
    const avgSound = soundDiffs.length ? (soundDiffs.reduce((a, b) => a + b, 0) / soundDiffs.length).toFixed(1) : "—";

    const unitMap = new Map();
    master.units.forEach((u) => unitMap.set(u, 0));
    tickets.forEach((t) => {
      const matched = master.units.find((u) => t.unit.toLowerCase().includes(u.toLowerCase().split(" ")[0]) || u.toLowerCase() === t.unit.toLowerCase());
      const key = matched || t.unit || "Lainnya";
      unitMap.set(key, (unitMap.get(key) || 0) + 1);
    });
    const unitRows = [...unitMap.entries()].filter(([, c]) => c > 0).sort((a, b) => b[1] - a[1]);
    const maxUnit = Math.max(1, ...unitRows.map(([, c]) => c));

    const tenantMap = new Map();
    tickets.forEach((t) => tenantMap.set(t.tenant, (tenantMap.get(t.tenant) || 0) + 1));
    const tenantRows = [...tenantMap.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6);
    const maxTenant = Math.max(1, ...tenantRows.map(([, c]) => c));

    const slaList = tickets.map((t) => ({ t, sla: getSlaStatus(t) })).filter((x) => x.sla);

    pane.innerHTML = `
      <div class="card toolbar-card">
        <div class="toolbar-row--bottom" style="padding-top:0; border-top:0;">
          <div>
            <h2 style="font-size:16px;">Laporan &amp; Analitik Kinerja Ticketing</h2>
            <p style="font-size:12.5px; color:var(--muted); margin-top:2px;">Dihitung langsung dari ${tickets.length} tiket · ${overdueCount} lewat jadwal maintenance</p>
          </div>
          <div class="toolbar-actions">
            <button type="button" class="btn btn--excel btn--sm" id="btn-analytics-xls">${icon.dl} Unduh Rekap Excel</button>
            <button type="button" class="btn btn--dark btn--sm" id="btn-analytics-print">${icon.print} Cetak Ringkasan</button>
          </div>
        </div>
      </div>

      <div class="analytics-kpis">
        <div class="card akpi">
          <div class="akpi__label">Tingkat Persetujuan</div>
          <div class="akpi__val" style="color:var(--green-700)">${approvalRate}%</div>
          <div class="akpi__sub">${accepted} diterima · ${rejected} ditolak</div>
        </div>
        <div class="card akpi">
          <div class="akpi__label">Menunggu Keputusan</div>
          <div class="akpi__val">${waiting}</div>
          <div class="akpi__sub">${Math.round((waiting / total) * 100)}% dari total pengajuan</div>
        </div>
        <div class="card akpi">
          <div class="akpi__label">Lewat Jadwal Maintenance</div>
          <div class="akpi__val" style="color:${overdueCount ? "var(--red)" : "var(--ink)"}">${overdueCount}</div>
          <div class="akpi__sub">Jadwal melewati tenggat hari ini</div>
        </div>
        <div class="card akpi">
          <div class="akpi__label">Rata-rata Verifikasi / Sounding</div>
          <div class="akpi__val">${avgVerif} / ${avgSound}</div>
          <div class="akpi__sub">Hari kerja (verifikasi / sounding)</div>
        </div>
      </div>

      <div class="analytics-grid">
        <div class="card acard">
          <div>
            <h3>Distribusi Tahap Alur (01–07)</h3>
            <p class="acard__sub">Sebaran posisi seluruh tiket saat ini.</p>
          </div>
          <div class="bars">
            ${STAGES.map((s) => {
              const c = tickets.filter((t) => t.stage === s.n).length;
              const pct = Math.round((c / total) * 100);
              return `
                <div class="bar-row">
                  <div class="bar-row__top"><span>${String(s.n).padStart(2, "0")}. ${esc(s.name)}</span><span class="mono">${c} (${pct}%)</span></div>
                  <div class="bar-row__track"><div class="bar-row__fill" style="width:${pct}%; --tone:${s.tone}"></div></div>
                </div>`;
            }).join("")}
          </div>
          <hr class="acard__divider" />
          <div>
            <h3>Volume Pengajuan per Tenant</h3>
            <p class="acard__sub">6 tenant dengan jumlah pengajuan terbanyak.</p>
          </div>
          <div class="bars">
            ${tenantRows.map(([name, c]) => `
              <div class="bar-row">
                <div class="bar-row__top"><span>${esc(name)}</span><span class="mono">${c} tiket</span></div>
                <div class="bar-row__track"><div class="bar-row__fill" style="width:${Math.round((c / maxTenant) * 100)}%; --tone:var(--green-700)"></div></div>
              </div>`).join("")}
          </div>
        </div>

        <div class="card acard">
          <div>
            <h3>Distribusi per Kategori Unit / Fasilitas</h3>
            <p class="acard__sub">Pengelompokan berdasarkan unit fasilitas kawasan.</p>
          </div>
          <div class="bars">
            ${unitRows.map(([name, c]) => `
              <div class="bar-row">
                <div class="bar-row__top"><span>${esc(name)}</span><span class="mono">${c} tiket</span></div>
                <div class="bar-row__track"><div class="bar-row__fill" style="width:${Math.round((c / maxUnit) * 100)}%; --tone:var(--s3)"></div></div>
              </div>`).join("")}
          </div>
          <hr class="acard__divider" />
          <div>
            <h3>Pantauan Jadwal &amp; SLA</h3>
            <p class="acard__sub">Tiket lewat jadwal atau mendekati tenggat pelaksanaan.</p>
          </div>
          ${slaList.length ? `
            <ul class="priority-list" style="border:1px solid var(--line); border-radius:var(--radius-sm);">
              ${slaList.map(({ t, sla }) => `
                <li class="priority-item" style="padding:10px 12px;">
                  <div class="priority-item__top">
                    <span class="mono" style="font-size:12px; font-weight:600;">${esc(t.id)}</span>
                    <span class="sla-pill ${sla.level === "warn" ? "sla-pill--warn" : ""}">${esc(sla.label)}</span>
                  </div>
                  <div style="font-size:12.5px;">${esc(t.perihal)}</div>
                  <div style="display:flex; justify-content:space-between; align-items:center; font-size:11.5px; color:var(--muted);">
                    <span>Jadwal: ${esc(fmtSched(t))}</span>
                    <button class="linkish" data-open-ticket="${t.id}">Beri Keputusan</button>
                  </div>
                </li>`).join("")}
            </ul>` : `<p class="acard__sub">Seluruh tiket aktif masih berada dalam jadwal dan batas SLA.</p>`}
        </div>
      </div>`;
  }

  /* ---------------- 4. Master Data ---------------- */
  function renderMaster() {
    const pane = $("#pane-master");
    const countTenant = (name) => tickets.filter((t) => t.tenant === name).length;
    const countUnit = (u) => tickets.filter((t) => t.unit.toLowerCase().includes(u.toLowerCase().split(" ")[0]) || t.unit === u).length;

    pane.innerHTML = `
      <div class="master-grid">
        <section class="card mcard">
          <div class="mcard__head">
            <h3>Daftar Tenant Kawasan (${master.tenants.length})</h3>
            <span style="font-size:12px; color:var(--muted)">Tersinkron ke formulir publik</span>
          </div>
          <form class="mcard__add" id="form-add-tenant">
            <input id="inp-new-tenant" type="text" placeholder="Nama PT tenant baru…" required />
            <button type="submit" class="btn btn--dark btn--sm">Tambah</button>
          </form>
          <ul class="mcard__list">
            ${master.tenants.map((t, idx) => `
              <li>
                <span>${esc(t)}</span>
                <span class="mcard__item-meta">
                  <span class="mcard__count">${countTenant(t)} tiket</span>
                  <button type="button" class="files__rm" data-del-tenant="${idx}" title="Hapus tenant" aria-label="Hapus ${esc(t)}">${icon.trash}</button>
                </span>
              </li>`).join("")}
          </ul>
        </section>

        <section class="card mcard">
          <div class="mcard__head">
            <h3>Daftar Unit &amp; Fasilitas (${master.units.length})</h3>
            <span style="font-size:12px; color:var(--muted)">Saran otomatis di form</span>
          </div>
          <form class="mcard__add" id="form-add-unit">
            <input id="inp-new-unit" type="text" placeholder="Nama unit / area maintenance…" required />
            <button type="submit" class="btn btn--dark btn--sm">Tambah</button>
          </form>
          <ul class="mcard__list">
            ${master.units.map((u, idx) => `
              <li>
                <span>${esc(u)}</span>
                <span class="mcard__item-meta">
                  <span class="mcard__count">${countUnit(u)} tiket</span>
                  <button type="button" class="files__rm" data-del-unit="${idx}" title="Hapus unit" aria-label="Hapus ${esc(u)}">${icon.trash}</button>
                </span>
              </li>`).join("")}
          </ul>
        </section>
      </div>`;
  }

  /* ---------------- 5. Pengaturan ---------------- */
  let resetArmed = false;
  function renderSettings() {
    resetArmed = false;
    const pane = $("#pane-settings");
    pane.innerHTML = `
      <div class="settings-grid">
        <form class="card scard" id="form-settings">
          <h3>Parameter SLA &amp; Publikasi Portal</h3>
          <div class="grid-2">
            <div class="field">
              <label for="s-sla-verif">Target SLA Verifikasi Awal (Jam)</label>
              <input id="s-sla-verif" class="mono" type="number" min="1" max="168" value="${settings.slaVerifHours}" />
            </div>
            <div class="field">
              <label for="s-sla-sound">Target SLA Humas &amp; Sounding (Hari)</label>
              <input id="s-sla-sound" class="mono" type="number" min="1" max="30" value="${settings.slaSoundingDays}" />
            </div>
          </div>
          <div class="field">
            <label for="s-hours">Teks Jam Layanan (Bar Atas Portal)</label>
            <input id="s-hours" type="text" value="${esc(settings.serviceHours)}" />
          </div>
          <label class="check-row">
            <input id="s-pub-humas" type="checkbox" ${settings.publishHumasDate ? "checked" : ""} />
            <span>Tampilkan otomatis Tanggal Diterima Humas di halaman Tracking publik tenant</span>
          </label>
          <label class="check-row">
            <input id="s-allow-confirm" type="checkbox" ${settings.allowTenantConfirm ? "checked" : ""} />
            <span>Izinkan tenant mengirim konfirmasi mulai &amp; selesai pekerjaan di halaman Tracking</span>
          </label>
          <div class="scard__actions">
            <button type="button" class="btn btn--outline-red btn--sm" id="btn-reset-demo">Reset Data Demo</button>
            <button type="submit" class="btn btn--primary btn--sm">Simpan Pengaturan</button>
          </div>
        </form>

        <section class="card scard">
          <h3>Ketentuan Sistem &amp; Hak Akses (Single Point of Control)</h3>
          <ol class="policy-list">
            <li><strong>Akses Publik Terbuka:</strong> Formulir pengajuan maintenance dan halaman tracking tiket dapat diakses langsung oleh tenant tanpa perlu login akun.</li>
            <li><strong>Kendali Penuh Tim IMIP:</strong> Seluruh verifikasi, administrasi surat, persetujuan izin, pengiriman surat sounding/izin, dan penutupan tiket dikendalikan terpusat oleh Admin IMIP (<span class="mono">ID: ${esc(getAdminUser() || "enviro")}</span>).</li>
            <li><strong>Wajib Lampiran Surat Tahap 04 &amp; 05:</strong> Proses Sounding Warga mensyaratkan unggah bukti surat sudah dikirim ke warga, dan tahap Diizinkan Maintenance mengirim surat izin resmi langsung ke Tracking tenant.</li>
            <li><strong>Kerahasiaan Catatan Internal:</strong> Kolom <em>Catatan Internal Tim IMIP</em> bersifat rahasia dan tidak pernah ditampilkan pada halaman Tracking publik tenant.</li>
          </ol>
        </section>
      </div>`;
  }

  /* ---------------- Excel (.xls) Export Helper ---------------- */
  function exportTicketsExcel(list, prefix = "Monitoring_Maintenance_IMIP") {
    const headers = [
      "No.", "Nomor Tiket", "Nama Tenant Pelapor", "Nomor Surat",
      "Perihal", "Unit Maintenance", "Jadwal Maintenance", "Durasi (Hari)",
      "Status Jadwal", "Tahap Alur", "Keputusan", "Nomor Izin",
      "Bukti Surat Warga", "Surat Izin ke Tenant", "Keterangan",
    ];
    const rowsHtml = list.map((t, i) => {
      const ov = isOverdueSchedule(t);
      const cells = [
        i + 1, t.id, t.tenant, t.noSurat,
        t.perihal, t.unit, fmtSched(t), getDurationDays(t),
        ov ? `Lewat Jadwal (${overdueDays(t)} hari)` : "Sesuai Jadwal",
        `${String(t.stage).padStart(2, "0")}. ${stageOf(t.stage).name}`,
        t.decision === "diterima" ? "Diterima" : t.decision === "ditolak" ? "Ditolak" : "Menunggu Keputusan",
        t.izin || "-",
        t.soundingFiles.map((f) => f.name).join("; ") || "-",
        t.permitFiles.map((f) => f.name).join("; ") || "-",
        t.catatanPublik || "",
      ];
      return `<tr>${cells.map((c) => `<td>${esc(c)}</td>`).join("")}</tr>`;
    }).join("");

    const doc = `<!DOCTYPE html><html><head><meta charset="utf-8" /></head><body>
      <table border="1">
        <thead><tr>${headers.map((hTitle) => `<th>${esc(hTitle)}</th>`).join("")}</tr></thead>
        <tbody>${rowsHtml}</tbody>
      </table></body></html>`;

    const blob = new Blob(["\uFEFF" + doc], { type: "application/vnd.ms-excel;charset=utf-8;" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${prefix}_${today()}.xls`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(a.href);
    toast(`File Excel (.xls) diunduh (${list.length} tiket).`);
  }

  /* ---------------- Admin Body Event Delegation ---------------- */
  const adminBody = $("#admin-body");

  adminBody.addEventListener("input", (e) => {
    if (e.target.id === "mon-search") {
      monQuery = e.target.value;
      renderMonitoringResults();
    }
  });

  adminBody.addEventListener("change", (e) => {
    if (e.target.id === "mon-tenant") { monTenant = e.target.value; renderMonitoringResults(); }
    else if (e.target.id === "mon-decision") { monDecision = e.target.value; renderMonitoringResults(); }
  });

  adminBody.addEventListener("click", (e) => {
    if (e.target.closest("#btn-notif")) {
      const pop = $("#notif-pop");
      const btn = $("#btn-notif");
      pop.hidden = !pop.hidden;
      btn.setAttribute("aria-expanded", String(!pop.hidden));
      return;
    }

    const notifItem = e.target.closest("[data-notif-open]");
    if (notifItem) {
      const pop = $("#notif-pop");
      if (pop) pop.hidden = true;
      openTicketModal(notifItem.dataset.notifOpen);
      return;
    }

    const jump = e.target.closest("[data-jump-stage]");
    if (jump) {
      monStage = jump.dataset.jumpStage;
      monDecision = "all";
      monTenant = "all";
      monQuery = "";
      setAdminTab("monitoring");
      return;
    }

    const stChip = e.target.closest("#mon-chips [data-stage]");
    if (stChip) { monStage = stChip.dataset.stage; renderMonitoringResults(); return; }

    const modeBtn = e.target.closest("[data-mode]");
    if (modeBtn) {
      monMode = modeBtn.dataset.mode;
      $$(".mode-switch button").forEach((b) => b.classList.toggle("is-active", b.dataset.mode === monMode));
      renderMonitoringResults();
      return;
    }

    const openBtn = e.target.closest("[data-open-ticket]");
    if (openBtn) { openTicketModal(openBtn.dataset.openTicket); return; }

    const prevBtn = e.target.closest("[data-preview-track]");
    if (prevBtn) {
      setView("tracking");
      $("#f-ticket").value = prevBtn.dataset.previewTrack;
      showTicket(prevBtn.dataset.previewTrack);
      return;
    }

    if (e.target.closest("#btn-export-xls")) { exportTicketsExcel(getFilteredTickets()); return; }
    if (e.target.closest("#btn-analytics-xls")) { exportTicketsExcel(tickets, "Rekap_Analitik_IMIP"); return; }
    if (e.target.closest("#btn-analytics-print")) { window.print(); return; }

    if (e.target.closest("#btn-admin-new")) {
      $("#ac-tglsurat").value = today();
      $("#ac-mulai").min = today();
      openModal("#modal-admin-create");
      return;
    }

    const delT = e.target.closest("[data-del-tenant]");
    if (delT) {
      if (master.tenants.length <= 1) { toast("Minimal harus ada 1 tenant aktif."); return; }
      const removed = master.tenants.splice(+delT.dataset.delTenant, 1)[0];
      saveMaster();
      populateFormMasterLists();
      renderMaster();
      toast(`Tenant “${removed}” dihapus.`);
      return;
    }

    const delU = e.target.closest("[data-del-unit]");
    if (delU) {
      if (master.units.length <= 1) { toast("Minimal harus ada 1 unit terdaftar."); return; }
      const removed = master.units.splice(+delU.dataset.delUnit, 1)[0];
      saveMaster();
      populateFormMasterLists();
      renderMaster();
      toast(`Unit “${removed}” dihapus.`);
      return;
    }

    if (e.target.id === "btn-reset-demo") {
      if (!resetArmed) {
        resetArmed = true;
        e.target.textContent = "Klik lagi untuk konfirmasi reset";
        return;
      }
      tickets = structuredClone(SEED).map(normalizeTicket);
      master = { tenants: [...DEFAULT_TENANTS], units: [...DEFAULT_UNITS] };
      settings = { ...DEFAULT_SETTINGS };
      saveTickets(); saveMaster(); saveSettings();
      populateFormMasterLists();
      syncSettingsUI();
      renderSettings();
      toast("Data tiket, master data, dan pengaturan dikembalikan ke data demo awal.");
    }
  });

  adminBody.addEventListener("submit", (e) => {
    if (e.target.id === "form-add-tenant") {
      e.preventDefault();
      const val = $("#inp-new-tenant").value.trim();
      if (!val) return;
      if (master.tenants.some((x) => x.toLowerCase() === val.toLowerCase())) { toast("Tenant sudah terdaftar."); return; }
      master.tenants.push(val);
      saveMaster();
      populateFormMasterLists();
      renderMaster();
      toast(`Tenant “${val}” ditambahkan.`);
    } else if (e.target.id === "form-add-unit") {
      e.preventDefault();
      const val = $("#inp-new-unit").value.trim();
      if (!val) return;
      if (master.units.some((x) => x.toLowerCase() === val.toLowerCase())) { toast("Unit sudah terdaftar."); return; }
      master.units.push(val);
      saveMaster();
      populateFormMasterLists();
      renderMaster();
      toast(`Unit “${val}” ditambahkan.`);
    } else if (e.target.id === "form-settings") {
      e.preventDefault();
      settings.slaVerifHours = Math.max(1, +$("#s-sla-verif").value || 24);
      settings.slaSoundingDays = Math.max(1, +$("#s-sla-sound").value || 2);
      settings.serviceHours = $("#s-hours").value.trim() || DEFAULT_SETTINGS.serviceHours;
      settings.publishHumasDate = $("#s-pub-humas").checked;
      settings.allowTenantConfirm = $("#s-allow-confirm").checked;
      saveSettings();
      syncSettingsUI();
      toast("Pengaturan sistem disimpan.");
    }
  });

  /* =========================================================
     Ticket Decision Modal (#modal-ticket)
     ========================================================= */
  let editingTicketId = null;
  let modalDecision = "menunggu";
  let draftSoundingFiles = [];
  let draftPermitFiles = [];

  $("#m-stage").innerHTML = STAGES.map((s) =>
    `<option value="${s.n}">${String(s.n).padStart(2, "0")}. ${esc(s.name)}</option>`
  ).join("");

  function renderModalDocList(listEl, items, kind) {
    listEl.innerHTML = items.map((f, i) => `
      <li>
        <span class="files__ext">${esc(f.name.split(".").pop())}</span>
        <button type="button" class="linkish files__name" style="text-align:left; text-decoration:none; color:var(--ink);" data-preview-doc="${kind}:${i}">${esc(f.name)}</button>
        <span class="files__size">${fmtSize(f.size)}</span>
        <button type="button" class="files__rm" data-rm-doc="${kind}:${i}" aria-label="Hapus ${esc(f.name)}">
          <svg class="ico" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>
        </button>
      </li>`).join("");
  }

  function syncModalDecisionUI(t) {
    $$(".dec-btn", $("#modal-ticket")).forEach((b) => {
      b.classList.toggle("is-active", b.dataset.dec === modalDecision);
    });
    const activeStage = +$("#m-stage").value || t.stage;
    $("#box-sounding-doc").hidden = activeStage !== 4;
    $("#box-permit-doc").hidden = activeStage !== 5;
    $("#wrap-advance-running").hidden = !(activeStage === 5 && modalDecision === "diterima");
    $("#m-doc-error").hidden = true;
  }

  function openTicketModal(id, presetDecision) {
    const t = findTicket(id);
    if (!t) return;
    editingTicketId = t.id;
    modalDecision = presetDecision || t.decision;
    draftSoundingFiles = structuredClone(t.soundingFiles || []);
    draftPermitFiles = structuredClone(t.permitFiles || []);

    const st = stageOf(t.stage);
    const ov = isOverdueSchedule(t);
    $("#tk-modal-meta").textContent = `${t.id} · Status: ${st.name.toUpperCase()} · Panel: ${st.panel}`;
    $("#m-stage-hint").textContent = `Status otomatis mengikuti keputusan panel: ${st.name.toUpperCase()}`;

    const attChips = [
      ...t.files.map((f, idx) => `<button type="button" class="att-chip" data-att="files:${idx}">📎 ${esc(f.name)}</button>`),
      ...(t.stage !== 4 ? t.soundingFiles.map((f, idx) => `<button type="button" class="att-chip" data-att="sounding:${idx}">📄 Bukti Warga: ${esc(f.name)}</button>`) : []),
      ...(t.stage !== 5 ? t.permitFiles.map((f, idx) => `<button type="button" class="att-chip" data-att="permit:${idx}">📜 Surat Izin: ${esc(f.name)}</button>`) : []),
    ];
    const fileHtml = attChips.length ? `<div class="tk-context__files">${attChips.join("")}</div>` : "";

    $("#tk-modal-context").innerHTML = `
      <div class="tk-context__top">
        <span>${esc(t.tenant)}</span>
        <span class="mono" style="font-size:12px; color:var(--muted);">No. Surat: ${esc(t.noSurat)}</span>
      </div>
      <div>${esc(t.perihal)}</div>
      <div style="font-size:12.5px; color:var(--muted);">Unit: <strong>${esc(t.unit)}</strong></div>
      <div class="sched-pill ${ov ? "is-overdue" : ""}">
        ${icon.cal}
        <span>Jadwal Pelaksanaan Maintenance: ${esc(fmtSched(t))} (${getDurationDays(t)} Hari)${ov ? ` · Lewat ${overdueDays(t)} hari` : ""}</span>
      </div>
      ${t.laporan ? `<div style="font-size:12px; color:var(--green-800);">Laporan tenant: “${esc(t.laporan)}”</div>` : ""}
      ${fileHtml}`;

    $("#m-stage").value = String(t.stage);
    $("#m-progress").value = t.progress ?? 0;
    $("#m-izin").value = t.izin || (t.stage === 5 ? genPermitNo() : "");
    $("#m-catatan-izin").value = t.catatanIzin || "";
    $("#m-catatan-publik").value = ""; // tidak terisi otomatis sesuai referensi
    if (t.catatanPublik) {
      $("#m-prev-note").hidden = false;
      $("#m-prev-note").textContent = `Keterangan sebelumnya: ${t.catatanPublik}`;
    } else {
      $("#m-prev-note").hidden = true;
    }
    $("#m-catatan-internal").value = t.catatanInternal || "";
    $("#m-advance-running").checked = t.stage === 5 && t.permitSent;
    $("#m-advanced-details").open = false;

    renderModalDocList($("#m-sounding-list"), draftSoundingFiles, "sounding");
    renderModalDocList($("#m-permit-list"), draftPermitFiles, "permit");
    syncModalDecisionUI(t);

    $("#m-hist-count").textContent = t.history.length;
    $("#m-hist-list").innerHTML = [...t.history].reverse().map((x) => `
      <li>
        <div style="display:flex; justify-content:space-between; gap:8px;">
          <strong>${esc(stageOf(x.stage).name)}</strong>
          <span class="mono">${fmtStamp(x.at)}</span>
        </div>
        <span>${esc(x.note)}</span>
      </li>`).join("");

    openModal("#modal-ticket");
    if (presetDecision === "ditolak") setTimeout(() => $("#m-catatan-publik").focus({ preventScroll: true }), 60);
  }

  $("#m-sounding-file").addEventListener("change", async (e) => {
    const picked = await Promise.all([...e.target.files].map(readFileEntry));
    picked.forEach((f) => {
      if (!draftSoundingFiles.some((x) => x.name === f.name && x.size === f.size)) draftSoundingFiles.push(f);
    });
    e.target.value = "";
    renderModalDocList($("#m-sounding-list"), draftSoundingFiles, "sounding");
    $("#m-doc-error").hidden = true;
  });

  $("#m-permit-file").addEventListener("change", async (e) => {
    const picked = await Promise.all([...e.target.files].map(readFileEntry));
    picked.forEach((f) => {
      if (!draftPermitFiles.some((x) => x.name === f.name && x.size === f.size)) draftPermitFiles.push(f);
    });
    e.target.value = "";
    renderModalDocList($("#m-permit-list"), draftPermitFiles, "permit");
    $("#m-doc-error").hidden = true;
  });

  $("#m-stage").addEventListener("change", () => {
    const t = findTicket(editingTicketId);
    if (t) syncModalDecisionUI(t);
  });

  $("#modal-ticket").addEventListener("click", (e) => {
    const t = findTicket(editingTicketId);
    const dec = e.target.closest("[data-dec]");
    if (dec && t) {
      modalDecision = dec.dataset.dec;
      if (modalDecision === "diterima" && +$("#m-stage").value >= 5 && !$("#m-izin").value.trim()) {
        $("#m-izin").value = genPermitNo();
      }
      syncModalDecisionUI(t);
      if (modalDecision === "ditolak") $("#m-catatan-publik").focus({ preventScroll: true });
      return;
    }

    const rmDoc = e.target.closest("[data-rm-doc]");
    if (rmDoc) {
      const [kind, idx] = rmDoc.dataset.rmDoc.split(":");
      if (kind === "sounding") {
        draftSoundingFiles.splice(+idx, 1);
        renderModalDocList($("#m-sounding-list"), draftSoundingFiles, "sounding");
      } else {
        draftPermitFiles.splice(+idx, 1);
        renderModalDocList($("#m-permit-list"), draftPermitFiles, "permit");
      }
      return;
    }

    const prevDoc = e.target.closest("[data-preview-doc]");
    if (prevDoc) {
      const [kind, idx] = prevDoc.dataset.previewDoc.split(":");
      const item = kind === "sounding" ? draftSoundingFiles[+idx] : draftPermitFiles[+idx];
      if (item) downloadFileItem(item, `${editingTicketId} — Dokumen ${kind}`);
      return;
    }

    const att = e.target.closest("[data-att]");
    if (att && t) {
      const [kind, idx] = att.dataset.att.split(":");
      const list = kind === "sounding" ? t.soundingFiles : kind === "permit" ? t.permitFiles : t.files;
      const item = list[+idx];
      if (item) downloadFileItem(item, `${t.id} — Lampiran (${kind})`);
      return;
    }

    if (e.target.id === "btn-gen-izin") { $("#m-izin").value = genPermitNo(); return; }
    if (e.target.id === "btn-modal-track") {
      const id = editingTicketId;
      closeModal($("#modal-ticket"));
      setView("tracking");
      $("#f-ticket").value = id;
      showTicket(id);
    }
  });

  $("#form-ticket-control").addEventListener("submit", (e) => {
    e.preventDefault();
    const t = findTicket(editingTicketId);
    if (!t) return;

    const currentStage = t.stage;
    const overrideStage = +$("#m-stage").value;
    const remark = $("#m-catatan-publik").value.trim();
    const docErr = $("#m-doc-error");
    const docErrText = $("#m-doc-error-text");

    if (modalDecision === "ditolak" && !remark) {
      docErrText.textContent = "Mohon isi alasan penolakan pada kolom Keterangan Pemeriksa.";
      docErr.hidden = false;
      $("#m-catatan-publik").focus({ preventScroll: true });
      return;
    }

    // Validasi wajib upload file pada proses Sounding Warga (Tahap 4) & Diizinkan Maintenance (Tahap 5)
    if (modalDecision === "diterima") {
      if (overrideStage === 4 && draftSoundingFiles.length === 0) {
        docErrText.textContent = "Pada proses Sounding Warga, wajib mengunggah file bukti surat sudah dikirim ke warga terlebih dahulu.";
        docErr.hidden = false;
        return;
      }
      if (overrideStage === 5 && draftPermitFiles.length === 0) {
        docErrText.textContent = "Pada tahap Diizinkan Maintenance, wajib mengunggah file Surat Izin Maintenance yang akan dikirim ke tenant.";
        docErr.hidden = false;
        return;
      }
    }

    const stamp = nowWita();
    const d = stamp.slice(0, 10);

    t.soundingFiles = draftSoundingFiles;
    t.permitFiles = draftPermitFiles;
    if (draftPermitFiles.length > 0) t.permitSent = true;
    t.izin = $("#m-izin").value.trim();
    t.catatanIzin = $("#m-catatan-izin").value.trim();
    t.catatanInternal = $("#m-catatan-internal").value.trim();
    t.progress = Math.max(0, Math.min(100, +$("#m-progress").value || 0));

    let nextStage = overrideStage;
    let nextDecision = modalDecision;
    let logNote = remark;

    if (modalDecision === "ditolak") {
      nextDecision = "ditolak";
      t.catatanPublik = remark;
      logNote = `Keputusan: Ditolak. ${remark}`;
    } else if (modalDecision === "menunggu") {
      nextDecision = "menunggu";
      if (remark) t.catatanPublik = remark;
      logNote = remark || `Status dipertahankan Menunggu di tahap ${stageOf(nextStage).name}.`;
    } else if (modalDecision === "diterima") {
      if (overrideStage === currentStage) {
        // Alur otomatis sesuai panel tahap
        if (currentStage === 1) {
          nextStage = 2; nextDecision = "menunggu"; t.tglImip = t.tglImip || d;
          logNote = remark || "Pengajuan diverifikasi & diteruskan ke Proses Administrasi.";
        } else if (currentStage === 2) {
          nextStage = 3; nextDecision = "menunggu"; t.tglHumas = t.tglHumas || d;
          logNote = remark || "Administrasi lengkap & surat diteruskan ke Humas.";
        } else if (currentStage === 3) {
          nextStage = 4; nextDecision = "menunggu";
          logNote = remark || "Surat diterima Humas & masuk tahap Sounding Warga.";
        } else if (currentStage === 4) {
          nextStage = 5; nextDecision = "diterima"; t.tglWarga = t.tglWarga || d;
          t.izin = t.izin || genPermitNo();
          t.catatanIzin = t.catatanIzin || "Patuhi ketentuan K3 dan jam kerja yang berlaku.";
          const fileNames = draftSoundingFiles.map((f) => f.name).join(", ");
          logNote = remark || `Bukti surat ke warga terlampir (${fileNames}). Tiket diizinkan oleh Tim IMIP.`;
        } else if (currentStage === 5) {
          nextDecision = "diterima";
          t.izin = t.izin || genPermitNo();
          t.permitSent = true;
          const fileNames = draftPermitFiles.map((f) => f.name).join(", ");
          if ($("#m-advance-running").checked) {
            nextStage = 6;
            t.progress = Math.max(t.progress || 0, 10);
            logNote = remark || `Surat izin (${fileNames}) dikirim ke tenant & status diubah ke Sedang Maintenance.`;
          } else {
            nextStage = 5;
            logNote = remark || `Surat izin resmi (${fileNames}) dikirim ke tenant melalui portal Tracking.`;
          }
        } else if (currentStage === 6) {
          nextStage = 7; nextDecision = "diterima"; t.progress = 100;
          logNote = remark || "Pelaksanaan maintenance diverifikasi selesai & tiket ditutup.";
        } else {
          nextDecision = "diterima";
          logNote = remark || "Keputusan tiket diperbarui.";
        }
      } else {
        // Override manual lewat dropdown lanjutan
        nextDecision = overrideStage >= 5 ? "diterima" : "menunggu";
        if (overrideStage >= 2 && !t.tglImip) t.tglImip = d;
        if (overrideStage >= 3 && !t.tglHumas) t.tglHumas = d;
        if (overrideStage >= 5) {
          t.tglWarga = t.tglWarga || d;
          t.izin = t.izin || genPermitNo();
        }
        if (overrideStage === 7) t.progress = 100;
        logNote = remark || `Tahap diubah manual ke ${stageOf(overrideStage).name}.`;
      }
      t.catatanPublik = logNote;
    }

    t.stage = nextStage;
    t.decision = nextDecision;
    t.history.push({ stage: nextStage, at: stamp, note: logNote });

    saveTickets();
    closeModal($("#modal-ticket"));
    renderAdmin();
    toast(`Keputusan ${t.id} disimpan (${stageOf(t.stage).name}).`);
  });

  /* ---------------- Admin Quick Create Ticket ---------------- */
  $("#form-admin-create").addEventListener("submit", (e) => {
    e.preventDefault();
    const noSurat = $("#ac-nosurat").value.trim();
    const perihal = $("#ac-perihal").value.trim();
    const unit = $("#ac-unit").value.trim();
    const mulai = $("#ac-mulai").value;
    if (!noSurat || !perihal || !unit || !mulai) {
      toast("Lengkapi semua kolom bertanda wajib.");
      return;
    }
    const id = nextTicketId();
    const stamp = nowWita();
    const d = stamp.slice(0, 10);
    const st = +$("#ac-stage").value || 2;
    const hist = [{ stage: 1, at: stamp, note: `Dicatat oleh admin (${getAdminUser() || "IMIP"}) dari pengajuan surat.` }];
    if (st === 2) hist.push({ stage: 2, at: stamp, note: STAGE_NOTES[2] });

    tickets.push(normalizeTicket({
      id,
      noSurat,
      tglSurat: $("#ac-tglsurat").value || d,
      tenant: $("#ac-tenant").value,
      perihal,
      unit,
      mulai,
      selesai: $("#ac-selesai").value,
      files: [], soundingFiles: [], permitFiles: [], permitSent: false,
      stage: st,
      decision: "menunggu",
      tglImip: st >= 2 ? d : "",
      tglHumas: "",
      tglWarga: "",
      progress: 0,
      laporan: "",
      catatanPublik: STAGE_NOTES[st],
      catatanInternal: "",
      history: hist,
    }));
    saveTickets();
    e.target.reset();
    closeModal($("#modal-admin-create"));
    monStage = "all";
    renderAdmin();
    toast(`Tiket ${id} berhasil dibuat.`);
  });

  /* ---------------- Init ---------------- */
  syncAdminButton();
  const initial = location.hash.replace("#", "");
  setView(["ajukan", "tracking", "admin"].includes(initial) && (initial !== "admin" || isAdmin()) ? initial : "ajukan", { scroll: false });
})();
