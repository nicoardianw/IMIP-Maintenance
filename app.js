/* =========================================================
   IMIP — Portal Maintenance Tenant
   Data disimpan di localStorage (demo tanpa backend).
   ========================================================= */
(() => {
  "use strict";

  const STORE_KEY = "imip-mnt-tickets-v4";
  const LEGACY_KEYS = ["imip-mnt-tickets-v3", "imip-mnt-tickets-v2", "imip-mnt-tickets-v1"];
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

  /* ---------------- Seed data (nomor reset tiap bulan) ---------------- */
  const h = (stage, at, note) => ({ stage, at, note: note || STAGE_NOTES[stage] });
  const SEED = [
    {
      id: "IMIP-MNT-2026-11-0001", noSurat: "001/BNSI-MNT/XI/2026", tglSurat: "2026-11-08",
      tenant: DEFAULT_TENANTS[9], perihal: "Penggantian Trafo Gardu Induk 150kV Line 2",
      unit: "Jaringan Transmisi & Gardu Induk 150kV", mulai: "2026-11-22", selesai: "2026-11-25",
      files: [{ name: "Surat_001_BNSI.pdf", size: 194000 }],
      soundingFiles: [{ name: "Bukti_Sounding_BNSI.pdf", size: 140000, uploadedAt: "2026-11-13 10:00" }],
      permitFiles: [{ name: "Surat_Izin_Maintenance_0001_BNSI.pdf", size: 215000, uploadedAt: "2026-11-16 15:45" }],
      permitSent: true,
      stage: 7, decision: "diterima", tglImip: "2026-11-09", tglHumas: "2026-11-10", tglWarga: "2026-11-13",
      izin: "IZIN-MNT/IMIP-OPS/2026/XI/0001", catatanIzin: "",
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
      id: "IMIP-MNT-2026-11-0002", noSurat: "002/ITSS-MNT/XI/2026", tglSurat: "2026-11-18",
      tenant: DEFAULT_TENANTS[2], perihal: "Overhaul Electrostatic Precipitator (ESP) Line 3 & Pembersihan Ducting",
      unit: "Dust Collector & Electrostatic Precipitator (ESP)", mulai: "2026-11-26", selesai: "2026-11-29",
      files: [{ name: "Surat_Permohonan_002.pdf", size: 245760 }, { name: "JSA_ESP_Line3.pdf", size: 412000 }],
      soundingFiles: [{ name: "Bukti_Surat_Sounding_Fatufia.pdf", size: 192400, uploadedAt: "2026-11-23 14:15" }],
      permitFiles: [], permitSent: false,
      stage: 5, decision: "diterima", tglImip: "2026-11-19", tglHumas: "2026-11-20", tglWarga: "2026-11-23",
      izin: "IZIN-MNT/IMIP-OPS/2026/XI/0002", catatanIzin: "Wajib mematuhi batas waktu blow-off pukul 10.00–14.00 WITA.",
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
      id: "IMIP-MNT-2026-11-0003", noSurat: "003/GCNS-MNT/XI/2026", tglSurat: "2026-11-21",
      tenant: DEFAULT_TENANTS[1], perihal: "Penggantian Refractory Rotary Kiln No. 4",
      unit: "Smelter Rotary Kiln–Electric Furnace (RKEF)", mulai: "2026-11-28", selesai: "2026-12-01",
      files: [{ name: "Surat_003_GCNS.pdf", size: 185000 }],
      soundingFiles: [], permitFiles: [], permitSent: false,
      stage: 4, decision: "menunggu", tglImip: "2026-11-22", tglHumas: "2026-11-24", tglWarga: "",
      izin: "", catatanIzin: "",
      catatanPublik: "Tim IMIP memantau proses sosialisasi jadwal shutdown kiln ke warga sekitar.",
      catatanInternal: "Menunggu file bukti surat sounding Labota dari Humas.",
      progress: 0, laporan: "",
      history: [h(1, "2026-11-21 08:05"), h(2, "2026-11-22 09:50"), h(3, "2026-11-24 11:15"), h(4, "2026-11-25 14:00")],
    },
    {
      id: "IMIP-MNT-2026-11-0004", noSurat: "004/SMI-MNT/XI/2026", tglSurat: "2026-11-24",
      tenant: DEFAULT_TENANTS[0], perihal: "Perbaikan Cerobong CDKF 2 & Uji Emisi",
      unit: "PLTU & Power Plant Area", mulai: "2026-12-03", selesai: "2026-12-06",
      files: [{ name: "Surat_004_SMI.pdf", size: 205000 }],
      soundingFiles: [{ name: "Berita_Acara_Sounding_SMI.pdf", size: 165000, uploadedAt: "2026-11-28 15:00" }],
      permitFiles: [{ name: "Surat_Izin_Maintenance_0003_SMI.pdf", size: 224000, uploadedAt: "2026-11-30 16:00" }],
      permitSent: true,
      stage: 6, decision: "diterima", tglImip: "2026-11-25", tglHumas: "2026-11-26", tglWarga: "2026-11-28",
      izin: "IZIN-MNT/IMIP-OPS/2026/XI/0003", catatanIzin: "Pekerjaan di ketinggian wajib didampingi pengawas K3 IMIP.",
      catatanPublik: "Surat izin telah dikirim; pekerjaan berjalan di lapangan dengan pengawasan K3.",
      catatanInternal: "Inspeksi scaffolding harian lolos; progres pembongkaran casing 65%.",
      progress: 65, laporan: "",
      history: [
        h(1, "2026-11-24 08:30"), h(2, "2026-11-25 09:00"), h(3, "2026-11-26 10:20"),
        h(4, "2026-11-28 08:15"), h(5, "2026-11-30 16:00"), h(6, "2026-12-03 07:30"),
      ],
    },
    {
      id: "IMIP-MNT-2026-11-0005", noSurat: "005/QMB-MNT/XI/2026", tglSurat: "2026-11-26",
      tenant: DEFAULT_TENANTS[6], perihal: "Shutdown Terjadwal Instalasi Pengolahan Limbah (WWTP)",
      unit: "Instalasi Pengolahan Air & Limbah (WWTP)", mulai: "2026-12-02", selesai: "2026-12-03",
      files: [{ name: "Surat_005_QMB.pdf", size: 178000 }],
      soundingFiles: [], permitFiles: [], permitSent: false,
      stage: 4, decision: "menunggu", tglImip: "2026-11-27", tglHumas: "2026-11-28", tglWarga: "",
      izin: "", catatanIzin: "",
      catatanPublik: "Koordinasi dan sosialisasi pengendalian bau/limbah ke warga sekitar berlangsung.",
      catatanInternal: "Perlu monitoring pH outlet selama bypass sementara di kolam B.",
      progress: 0, laporan: "",
      history: [h(1, "2026-11-26 11:00"), h(2, "2026-11-27 10:15"), h(3, "2026-11-28 14:30"), h(4, "2026-11-29 09:00")],
    },
    {
      id: "IMIP-MNT-2026-11-0006", noSurat: "006/DSI-MNT/XI/2026", tglSurat: "2026-11-30",
      tenant: DEFAULT_TENANTS[7], perihal: "Pemeliharaan Cerobong Sinter Plant Unit 2",
      unit: "Dust Collector & Electrostatic Precipitator (ESP)", mulai: "2026-12-09", selesai: "2026-12-11",
      files: [{ name: "Surat_006_DSI.pdf", size: 210000 }, { name: "Gambar_Stack.png", size: 145000 }],
      soundingFiles: [], permitFiles: [], permitSent: false,
      stage: 3, decision: "menunggu", tglImip: "2026-12-01", tglHumas: "2026-12-02", tglWarga: "",
      izin: "", catatanIzin: "",
      catatanPublik: "Surat telah diterima Humas, dijadwalkan untuk sounding warga.",
      catatanInternal: "Jadwal sounding disatukan dengan info kegiatan desa.",
      progress: 0, laporan: "",
      history: [h(1, "2026-11-30 13:30"), h(2, "2026-12-01 09:10"), h(3, "2026-12-02 10:45")],
    },
    {
      id: "IMIP-MNT-2026-12-0001", noSurat: "001/HML-MNT/XII/2026", tglSurat: "2026-12-01",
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
    {
      id: "IMIP-MNT-2026-12-0002", noSurat: "002/IRNC-MNT/XII/2026", tglSurat: "2026-12-02",
      tenant: DEFAULT_TENANTS[3], perihal: "Perbaikan Conveyor Belt Raw Material Handling BC-07",
      unit: "Conveyor Belt & Ore Hauling Corridor", mulai: "2026-12-08", selesai: "2026-12-10",
      files: [{ name: "Surat_002_IRNC.pdf", size: 142000 }],
      soundingFiles: [], permitFiles: [], permitSent: false,
      stage: 2, decision: "menunggu", tglImip: "2026-12-03", tglHumas: "", tglWarga: "",
      izin: "", catatanIzin: "",
      catatanPublik: "Kelengkapan surat sedang diperiksa sebelum diteruskan ke Humas.",
      catatanInternal: "JSA pekerjaan pengelasan sudah terlampir, menunggu tanda tangan koordinator area.",
      progress: 0, laporan: "",
      history: [h(1, "2026-12-02 10:20"), h(2, "2026-12-03 08:55")],
    },
    {
      id: "IMIP-MNT-2026-12-0003", noSurat: "003/HYNC-MNT/XII/2026", tglSurat: "2026-12-03",
      tenant: DEFAULT_TENANTS[5], perihal: "Inspeksi & Penggantian Valve Autoclave HPAL Train B",
      unit: "High Pressure Acid Leach (HPAL) Pipeline", mulai: "2026-12-10", selesai: "2026-12-12",
      files: [{ name: "Surat_003_HYNC.pdf", size: 164000 }, { name: "PFD_Train_B.pdf", size: 320000 }],
      soundingFiles: [], permitFiles: [], permitSent: false,
      stage: 1, decision: "menunggu", tglImip: "", tglHumas: "", tglWarga: "",
      izin: "", catatanIzin: "",
      catatanPublik: "Pengajuan baru diterima di sistem, menunggu verifikasi awal Tim IMIP.",
      catatanInternal: "",
      progress: 0, laporan: "",
      history: [h(1, "2026-12-03 16:42")],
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
    if (typeof renderHeaderNotifications === "function") renderHeaderNotifications();
  };
  const saveMaster = () => localStorage.setItem(MASTER_KEY, JSON.stringify(master));
  const saveSettings = () => localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  const findTicket = (id) => tickets.find((t) => t.id === String(id || "").trim().toUpperCase());

  /* ---------------- Utilities ---------------- */
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
  const MONTHS_FULL = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
  const DAYS_FULL = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
  const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];

  const parseYmd = (d) => {
    if (!d) return null;
    const [y, m, day] = String(d).slice(0, 10).split("-").map(Number);
    if (!y || !m || !day) return null;
    return { y, m, day };
  };
  const fmtDate = (d) => {
    const p = parseYmd(d);
    if (!p) return "—";
    return `${p.day} ${MONTHS[p.m - 1]} ${p.y}`;
  };
  const fmtDateFull = (d) => {
    const p = parseYmd(d);
    if (!p) return "—";
    const dt = new Date(Date.UTC(p.y, p.m - 1, p.day));
    return `${DAYS_FULL[dt.getUTCDay()]}, ${p.day} ${MONTHS_FULL[p.m - 1]} ${p.y}`;
  };
  const fmtRange = (start, end) => {
    const a = parseYmd(start);
    if (!a) return "—";
    const b = parseYmd(end);
    if (!b || (a.y === b.y && a.m === b.m && a.day === b.day)) {
      return `${a.day} ${MONTHS[a.m - 1]} ${a.y}`;
    }
    if (a.y === b.y && a.m === b.m) {
      return `${a.day}–${b.day} ${MONTHS[a.m - 1]} ${a.y}`;
    }
    if (a.y === b.y) {
      return `${a.day} ${MONTHS[a.m - 1]} – ${b.day} ${MONTHS[b.m - 1]} ${a.y}`;
    }
    return `${a.day} ${MONTHS[a.m - 1]} ${a.y} – ${b.day} ${MONTHS[b.m - 1]} ${b.y}`;
  };
  const fmtMonthYear = (ym) => {
    if (!ym || ym.length < 7) return "—";
    const [y, m] = ym.split("-");
    return `${MONTHS_FULL[+m - 1] || m} ${y}`;
  };
  const fmtStamp = (s) => (s ? `${fmtDate(s)} · ${s.slice(11, 16)} WITA` : "—");
  const fmtSize = (b) => (!b ? "" : b > 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);
  const shiftMonth = (ym, delta) => {
    const [y, m] = ym.split("-").map(Number);
    const dt = new Date(Date.UTC(y, m - 1 + delta, 1));
    return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, "0")}`;
  };
  const toIsoDate = (y, m, d) => `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;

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

  // Jadwal Maintenance helpers (format seragam Indonesia untuk UI, ISO khusus ekspor Excel)
  const endDateOf = (t) => (t.selesai || t.mulai || "").slice(0, 10);
  const isOverdueSchedule = (t) => {
    const end = endDateOf(t);
    return !!(end && end < today() && t.stage < 7 && t.decision !== "ditolak");
  };
  const overdueDays = (t) => Math.max(1, daysBetween(endDateOf(t), today()));
  const getDurationDays = (t) => (t.selesai && t.mulai && t.selesai >= t.mulai ? daysBetween(t.mulai, t.selesai) + 1 : 1);
  const fmtSched = (t) => fmtRange(t.mulai, t.selesai);
  const fmtSchedIso = (t) => (t.selesai && t.selesai !== t.mulai ? `${t.mulai} s/d ${t.selesai}` : (t.mulai || "—"));

  const stageOf = (n) => STAGES[Math.max(0, Math.min(6, n - 1))];
  const statusTag = (n) => `<span class="status-tag" style="--tone:${stageOf(n).tone}">${esc(stageOf(n).name)}</span>`;
  const decBadge = (d) => {
    if (d === "diterima") return `<span class="dec-pill dec-pill--ok">✓ Diterima</span>`;
    if (d === "ditolak") return `<span class="dec-pill dec-pill--bad">✕ Ditolak</span>`;
    return `<span class="dec-pill dec-pill--wait">◷ Menunggu Keputusan</span>`;
  };

  const ticketDateOf = (t) => (t.tglSurat || (t.history[0] && t.history[0].at) || today()).slice(0, 10);
  const ticketMonthOf = (t) => ticketDateOf(t).slice(0, 7);
  const ticketIdParts = (t) => {
    const m = String(t.id || "").match(/^IMIP-MNT-(\d{4})-(\d{2})-(\d+)$/i);
    if (m) {
      return {
        ym: `${m[1]}-${m[2]}`,
        year: m[1],
        month: m[2],
        seq: parseInt(m[3], 10) || 0,
        seqStr: m[3].padStart(4, "0"),
      };
    }
    const ym = ticketMonthOf(t);
    const [year = "", month = ""] = ym.split("-");
    return { ym, year, month, seq: 0, seqStr: "—" };
  };

  // Penomoran tiket, surat permohonan, & surat izin menyertakan bulan & reset otomatis tiap bulan
  const nextTicketId = (dateStr) => {
    const d = (dateStr || today()).slice(0, 10);
    const [year, month] = d.split("-");
    const prefix = `IMIP-MNT-${year}-${month}-`;
    const maxNo = tickets.reduce((m, t) => (
      t.id.startsWith(prefix) ? Math.max(m, +t.id.slice(prefix.length) || 0) : m
    ), 0);
    return `${prefix}${String(maxNo + 1).padStart(4, "0")}`;
  };
  const genPermitNo = (dateStr) => {
    const d = (dateStr || today()).slice(0, 10);
    const year = d.slice(0, 4);
    const rom = ROMAN[+d.slice(5, 7) - 1];
    const prefix = `IZIN-MNT/IMIP-OPS/${year}/${rom}/`;
    const maxNo = tickets.reduce((m, t) => (
      t.izin && t.izin.startsWith(prefix) ? Math.max(m, +t.izin.slice(prefix.length) || 0) : m
    ), 0);
    return `${prefix}${String(maxNo + 1).padStart(4, "0")}`;
  };
  const tenantCode = (name) => {
    const m = String(name || "").match(/\(([A-Z0-9]{2,6})\)/);
    if (m) return m[1];
    const clean = String(name || "TNT").replace(/^PT\s+/i, "").trim();
    const acr = clean.match(/\b([A-Z]{2,5})\b/);
    if (acr) return acr[1];
    return clean.split(/\s+/).map((w) => w[0]).join("").toUpperCase().slice(0, 4) || "TNT";
  };
  const genLetterNo = (tenant, dateStr) => {
    const d = (dateStr || today()).slice(0, 10);
    const year = d.slice(0, 4);
    const ym = d.slice(0, 7);
    const rom = ROMAN[+d.slice(5, 7) - 1];
    const countInMonth = tickets.filter((t) => ticketMonthOf(t) === ym).length;
    const maxSeq = tickets.reduce((m, t) => {
      if (ticketMonthOf(t) !== ym) return m;
      const num = parseInt(String(t.noSurat || "").split("/")[0], 10);
      return Number.isFinite(num) && num < 500 ? Math.max(m, num) : m;
    }, 0);
    const seq = String(Math.max(countInMonth, maxSeq) + 1).padStart(3, "0");
    return `${seq}/${tenantCode(tenant)}-MNT/${rom}/${year}`;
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
    chevLeft: '<svg class="ico" viewBox="0 0 24 24"><path d="m15 18-6-6 6-6"/></svg>',
    chevRight: '<svg class="ico" viewBox="0 0 24 24"><path d="m9 18 6-6-6-6"/></svg>',
    reset: '<svg class="ico" viewBox="0 0 24 24"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>',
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
      item.uploadedAt ? `Diunggah: ${fmtStamp(item.uploadedAt)}` : "",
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
      desc: "Pusat kendali pengajuan tenant: verifikasi, surat sounding warga & surat izin, jadwal maintenance, dan analitik SLA.",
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

  function openAdminCreateModal() {
    $("#ac-tglsurat").value = today();
    $("#ac-mulai").min = today();
    openModal("#modal-admin-create");
  }

  function renderHeaderNotifications() {
    const wrap = $("#notif-wrap");
    const btn = $("#btn-notif");
    const countEl = $("#notif-count");
    const pop = $("#notif-pop");
    if (!wrap || !btn || !countEl || !pop) return;
    if (!isAdmin()) {
      wrap.hidden = true;
      pop.hidden = true;
      return;
    }
    wrap.hidden = false;
    const newTickets = tickets.filter((t) => t.stage === 1 && t.decision !== "ditolak");
    const overdueTickets = tickets.filter(isOverdueSchedule).sort((a, b) => overdueDays(b) - overdueDays(a));
    const totalNotif = newTickets.length + overdueTickets.length;

    countEl.textContent = totalNotif;
    btn.classList.toggle("has-alert", totalNotif > 0);
    pop.innerHTML = `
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
              <span class="notif-item__meta">${esc(t.tenant)} · Jadwal ${esc(fmtSched(t))}</span>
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
        <button type="button" class="linkish" data-notif-jump="overdue">Filter Lewat Jadwal →</button>
        <button type="button" class="linkish" data-notif-jump="1">Lihat Tiket Baru →</button>
      </div>`;
  }

  function setView(view, { scroll = true } = {}) {
    if (view === "admin" && !isAdmin()) { openModal("#modal-login"); return; }
    currentView = view;
    document.body.classList.toggle("is-admin-view", view === "admin");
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
    const headCta = $("#btn-head-new");
    if (headCta) headCta.hidden = view !== "admin";
    if (view === "admin") renderAdmin();
    else renderHeaderNotifications();
    history.replaceState(null, "", `#${view}`);
    if (scroll && window.scrollY > 120) window.scrollTo({ top: 0, behavior: "smooth" });
  }

  $$("[data-view]").forEach((b) => b.addEventListener("click", () => setView(b.dataset.view)));
  $("#brand-link").addEventListener("click", (e) => { e.preventDefault(); setView("ajukan"); });
  $("#btn-head-new")?.addEventListener("click", openAdminCreateModal);

  $("#notif-wrap")?.addEventListener("click", (e) => {
    const btn = $("#btn-notif");
    const pop = $("#notif-pop");
    if (e.target.closest("#btn-notif")) {
      renderHeaderNotifications();
      pop.hidden = !pop.hidden;
      btn.setAttribute("aria-expanded", String(!pop.hidden));
      return;
    }
    const notifItem = e.target.closest("[data-notif-open]");
    if (notifItem) {
      pop.hidden = true;
      btn.setAttribute("aria-expanded", "false");
      openTicketModal(notifItem.dataset.notifOpen);
      return;
    }
    const notifJump = e.target.closest("[data-notif-jump]");
    if (notifJump) {
      pop.hidden = true;
      btn.setAttribute("aria-expanded", "false");
      monStage = notifJump.dataset.notifJump;
      monMonth = "all";
      monDecision = "all";
      monTenant = "all";
      monQuery = "";
      monSort = "priority";
      monPage = 1;
      if (currentView !== "admin") setView("admin");
      setAdminTab("monitoring");
    }
  });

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
    renderHeaderNotifications();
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
  const fNoSurat = $("#f-nosurat"), fTenantSel = $("#f-tenant");
  fTglSurat.value = today();
  fMulai.min = today();

  function syncLetterPlaceholder() {
    if (fNoSurat) fNoSurat.placeholder = genLetterNo(fTenantSel.value, fTglSurat.value || today());
  }
  syncLetterPlaceholder();
  fTenantSel.addEventListener("change", syncLetterPlaceholder);
  fTglSurat.addEventListener("change", syncLetterPlaceholder);
  $("#btn-gen-nosurat").addEventListener("click", () => {
    fNoSurat.value = genLetterNo(fTenantSel.value, fTglSurat.value || today());
    setErr(fNoSurat, false);
  });

  function updateDurasi() {
    const hint = $("#durasi-hint");
    fSelesai.min = fMulai.value || today();
    if (fMulai.value && fSelesai.value && fSelesai.value >= fMulai.value) {
      const d = daysBetween(fMulai.value, fSelesai.value) + 1;
      hint.innerHTML = `Durasi pekerjaan: <strong>${d} hari</strong> (${fmtRange(fMulai.value, fSelesai.value)})`;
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

    const tglSurat = fTglSurat.value || today();
    const id = nextTicketId(tglSurat);
    const stamp = nowWita();
    const savedFiles = await Promise.all(files.map(readFileEntry));
    tickets.push(normalizeTicket({
      id,
      noSurat: $("#f-nosurat").value.trim(),
      tglSurat,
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
    syncLetterPlaceholder();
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
              <p class="tk__sched">Jadwal: <span class="t-date">${fmtSched(t)}</span> (${getDurationDays(t)} hari)</p>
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
     Admin Dashboard (7-Module Workspace)
     ========================================================= */
  let monStage = "all"; // "all" | "overdue" | "1".."7" | "rejected"
  let monMonth = "all"; // "all" | "YYYY-MM"
  let monSort = "priority"; // "priority" | "surat-desc" | "surat-asc" | "jadwal-asc"
  let monDecision = "all";
  let monTenant = "all";
  let monQuery = "";
  let monMode = "table"; // "table" | "cards"
  let monModeManual = false;
  let monPage = 1;
  let monPageSize = 20;

  let calMonth = ""; // "YYYY-MM"
  let calSelectedDate = ""; // "YYYY-MM-DD"
  let calTenant = "all";
  let calUnit = "all";
  let calShowDone = true;

  let monthlySelected = ""; // "" -> otomatis pilih bulan terbaru; "all" | "YYYY-MM"
  let monthlyQuery = "";
  let monthlySort = "seq-asc"; // "seq-asc" | "seq-desc"
  let monthlyPage = 1;
  let monthlyPageSize = 20;

  /* ---------------- Pagination helpers ---------------- */
  function paginate(list, page, size) {
    const total = list.length;
    const pageSize = Math.max(1, +size || 20);
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    const safePage = Math.min(Math.max(1, +page || 1), totalPages);
    const startIdx = (safePage - 1) * pageSize;
    const items = list.slice(startIdx, startIdx + pageSize);
    return {
      items,
      total,
      page: safePage,
      size: pageSize,
      totalPages,
      start: total ? startIdx + 1 : 0,
      end: Math.min(total, startIdx + items.length),
    };
  }

  function buildPageList(cur, total) {
    if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
    const pages = [1];
    if (cur > 3) pages.push("…");
    const from = Math.max(2, cur - 1);
    const to = Math.min(total - 1, cur + 1);
    for (let i = from; i <= to; i++) pages.push(i);
    if (cur < total - 2) pages.push("…");
    pages.push(total);
    return pages;
  }

  function renderPager(prefix, pg) {
    const pages = buildPageList(pg.page, pg.totalPages);
    return `
      <div class="pager" data-pager-wrap="${prefix}">
        <div class="pager__info">
          Menampilkan <strong class="mono">${pg.start}–${pg.end}</strong> dari <strong class="mono">${pg.total}</strong> tiket
          ${pg.totalPages > 1 ? `<span class="pager__meta">· Hal. ${pg.page}/${pg.totalPages}</span>` : ""}
        </div>
        <div class="pager__controls">
          <label class="pager__size" for="${prefix}-page-size">
            <span>Per halaman</span>
            <div class="select select--sm">
              <select id="${prefix}-page-size" aria-label="Jumlah tiket per halaman">
                <option value="20" ${pg.size === 20 ? "selected" : ""}>20</option>
                <option value="50" ${pg.size === 50 ? "selected" : ""}>50</option>
              </select>
            </div>
          </label>
          <div class="pager__nav" role="navigation" aria-label="Navigasi halaman">
            <button type="button" class="pager__btn" data-pager="${prefix}" data-page="${pg.page - 1}" ${pg.page <= 1 ? "disabled" : ""} aria-label="Halaman sebelumnya">${icon.chevLeft}</button>
            ${pages.map((p) => (p === "…"
              ? `<span class="pager__dots" aria-hidden="true">…</span>`
              : `<button type="button" class="pager__btn ${p === pg.page ? "is-active" : ""}" data-pager="${prefix}" data-page="${p}" ${p === pg.page ? 'aria-current="page"' : ""}>${p}</button>`)).join("")}
            <button type="button" class="pager__btn" data-pager="${prefix}" data-page="${pg.page + 1}" ${pg.page >= pg.totalPages ? "disabled" : ""} aria-label="Halaman berikutnya">${icon.chevRight}</button>
          </div>
        </div>
      </div>`;
  }

  function setAdminTab(tab) {
    adminTab = tab;
    $$("[data-admin-tab]").forEach((b) => {
      const on = b.dataset.adminTab === tab;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-selected", on);
      if (on && b.scrollIntoView && window.innerWidth < 1024) {
        b.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
      }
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
    renderHeaderNotifications();
    if (adminTab === "overview") renderOverview();
    else if (adminTab === "monitoring") renderMonitoring();
    else if (adminTab === "calendar") renderCalendar();
    else if (adminTab === "monthly") renderMonthly();
    else if (adminTab === "analytics") renderAnalytics();
    else if (adminTab === "master") renderMaster();
    else if (adminTab === "settings") renderSettings();
  }

  /* ---------------- 1. Ringkasan (4 KPI Utama + Horizontal Pipeline) ---------------- */
  function renderOverview() {
    const pane = $("#pane-overview");
    const countStage = (n) => tickets.filter((t) => t.stage === n).length;
    const totalTickets = tickets.length || 1;
    const actionCount = tickets.filter((t) => t.stage <= 4 && t.decision !== "ditolak").length;
    const runningCount = countStage(6);
    const readyCount = countStage(5);
    const doneCount = countStage(7);
    const curYm = today().slice(0, 7);
    const doneThisMonth = tickets.filter((t) => {
      if (t.stage !== 7) return false;
      const doneEv = [...t.history].reverse().find((x) => x.stage === 7);
      const doneYm = (doneEv ? doneEv.at : endDateOf(t) || "").slice(0, 7);
      return doneYm === curYm;
    }).length;

    const newTickets = tickets.filter((t) => t.stage === 1 && t.decision !== "ditolak");
    const overdueTickets = tickets.filter(isOverdueSchedule).sort((a, b) => overdueDays(b) - overdueDays(a));

    const kpiHtml = `
      <div class="kpi-strip" role="group" aria-label="Ringkasan Indikator Utama">
        <button type="button" class="kpi-card kpi-card--primary" data-jump-action="waiting" id="kpi-action">
          <div class="kpi-card__top">
            <span class="kpi-card__label"><span class="kpi-card__dot"></span>Perlu Tindakan</span>
            <span class="kpi-card__tag">Tahap 01–04</span>
          </div>
          <div class="kpi-card__val">${actionCount}</div>
          <div class="kpi-card__sub">${newTickets.length} tiket baru · ${countStage(4)} sounding</div>
        </button>
        <button type="button" class="kpi-card" style="--tone:var(--s6)" data-jump-stage="6" id="kpi-running">
          <div class="kpi-card__top">
            <span class="kpi-card__label"><span class="kpi-card__dot"></span>Sedang Maintenance</span>
            <span class="kpi-card__tag">Tahap 06</span>
          </div>
          <div class="kpi-card__val">${runningCount}</div>
          <div class="kpi-card__sub">${readyCount} siap jalan (diizinkan)</div>
        </button>
        <button type="button" class="kpi-card ${overdueTickets.length ? "kpi-card--danger" : ""}" style="--tone:${overdueTickets.length ? "var(--red)" : "var(--s1)"}" data-jump-stage="overdue" id="kpi-overdue">
          <div class="kpi-card__top">
            <span class="kpi-card__label"><span class="kpi-card__dot"></span>Lewat Tenggat</span>
            <span class="kpi-card__tag">${overdueTickets.length ? "Perlu cek" : "Aman"}</span>
          </div>
          <div class="kpi-card__val">${overdueTickets.length}</div>
          <div class="kpi-card__sub">${overdueTickets.length ? "Melewati jadwal pelaksanaan" : "Semua sesuai jadwal"}</div>
        </button>
        <button type="button" class="kpi-card" style="--tone:var(--s7)" data-jump-stage="7" id="kpi-done">
          <div class="kpi-card__top">
            <span class="kpi-card__label"><span class="kpi-card__dot"></span>Selesai Bulan Ini</span>
            <span class="kpi-card__tag">${esc(fmtMonthYear(curYm))}</span>
          </div>
          <div class="kpi-card__val">${doneThisMonth}</div>
          <div class="kpi-card__sub">${doneCount} total selesai · ${tickets.length} tiket</div>
        </button>
      </div>`;

    const pipeBarHtml = `
      <section class="card pipe-bar" aria-label="Alur 7 Tahap Pengajuan">
        <div class="pipe-bar__head">
          <div class="pipe-bar__title">
            <strong>Alur 7 Tahap Pengajuan</strong>
            <span class="pipe-bar__total mono">${tickets.length} total tiket</span>
          </div>
          <button type="button" class="linkish" data-jump-stage="all" id="kpi-total">Lihat semua tiket →</button>
        </div>
        <div class="pipe-bar__track" aria-hidden="true">
          ${STAGES.map((s) => {
            const c = countStage(s.n);
            const pct = (c / totalTickets) * 100;
            return c ? `<span class="pipe-bar__seg" style="width:${pct}%; --tone:${s.tone}" title="${esc(s.name)}: ${c}"></span>` : "";
          }).join("")}
        </div>
        <div class="pipe-bar__steps" role="group" aria-label="Filter berdasarkan tahap">
          ${STAGES.map((s) => {
            const c = countStage(s.n);
            return `
              <button type="button" class="pipe-step ${c ? "" : "is-zero"}" style="--tone:${s.tone}" data-jump-stage="${s.n}" id="kpi-stage-${s.n}">
                <span class="pipe-step__top">
                  <span class="pipe-step__dot"></span>
                  <span class="pipe-step__num">${String(s.n).padStart(2, "0")}</span>
                  <strong class="pipe-step__val">${c}</strong>
                </span>
                <span class="pipe-step__name">${esc(s.short)}</span>
              </button>`;
          }).join("")}
        </div>
      </section>`;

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
              <span class="tk__id ${ov ? "is-overdue" : ""}">${esc(t.id)}</span>
              <span>${esc(t.tenant)}</span>
              ${sla ? `<span class="sla-pill ${sla.level === "warn" ? "sla-pill--warn" : ""}">${esc(sla.label)}</span>` : ""}
            </div>
            ${statusTag(t.stage)}
          </div>
          <div class="priority-item__title">${esc(t.perihal)}</div>
          <div class="priority-item__sub">Unit: ${esc(t.unit)} · Surat: <span class="mono">${esc(t.noSurat)}</span></div>
          <div class="priority-item__foot">
            <div class="mini-dates">
              <span>${icon.cal} ${esc(fmtSched(t))} (${getDurationDays(t)} hari)</span>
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
            <span class="agenda-item__date">${esc(fmtSched(t))}</span>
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
      ${kpiHtml}
      ${pipeBarHtml}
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
              <button class="btn btn--ghost btn--xs" data-jump-tab="calendar">Kalender →</button>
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
    const list = tickets.filter((t) => {
      if (monStage === "overdue" && !isOverdueSchedule(t)) return false;
      if (monStage === "rejected" && t.decision !== "ditolak") return false;
      if (!["all", "overdue", "rejected"].includes(monStage) && t.stage !== +monStage) return false;
      if (monMonth !== "all" && ticketMonthOf(t) !== monMonth) return false;
      if (monDecision !== "all" && t.decision !== monDecision) return false;
      if (monTenant !== "all" && t.tenant !== monTenant) return false;
      if (q && ![t.id, t.tenant, t.perihal, t.unit, t.noSurat, t.izin].join(" ").toLowerCase().includes(q)) return false;
      return true;
    });
    return list.sort((a, b) => {
      if (monSort === "surat-desc") return ticketDateOf(b).localeCompare(ticketDateOf(a)) || b.id.localeCompare(a.id);
      if (monSort === "surat-asc") return ticketDateOf(a).localeCompare(ticketDateOf(b)) || a.id.localeCompare(b.id);
      if (monSort === "jadwal-asc") return (a.mulai || "9999").localeCompare(b.mulai || "9999") || a.id.localeCompare(b.id);
      return Number(isOverdueSchedule(b)) - Number(isOverdueSchedule(a)) || ticketDateOf(b).localeCompare(ticketDateOf(a)) || a.id.localeCompare(b.id);
    });
  }

  const getEffectiveMonMode = () => (monModeManual ? monMode : (window.innerWidth < 768 ? "cards" : monMode));

  function renderMonitoring() {
    const pane = $("#pane-monitoring");
    const tenantOpts = [`<option value="all">Semua Tenant (${master.tenants.length})</option>`]
      .concat(master.tenants.map((t) => `<option value="${esc(t)}" ${monTenant === t ? "selected" : ""}>${esc(t)}</option>`)).join("");

    const monthCounts = new Map();
    tickets.forEach((t) => {
      const m = ticketMonthOf(t);
      if (m) monthCounts.set(m, (monthCounts.get(m) || 0) + 1);
    });
    const monthsSorted = [...monthCounts.keys()].sort((a, b) => b.localeCompare(a));
    if (monMonth !== "all" && !monthCounts.has(monMonth)) monMonth = "all";
    const monthOpts = [`<option value="all">Semua Bulan Surat (${tickets.length})</option>`]
      .concat(monthsSorted.map((m) => `<option value="${esc(m)}" ${monMonth === m ? "selected" : ""}>${esc(fmtMonthYear(m))} (${monthCounts.get(m)})</option>`)).join("");
    const activeMode = getEffectiveMonMode();

    pane.innerHTML = `
      <div class="card toolbar-card">
        <div class="toolbar-row">
          <div class="field">
            <input id="mon-search" type="search" placeholder="Cari Nomor Tiket, Nama Tenant, Nomor Surat, atau Perihal…" value="${esc(monQuery)}" />
          </div>
          <div class="field">
            <div class="select"><select id="mon-month" aria-label="Filter Bulan Surat Diajukan">${monthOpts}</select></div>
          </div>
          <div class="field">
            <div class="select">
              <select id="mon-sort" aria-label="Urutkan Daftar">
                <option value="priority" ${monSort === "priority" ? "selected" : ""}>Urutkan: Prioritas &amp; Terbaru</option>
                <option value="surat-desc" ${monSort === "surat-desc" ? "selected" : ""}>Tgl Surat: Terbaru → Terlama</option>
                <option value="surat-asc" ${monSort === "surat-asc" ? "selected" : ""}>Tgl Surat: Terlama → Terbaru</option>
                <option value="jadwal-asc" ${monSort === "jadwal-asc" ? "selected" : ""}>Jadwal Maintenance Terdekat</option>
              </select>
            </div>
          </div>
        </div>
        <div class="toolbar-row toolbar-row--2">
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
          <div class="toolbar-meta">
            <span class="toolbar-count" id="mon-count"></span>
            <button type="button" class="btn-reset-filter" id="btn-mon-reset" hidden>${icon.reset} Reset filter</button>
          </div>
          <div class="toolbar-actions">
            <div class="mode-switch" role="group" aria-label="Mode Tampilan">
              <button type="button" data-mode="table" class="${activeMode === "table" ? "is-active" : ""}" id="mode-table">Tabel</button>
              <button type="button" data-mode="cards" class="${activeMode === "cards" ? "is-active" : ""}" id="mode-cards">Antrean Kartu</button>
            </div>
            <button type="button" class="btn btn--excel btn--sm" id="btn-export-xls">${icon.dl} Unduh Excel (.xls)</button>
            <button type="button" class="btn btn--primary btn--sm" id="btn-admin-new">${icon.plus} Input Tiket</button>
          </div>
        </div>
      </div>
      <div id="mon-content"></div>`;

    renderMonitoringResults();
  }

  function hasMonitoringFilter() {
    return (
      monStage !== "all" ||
      monMonth !== "all" ||
      monDecision !== "all" ||
      monTenant !== "all" ||
      monQuery.trim() !== "" ||
      monSort !== "priority"
    );
  }

  function renderMonitoringResults() {
    const chipsEl = $("#mon-chips");
    if (!chipsEl) return;
    const baseMonth = monMonth === "all" ? tickets : tickets.filter((t) => ticketMonthOf(t) === monMonth);
    const stageCounts = (n) => baseMonth.filter((t) => t.stage === n).length;
    const overdueCount = baseMonth.filter(isOverdueSchedule).length;
    const rejectedCount = baseMonth.filter((t) => t.decision === "ditolak").length;

    chipsEl.innerHTML = [
      `<button class="chip ${monStage === "all" ? "is-active" : ""}" data-stage="all">Semua Tiket <b>${baseMonth.length}</b></button>`,
      `<button class="chip chip--danger ${monStage === "overdue" ? "is-active" : ""}" data-stage="overdue">⚠ Lewat Jadwal Maintenance <b>${overdueCount}</b></button>`,
      ...STAGES.map((s) => `<button class="chip ${monStage === String(s.n) ? "is-active" : ""}" data-stage="${s.n}">${esc(s.name)} <b>${stageCounts(s.n)}</b></button>`),
      rejectedCount ? `<button class="chip chip--danger ${monStage === "rejected" ? "is-active" : ""}" data-stage="rejected">Ditolak <b>${rejectedCount}</b></button>` : "",
    ].join("");

    const rows = getFilteredTickets();
    const pg = paginate(rows, monPage, monPageSize);
    monPage = pg.page;

    $("#mon-count").textContent = rows.length
      ? `Menampilkan ${pg.start}–${pg.end} dari ${rows.length} tiket (total ${tickets.length})${monMonth !== "all" ? ` · Bulan ${fmtMonthYear(monMonth)}` : ""}.`
      : `0 dari ${tickets.length} tiket cocok${monMonth !== "all" ? ` · Bulan ${fmtMonthYear(monMonth)}` : ""}.`;

    const resetBtn = $("#btn-mon-reset");
    const filtered = hasMonitoringFilter();
    if (resetBtn) resetBtn.hidden = !filtered;

    const activeMode = getEffectiveMonMode();
    $$(".mode-switch button").forEach((b) => b.classList.toggle("is-active", b.dataset.mode === activeMode));

    const box = $("#mon-content");
    if (!rows.length) {
      box.innerHTML = `
        <div class="card">
          <div class="table-empty">
            <p>Tidak ada tiket yang cocok dengan filter saat ini.</p>
            ${filtered ? `<button type="button" class="btn btn--ghost btn--sm" data-reset-mon style="margin-top:10px;">${icon.reset} Reset semua filter</button>` : ""}
          </div>
        </div>`;
      return;
    }

    if (activeMode === "table") {
      box.innerHTML = `
        <div class="card table-card">
          <div class="table-wrap">
            <table class="table">
              <thead>
                <tr>
                  <th class="th-narrow" style="text-align:center;">No.</th>
                  <th>Tiket &amp; Tenant</th>
                  <th>Perihal &amp; Unit</th>
                  <th>Jadwal</th>
                  <th>Tahap Alur</th>
                  <th>Keputusan</th>
                  <th class="ta-r th-narrow">Aksi</th>
                </tr>
              </thead>
              <tbody>
                ${pg.items.map((t, idx) => {
                  const st = stageOf(t.stage);
                  const ov = isOverdueSchedule(t);
                  const dur = getDurationDays(t);
                  const soon = !ov && t.stage < 7 && t.decision !== "ditolak" && t.mulai && daysBetween(today(), t.mulai) >= 0 && daysBetween(today(), t.mulai) <= 3;
                  return `
                    <tr class="${ov ? "tr-overdue" : ""}">
                      <td class="t-no ${ov ? "is-overdue" : ""}">${pg.start + idx}</td>
                      <td>
                        <span class="t-id ${ov ? "is-overdue" : ""}">${esc(t.id)}</span>
                        <span class="t-sub">${esc(t.tenant)}</span>
                        <span class="t-sub mono">${esc(t.noSurat)}</span>
                        <span class="t-sub">Tgl: <span class="t-date">${fmtDate(ticketDateOf(t))}</span></span>
                      </td>
                      <td>
                        <strong>${esc(t.perihal)}</strong>
                        <span class="t-unit">${esc(t.unit)}</span>
                      </td>
                      <td>
                        <div class="sched-cell">
                          <span class="sched-range ${ov ? "is-overdue" : ""}">${icon.cal} <span>${esc(fmtSched(t))}</span></span>
                          <span class="sched-dur">${dur} hari</span>
                          ${ov ? `<span class="overdue-pill">${icon.alert} Lewat (${overdueDays(t)}h)</span>` : ""}
                          ${soon ? `<span class="soon-pill">Mulai ${daysBetween(today(), t.mulai) === 0 ? "hari ini" : `${daysBetween(today(), t.mulai)}h lagi`}</span>` : ""}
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
                          <button class="btn btn--dark btn--xs" data-open-ticket="${t.id}">Keputusan ↗</button>
                          <button class="linkish" style="font-size:11.5px;" data-preview-track="${t.id}">Tracking</button>
                        </div>
                      </td>
                    </tr>`;
                }).join("")}
              </tbody>
            </table>
          </div>
          ${renderPager("mon", pg)}
        </div>`;
    } else {
      box.innerHTML = `
        <div class="queue-cards">${pg.items.map((t) => {
          const st = stageOf(t.stage);
          const ov = isOverdueSchedule(t);
          const dur = getDurationDays(t);
          return `
            <article class="card qcard ${ov ? "is-overdue" : ""}">
              <div class="qcard__top">
                <div>
                  <div class="priority-item__meta">
                    <span class="tk__id ${ov ? "is-overdue" : ""}">${esc(t.id)}</span>
                    <span class="mono">Surat: ${esc(t.noSurat)}</span>
                    <span class="t-date">(${fmtDate(ticketDateOf(t))})</span>
                    ${statusTag(t.stage)}
                    ${ov ? `<span class="overdue-pill">${icon.alert} Lewat Jadwal (${overdueDays(t)}h)</span>` : ""}
                  </div>
                  <h3 class="qcard__title">${esc(t.perihal)}</h3>
                  <p class="qcard__meta">${esc(t.tenant)} · Unit: <strong>${esc(t.unit)}</strong> · Jadwal: <strong class="t-date">${esc(fmtSched(t))}</strong> (${dur} hari)</p>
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
        }).join("")}</div>
        <div class="card pager-card">${renderPager("mon", pg)}</div>`;
    }
  }

  /* ---------------- 3. Kalender Jadwal Maintenance ---------------- */
  function getCalendarTickets() {
    return tickets.filter((t) => {
      if (t.decision === "ditolak" || !t.mulai) return false;
      if (!calShowDone && t.stage >= 7) return false;
      if (calTenant !== "all" && t.tenant !== calTenant) return false;
      if (calUnit !== "all" && t.unit !== calUnit) return false;
      return true;
    });
  }

  function ensureCalMonth() {
    if (calMonth) return calMonth;
    const curYm = today().slice(0, 7);
    const hasCur = tickets.some((t) => {
      if (t.decision === "ditolak" || !t.mulai) return false;
      const s = t.mulai.slice(0, 7);
      const e = endDateOf(t).slice(0, 7);
      return s <= curYm && curYm <= e;
    });
    if (hasCur) { calMonth = curYm; return calMonth; }
    const allStarts = tickets.filter((t) => t.decision !== "ditolak" && t.mulai).map((t) => t.mulai.slice(0, 7)).sort();
    calMonth = allStarts.length ? allStarts[allStarts.length - 1] : curYm;
    return calMonth;
  }

  function renderCalendar() {
    const pane = $("#pane-calendar");
    ensureCalMonth();

    const tenantOpts = [`<option value="all">Semua Tenant</option>`]
      .concat(master.tenants.map((t) => `<option value="${esc(t)}" ${calTenant === t ? "selected" : ""}>${esc(t)}</option>`)).join("");

    const allUnits = [...new Set([...master.units, ...tickets.map((t) => t.unit).filter(Boolean)])];
    if (calUnit !== "all" && !allUnits.includes(calUnit)) calUnit = "all";
    const unitOpts = [`<option value="all">Semua Unit / Fasilitas</option>`]
      .concat(allUnits.map((u) => `<option value="${esc(u)}" ${calUnit === u ? "selected" : ""}>${esc(u)}</option>`)).join("");

    pane.innerHTML = `
      <div class="card toolbar-card">
        <div class="cal-head">
          <div class="cal-head__nav">
            <div class="cal-nav-group">
              <button type="button" class="btn btn--ghost btn--sm cal-nav-btn" id="cal-prev" aria-label="Bulan sebelumnya">${icon.chevLeft}</button>
              <h2 class="cal-head__title" id="cal-month-label">${esc(fmtMonthYear(calMonth))}</h2>
              <button type="button" class="btn btn--ghost btn--sm cal-nav-btn" id="cal-next" aria-label="Bulan berikutnya">${icon.chevRight}</button>
            </div>
            <button type="button" class="btn btn--ghost btn--sm" id="cal-today">Hari Ini</button>
            <button type="button" class="btn-reset-filter" id="btn-cal-reset" hidden>${icon.reset} Reset filter</button>
          </div>
          <div class="toolbar-actions">
            <label class="cal-toggle" for="cal-show-done">
              <input type="checkbox" id="cal-show-done" ${calShowDone ? "checked" : ""} />
              <span>Tampilkan selesai</span>
            </label>
            <button type="button" class="btn btn--primary btn--sm" id="btn-admin-new">${icon.plus} Input Tiket</button>
          </div>
        </div>
        <div class="toolbar-row toolbar-row--2">
          <div class="field">
            <div class="select"><select id="cal-tenant" aria-label="Filter Tenant Kalender">${tenantOpts}</select></div>
          </div>
          <div class="field">
            <div class="select"><select id="cal-unit" aria-label="Filter Unit Kalender">${unitOpts}</select></div>
          </div>
        </div>
      </div>
      <div id="cal-body"></div>`;

    renderCalendarBody();
  }

  function hasCalendarFilter() {
    return calTenant !== "all" || calUnit !== "all" || !calShowDone;
  }

  function renderCalendarBody() {
    const bodyEl = $("#cal-body");
    if (!bodyEl) return;
    ensureCalMonth();
    const labelEl = $("#cal-month-label");
    if (labelEl) labelEl.textContent = fmtMonthYear(calMonth);
    const calResetBtn = $("#btn-cal-reset");
    if (calResetBtn) calResetBtn.hidden = !hasCalendarFilter();

    const [year, month] = calMonth.split("-").map(Number);
    const firstDt = new Date(Date.UTC(year, month - 1, 1));
    const leadDays = (firstDt.getUTCDay() + 6) % 7; // Senin = 0 .. Minggu = 6
    const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
    const totalCells = Math.ceil((leadDays + daysInMonth) / 7) * 7;
    const gridStartDt = new Date(Date.UTC(year, month - 1, 1 - leadDays));

    const eligible = getCalendarTickets();
    const todayIso = today();
    const monthStartIso = toIsoDate(year, month, 1);
    const monthEndIso = toIsoDate(year, month, daysInMonth);

    const cells = [];
    const dayMap = new Map();
    const monthTicketMap = new Map();
    let peakDay = { iso: "", count: 0 };
    const busyDays = [];

    for (let i = 0; i < totalCells; i++) {
      const dt = new Date(gridStartDt.getTime() + i * 86400000);
      const cy = dt.getUTCFullYear();
      const cm = dt.getUTCMonth() + 1;
      const cd = dt.getUTCDate();
      const iso = toIsoDate(cy, cm, cd);
      const inMonth = cy === year && cm === month;

      // Urutkan konsisten berdasarkan tanggal mulai agar pita jadwal multi-hari sejajar rapi
      const list = eligible
        .filter((t) => {
          const s = (t.mulai || "").slice(0, 10);
          const e = endDateOf(t);
          return s && e && s <= iso && iso <= e;
        })
        .sort((a, b) => (a.mulai || "").localeCompare(b.mulai || "") || a.id.localeCompare(b.id));

      dayMap.set(iso, list);
      if (inMonth) {
        list.forEach((t) => monthTicketMap.set(t.id, t));
        if (list.length > peakDay.count) peakDay = { iso, count: list.length };
        if (list.length >= 2) busyDays.push({ iso, count: list.length });
      }
      cells.push({ iso, day: cd, inMonth, list });
    }

    const monthTickets = [...monthTicketMap.values()]
      .sort((a, b) => (a.mulai || "").localeCompare(b.mulai || "") || a.id.localeCompare(b.id));
    const overdueMonthCount = monthTickets.filter(isOverdueSchedule).length;
    busyDays.sort((a, b) => b.count - a.count || a.iso.localeCompare(b.iso));

    // Pastikan tanggal terpilih berada di bulan yang sedang dibuka
    if (!calSelectedDate || calSelectedDate < monthStartIso || calSelectedDate > monthEndIso) {
      if (todayIso >= monthStartIso && todayIso <= monthEndIso && (dayMap.get(todayIso) || []).length > 0) {
        calSelectedDate = todayIso;
      } else if (peakDay.iso) {
        calSelectedDate = peakDay.iso;
      } else if (todayIso >= monthStartIso && todayIso <= monthEndIso) {
        calSelectedDate = todayIso;
      } else {
        calSelectedDate = monthStartIso;
      }
    }

    const selectedList = dayMap.get(calSelectedDate) || [];
    const densityClass = (c) => (c >= 3 ? "cal-d3" : c === 2 ? "cal-d2" : c === 1 ? "cal-d1" : "");

    const statsHtml = `
      <div class="cal-stats">
        <div class="cal-stat">
          <span class="cal-stat__label">Jadwal Bulan Ini</span>
          <strong class="cal-stat__val mono">${monthTickets.length} tiket</strong>
        </div>
        <button type="button" class="cal-stat ${peakDay.count >= 2 ? "cal-stat--interactive" : ""}" ${peakDay.iso ? `data-cal-date="${peakDay.iso}"` : "disabled"}>
          <span class="cal-stat__label">Kepadatan Puncak</span>
          <strong class="cal-stat__val">${peakDay.count ? `${fmtDate(peakDay.iso).replace(/\s+\d{4}$/, "")} · ${peakDay.count} paralel` : "Belum ada jadwal"}</strong>
        </button>
        <div class="cal-stat">
          <span class="cal-stat__label">Hari Padat (≥2 Paralel)</span>
          <strong class="cal-stat__val mono">${busyDays.length} hari</strong>
        </div>
        <div class="cal-stat ${overdueMonthCount ? "cal-stat--bad" : ""}">
          <span class="cal-stat__label">Lewat Tenggat</span>
          <strong class="cal-stat__val mono">${overdueMonthCount} tiket</strong>
        </div>
      </div>`;

    // Alokasi jalur (lane) konsisten per baris minggu agar pita Mulai -> Lanjut -> Selesai sejajar lurus
    const MAX_CAL_LANES = 3;
    const cellLanes = new Array(cells.length);
    for (let w = 0; w < cells.length; w += 7) {
      const weekCells = cells.slice(w, w + 7);
      const weekTicketInfo = new Map();
      weekCells.forEach((c, dIdx) => {
        c.list.forEach((t) => {
          const info = weekTicketInfo.get(t.id);
          if (!info) weekTicketInfo.set(t.id, { ticket: t, startCol: dIdx, endCol: dIdx });
          else info.endCol = dIdx;
        });
      });

      const weekEntries = [...weekTicketInfo.values()].sort((a, b) => {
        if (a.startCol !== b.startCol) return a.startCol - b.startCol;
        const spanDiff = (b.endCol - b.startCol) - (a.endCol - a.startCol);
        if (spanDiff !== 0) return spanDiff;
        return (a.ticket.mulai || "").localeCompare(b.ticket.mulai || "") || a.ticket.id.localeCompare(b.ticket.id);
      });

      const laneEnd = [];
      const ticketLane = new Map();
      weekEntries.forEach((entry) => {
        let lane = laneEnd.findIndex((endCol) => endCol < entry.startCol);
        if (lane === -1) lane = laneEnd.length;
        laneEnd[lane] = entry.endCol;
        ticketLane.set(entry.ticket.id, lane);
      });

      weekCells.forEach((c, dIdx) => {
        const slots = new Array(MAX_CAL_LANES).fill(null);
        let hiddenCount = 0;
        let maxVisibleLane = -1;
        c.list.forEach((t) => {
          const lane = ticketLane.get(t.id);
          if (lane !== undefined && lane < MAX_CAL_LANES) {
            slots[lane] = t;
            if (lane > maxVisibleLane) maxVisibleLane = lane;
          } else {
            hiddenCount++;
          }
        });
        cellLanes[w + dIdx] = { slots, maxVisibleLane, hiddenCount };
      });
    }

    const gridCellsHtml = cells.map((c, idx) => {
      const count = c.list.length;
      const hasOv = c.list.some(isOverdueSchedule);
      const cls = [
        "cal-day",
        !c.inMonth ? "is-out" : "",
        c.iso === todayIso ? "is-today" : "",
        c.iso === calSelectedDate ? "is-selected" : "",
        c.inMonth ? densityClass(count) : "",
        hasOv ? "has-overdue" : "",
      ].filter(Boolean).join(" ");

      const { slots, maxVisibleLane, hiddenCount } = cellLanes[idx];
      let chips = "";
      for (let lane = 0; lane <= maxVisibleLane; lane++) {
        const t = slots[lane];
        if (!t) {
          chips += `<span class="cal-chip cal-chip--spacer" aria-hidden="true"><span class="cal-chip__txt">&nbsp;</span></span>`;
          continue;
        }
        const ov = isOverdueSchedule(t);
        const st = stageOf(t.stage);
        const startIso = (t.mulai || "").slice(0, 10);
        const endIso = endDateOf(t);
        let spanType = "single";
        let spanLabel = "1 hari";
        if (startIso && endIso && startIso !== endIso) {
          if (c.iso === startIso) { spanType = "start"; spanLabel = "Mulai"; }
          else if (c.iso === endIso) { spanType = "end"; spanLabel = "Selesai"; }
          else { spanType = "mid"; spanLabel = "Lanjut"; }
        }
        chips += `
          <button type="button" class="cal-chip is-span-${spanType} ${ov ? "is-overdue" : ""}" style="--tone:${ov ? "var(--red)" : st.tone}" data-cal-ticket="${t.id}" title="${esc(t.id)} · ${esc(t.perihal)} (${esc(fmtSched(t))} · ${spanLabel})">
            <span class="cal-chip__txt">${esc(tenantCode(t.tenant))}</span>
            <span class="cal-chip__phase">${spanLabel}</span>
          </button>`;
      }
      const more = hiddenCount > 0 ? `<span class="cal-more">+${hiddenCount} lainnya</span>` : "";

      const dots = count
        ? `<span class="cal-dots" aria-hidden="true">${c.list.slice(0, 4).map((t) => {
            const ov = isOverdueSchedule(t);
            return `<span class="cal-dots__i" style="--tone:${ov ? "var(--red)" : stageOf(t.stage).tone}"></span>`;
          }).join("")}</span>`
        : "";

      return `
        <div class="${cls}" role="button" tabindex="0" data-cal-date="${c.iso}" aria-label="${esc(fmtDateFull(c.iso))}, ${count} jadwal maintenance" aria-pressed="${c.iso === calSelectedDate}">
          <div class="cal-day__top">
            <span class="cal-day__num">${c.day}</span>
            ${count ? `<span class="cal-day__count ${count >= 3 ? "is-high" : count === 2 ? "is-mid" : ""}">${count}</span>` : ""}
          </div>
          <div class="cal-chips">${chips}${more}</div>
          ${dots}
        </div>`;
    }).join("");

    const detailItemsHtml = selectedList.length
      ? `<ul class="cal-detail__list">${selectedList.map((t) => {
          const ov = isOverdueSchedule(t);
          const dur = getDurationDays(t);
          const dayIdx = Math.max(1, daysBetween(t.mulai, calSelectedDate) + 1);
          const spanBadge = dur === 1 ? "1 hari" : dayIdx === 1 ? "Mulai" : dayIdx === dur ? "Selesai" : "Lanjut";
          return `
            <li class="cal-ticket ${ov ? "is-overdue" : ""}">
              <div class="cal-ticket__top">
                <span class="tk__id ${ov ? "is-overdue" : ""}">${esc(t.id)}</span>
                ${statusTag(t.stage)}
              </div>
              <div class="cal-ticket__title">${esc(t.perihal)}</div>
              <div class="cal-ticket__sub">${esc(t.tenant)}</div>
              <div class="cal-ticket__unit">Unit: ${esc(t.unit)}</div>
              <div class="cal-ticket__meta">
                <span>${icon.cal} ${esc(fmtSched(t))}</span>
                <span class="cal-ticket__day">${spanBadge} · Hari ${dayIdx}/${dur}</span>
              </div>
              ${ov ? `<span class="overdue-pill">${icon.alert} Lewat Jadwal (${overdueDays(t)}h)</span>` : ""}
              <div class="cal-ticket__actions">
                <button type="button" class="btn btn--dark btn--xs" data-open-ticket="${t.id}">Beri Keputusan ↗</button>
                <button type="button" class="btn btn--ghost btn--xs" data-preview-track="${t.id}">${icon.eye} Tracking</button>
              </div>
            </li>`;
        }).join("")}</ul>`
      : `<div class="cal-detail__empty">
           <p>Tidak ada jadwal maintenance pada tanggal ini.</p>
           ${busyDays.length ? `
             <div class="cal-quick">
               <span>Tanggal padat bulan ini:</span>
               <div class="cal-quick__btns">
                 ${busyDays.slice(0, 5).map((b) => `<button type="button" class="chip" data-cal-date="${b.iso}">${esc(fmtDate(b.iso).replace(/\s+\d{4}$/, ""))} <b>${b.count}</b></button>`).join("")}
               </div>
             </div>` : ""}
         </div>`;

    const agendaListHtml = monthTickets.length
      ? `<ul class="cal-agenda-list">${monthTickets.map((t) => {
          const ov = isOverdueSchedule(t);
          const dur = getDurationDays(t);
          return `
            <li class="cal-agenda-item ${ov ? "is-overdue" : ""}">
              <div class="cal-agenda-item__date">
                <span class="t-date">${esc(fmtSched(t))}</span>
                <span class="sched-dur">${dur} hari</span>
              </div>
              <div class="cal-agenda-item__info">
                <div class="priority-item__meta">
                  <span class="tk__id ${ov ? "is-overdue" : ""}">${esc(t.id)}</span>
                  ${statusTag(t.stage)}
                  ${ov ? `<span class="overdue-pill">${icon.alert} Lewat ${overdueDays(t)}h</span>` : ""}
                </div>
                <strong>${esc(t.perihal)}</strong>
                <span class="t-sub">${esc(t.tenant)} · ${esc(t.unit)}</span>
              </div>
              <div class="cal-agenda-item__act">
                <button type="button" class="btn btn--dark btn--xs" data-open-ticket="${t.id}">Beri Keputusan ↗</button>
              </div>
            </li>`;
        }).join("")}</ul>`
      : `<div class="table-empty">
           <p>Tidak ada jadwal maintenance pada ${esc(fmtMonthYear(calMonth))} dengan filter saat ini.</p>
           ${hasCalendarFilter() ? `<button type="button" class="btn btn--ghost btn--sm" data-reset-cal style="margin-top:10px;">${icon.reset} Reset filter kalender</button>` : ""}
         </div>`;

    bodyEl.innerHTML = `
      ${statsHtml}
      <div class="cal-layout">
        <section class="card cal-card">
          <div class="cal-weekdays" aria-hidden="true">
            <span>Sen</span><span>Sel</span><span>Rab</span><span>Kam</span><span>Jum</span><span>Sab</span><span>Min</span>
          </div>
          <div class="cal-grid" role="grid" aria-label="Kalender jadwal maintenance ${esc(fmtMonthYear(calMonth))}">
            ${gridCellsHtml}
          </div>
          <footer class="cal-legend">
            <span class="cal-legend__item"><i class="cal-swatch cal-d1"></i>1 jadwal</span>
            <span class="cal-legend__item"><i class="cal-swatch cal-d2"></i>2 jadwal</span>
            <span class="cal-legend__item"><i class="cal-swatch cal-d3"></i>≥3 padat</span>
            <span class="cal-legend__item"><i class="cal-swatch cal-swatch--ov"></i>Lewat tenggat</span>
            <span class="cal-legend__item cal-legend__span">Mulai → Lanjut → Selesai</span>
          </footer>
        </section>

        <aside class="card cal-detail" aria-label="Detail jadwal tanggal terpilih">
          <header class="panel-head">
            <div>
              <h2>${esc(fmtDateFull(calSelectedDate))}</h2>
              <p>${selectedList.length ? `${selectedList.length} pekerjaan maintenance terjadwal` : "Hari kosong tanpa jadwal shutdown"}</p>
            </div>
            ${selectedList.length ? `<span class="cal-day__count ${selectedList.length >= 3 ? "is-high" : selectedList.length === 2 ? "is-mid" : ""}">${selectedList.length}</span>` : ""}
          </header>
          ${selectedList.length >= 2 ? `
            <div class="cal-overlap-warn">
              ${icon.alert}
              <span><strong>${selectedList.length} jadwal berlangsung bersamaan.</strong> Pastikan tidak ada bentrok shutdown utilitas atau akses area.</span>
            </div>` : ""}
          ${detailItemsHtml}
        </aside>
      </div>

      <section class="card">
        <header class="panel-head">
          <div>
            <h2>Daftar Jadwal Bulan ${esc(fmtMonthYear(calMonth))}</h2>
            <p>${monthTickets.length} jadwal maintenance terurut kronologis berdasarkan tanggal mulai.</p>
          </div>
        </header>
        ${agendaListHtml}
      </section>`;
  }

  /* ---------------- 4. Cek Tiket per Bulan (Nomor Tiket Bulanan) ---------------- */
  function getMonthlyGroups() {
    const groups = new Map();
    tickets.forEach((t) => {
      const p = ticketIdParts(t);
      if (!groups.has(p.ym)) {
        groups.set(p.ym, {
          ym: p.ym,
          list: [],
          seqs: [],
          minSeq: Infinity,
          maxSeq: 0,
        });
      }
      const g = groups.get(p.ym);
      g.list.push(t);
      if (p.seq > 0) {
        g.seqs.push(p.seq);
        if (p.seq < g.minSeq) g.minSeq = p.seq;
        if (p.seq > g.maxSeq) g.maxSeq = p.seq;
      }
    });
    for (const g of groups.values()) {
      g.minSeqStr = Number.isFinite(g.minSeq) ? String(g.minSeq).padStart(4, "0") : "—";
      g.maxSeqStr = g.maxSeq > 0 ? String(g.maxSeq).padStart(4, "0") : "—";
      const seen = new Set(g.seqs);
      g.missing = [];
      for (let i = 1; i <= g.maxSeq; i++) {
        if (!seen.has(i)) g.missing.push(String(i).padStart(4, "0"));
      }
      g.nextId = nextTicketId(`${g.ym}-01`);
    }
    const monthsSorted = [...groups.keys()].sort((a, b) => b.localeCompare(a));
    return { groups, monthsSorted };
  }

  function monthlyMatchesQuery(t, rawQ) {
    const q = rawQ.trim().toLowerCase();
    if (!q) return true;
    const p = ticketIdParts(t);
    return [t.id, p.seqStr, `${p.month}-${p.seqStr}`, t.noSurat, t.tenant, t.perihal, t.unit]
      .join(" ")
      .toLowerCase()
      .includes(q);
  }

  function getMonthlyFilteredTickets(ymOverride) {
    const ymTarget = ymOverride ?? monthlySelected;
    const list = tickets.filter((t) => {
      const p = ticketIdParts(t);
      if (ymTarget && ymTarget !== "all" && p.ym !== ymTarget) return false;
      return monthlyMatchesQuery(t, monthlyQuery);
    });
    return list.sort((a, b) => {
      const pa = ticketIdParts(a);
      const pb = ticketIdParts(b);
      const monthCmp = pb.ym.localeCompare(pa.ym);
      if (monthCmp !== 0) return monthCmp;
      if (monthlySort === "seq-desc") return pb.seq - pa.seq || b.id.localeCompare(a.id);
      return pa.seq - pb.seq || a.id.localeCompare(b.id);
    });
  }

  function renderMonthly() {
    const pane = $("#pane-monthly");
    const { groups, monthsSorted } = getMonthlyGroups();
    if (!monthlySelected || (monthlySelected !== "all" && !groups.has(monthlySelected))) {
      monthlySelected = monthsSorted[0] || "all";
    }
    const monthOpts = [`<option value="all" ${monthlySelected === "all" ? "selected" : ""}>Semua Bulan (${tickets.length})</option>`]
      .concat(monthsSorted.map((ym) => {
        const c = groups.get(ym).list.length;
        return `<option value="${esc(ym)}" ${monthlySelected === ym ? "selected" : ""}>${esc(fmtMonthYear(ym))} (${c} tiket)</option>`;
      })).join("");

    pane.innerHTML = `
      <div class="card toolbar-card">
        <div class="toolbar-row--bottom" style="padding-top:0; border-top:0;">
          <div>
            <h2 style="font-size:16px;">Cek Tiket Masuk Berdasarkan Nomor Tiket per Bulan</h2>
            <p style="font-size:12.5px; color:var(--muted); margin-top:2px;">Nomor tiket memakai kode bulan (<span class="mono">IMIP-MNT-YYYY-MM-XXXX</span>) dan reset otomatis ke <span class="mono">0001</span> tiap awal bulan.</p>
          </div>
          <div class="toolbar-actions">
            <button type="button" class="btn btn--excel btn--sm" id="btn-monthly-xls">${icon.dl} Unduh Rekap Bulan (.xls)</button>
            <button type="button" class="btn btn--primary btn--sm" id="btn-admin-new">${icon.plus} Input Tiket</button>
          </div>
        </div>
        <div class="toolbar-row--monthly">
          <div class="field">
            <input id="monthly-search" type="search" placeholder="Cari no. tiket (0002 / 12-0002), surat, atau tenant…" value="${esc(monthlyQuery)}" />
          </div>
          <div class="field">
            <div class="select"><select id="monthly-ym" aria-label="Pilih Bulan Nomor Tiket">${monthOpts}</select></div>
          </div>
          <div class="field">
            <div class="select">
              <select id="monthly-order" aria-label="Urutan Nomor Tiket">
                <option value="seq-asc" ${monthlySort === "seq-asc" ? "selected" : ""}>No. Urut Tiket: 0001 → Terakhir</option>
                <option value="seq-desc" ${monthlySort === "seq-desc" ? "selected" : ""}>No. Urut Tiket: Terakhir → 0001</option>
              </select>
            </div>
          </div>
        </div>
      </div>
      <div class="monthly-strip" id="monthly-cards" role="group" aria-label="Ringkasan Nomor Tiket per Bulan"></div>
      <div id="monthly-results"></div>`;

    renderMonthlyResults();
  }

  function renderMonthlyResults() {
    const cardsEl = $("#monthly-cards");
    const box = $("#monthly-results");
    if (!cardsEl || !box) return;

    const { groups, monthsSorted } = getMonthlyGroups();
    if (!monthlySelected || (monthlySelected !== "all" && !groups.has(monthlySelected))) {
      monthlySelected = monthsSorted[0] || "all";
    }
    const selEl = $("#monthly-ym");
    if (selEl && selEl.value !== monthlySelected) selEl.value = monthlySelected;

    const newAll = tickets.filter((t) => t.stage === 1 && t.decision !== "ditolak").length;
    const allCard = `
      <button type="button" class="month-card ${monthlySelected === "all" ? "is-active" : ""}" data-monthly-ym="all">
        <div class="month-card__top">
          <span class="month-card__title">Semua Bulan</span>
          <span class="month-card__count">${tickets.length} tiket</span>
        </div>
        <span class="month-card__prefix">Lintas ${monthsSorted.length} bulan aktif</span>
        <div class="month-card__meta">
          <span>Reset ke 0001/bln</span>
          <span>${newAll} tiket baru</span>
        </div>
      </button>`;

    const monthCards = monthsSorted.map((ym) => {
      const g = groups.get(ym);
      const nextCode = g.nextId.split("-").pop();
      return `
        <button type="button" class="month-card ${monthlySelected === ym ? "is-active" : ""}" data-monthly-ym="${esc(ym)}">
          <div class="month-card__top">
            <span class="month-card__title">${esc(fmtMonthYear(ym))}</span>
            <span class="month-card__count">${g.list.length} tiket</span>
          </div>
          <span class="month-card__prefix">IMIP-MNT-${esc(ym)}-XXXX</span>
          <div class="month-card__meta">
            <span>No. ${esc(g.minSeqStr)} – ${esc(g.maxSeqStr)}</span>
            <span>Berikutnya: ${esc(nextCode)}</span>
          </div>
        </button>`;
    }).join("");

    cardsEl.innerHTML = allCard + monthCards;

    const rows = getMonthlyFilteredTickets();
    const pg = paginate(rows, monthlyPage, monthlyPageSize);
    monthlyPage = pg.page;

    let bannerLeft = "";
    let bannerRight = "";

    if (monthlySelected !== "all" && groups.has(monthlySelected)) {
      const g = groups.get(monthlySelected);
      bannerLeft = `<strong>${esc(fmtMonthYear(monthlySelected))}</strong> (<span class="mono">IMIP-MNT-${esc(monthlySelected)}-*</span>) · <span>Total <strong>${rows.length}</strong> dari <strong>${g.list.length}</strong> tiket masuk</span>`;
      const seqNote = g.missing.length
        ? `<span class="seq-status seq-status--warn">Nomor urut belum tercatat: ${esc(g.missing.slice(0, 4).join(", "))}${g.missing.length > 4 ? "…" : ""}</span>`
        : `<span class="seq-status seq-status--ok">✓ Urutan 0001–${esc(g.maxSeqStr)} lengkap</span>`;
      bannerRight = `${seqNote}<span class="seq-status seq-status--next">Berikutnya: ${esc(g.nextId)}</span>`;
    } else {
      bannerLeft = `<strong>Semua Bulan</strong> · <span>Total <strong>${rows.length}</strong> dari <strong>${tickets.length}</strong> tiket lintas ${monthsSorted.length} bulan</span>`;
      bannerRight = `<span class="seq-status seq-status--ok">Dikelompokkan &amp; diurutkan per nomor tiket bulanan</span>`;
    }

    const bannerHtml = `
      <div class="seq-banner">
        <div class="seq-banner__left">${bannerLeft}</div>
        <div class="seq-banner__right">${bannerRight}</div>
      </div>`;

    if (!rows.length) {
      const otherHits = monthlySelected !== "all" && monthlyQuery.trim()
        ? tickets.filter((t) => monthlyMatchesQuery(t, monthlyQuery))
        : [];
      box.innerHTML = `
        <div class="card table-card">
          ${bannerHtml}
          <div class="table-empty">
            <p>Tidak ada nomor tiket yang cocok${monthlySelected !== "all" ? ` pada bulan ${esc(fmtMonthYear(monthlySelected))}` : ""}.</p>
            ${otherHits.length ? `
              <div class="monthly-other-hint">
                <span>Ditemukan <strong>${otherHits.length} tiket</strong> cocok pada bulan lain.</span>
                <button type="button" class="linkish" data-monthly-ym="all">Cari di Semua Bulan →</button>
              </div>` : ""}
          </div>
        </div>`;
      return;
    }

    if (window.innerWidth < 768) {
      box.innerHTML = `
        <div class="card table-card">${bannerHtml}</div>
        <div class="queue-cards" style="margin-top:10px;">
          ${pg.items.map((t) => {
            const p = ticketIdParts(t);
            const ov = isOverdueSchedule(t);
            const dur = getDurationDays(t);
            const entered = t.history[0] ? fmtStamp(t.history[0].at) : fmtDate(ticketDateOf(t));
            return `
              <article class="card qcard ${ov ? "is-overdue" : ""}">
                <div class="qcard__top">
                  <div>
                    <div class="priority-item__meta">
                      <span class="seq-pill">#${esc(p.seqStr)}</span>
                      <span class="tk__id ${ov ? "is-overdue" : ""}">${esc(t.id)}</span>
                      ${statusTag(t.stage)}
                      ${ov ? `<span class="overdue-pill">${icon.alert} Lewat ${overdueDays(t)}h</span>` : ""}
                    </div>
                    <h3 class="qcard__title">${esc(t.perihal)}</h3>
                    <p class="qcard__meta">${esc(t.tenant)} · <strong>${esc(t.unit)}</strong></p>
                    <p class="qcard__meta">Surat: <span class="mono">${esc(t.noSurat)}</span> (${fmtDate(ticketDateOf(t))}) · Masuk: ${esc(entered)}</p>
                    <p class="qcard__meta">Jadwal: <strong class="t-date">${esc(fmtSched(t))}</strong> (${dur} hari)</p>
                  </div>
                  <div class="qcard__actions">
                    <button class="btn btn--dark btn--xs" data-open-ticket="${t.id}">Beri Keputusan ↗</button>
                    <button class="btn btn--ghost btn--xs" data-preview-track="${t.id}">${icon.eye} Tracking</button>
                  </div>
                </div>
                <div class="qcard__foot">
                  <span>Urut ${esc(p.month)}/${esc(p.year.slice(2))}</span>
                  <span>Keputusan: ${decBadge(t.decision)}</span>
                </div>
              </article>`;
          }).join("")}
        </div>
        <div class="card pager-card">${renderPager("monthly", pg)}</div>`;
      return;
    }

    box.innerHTML = `
      <div class="card table-card">
        ${bannerHtml}
        <div class="table-wrap">
          <table class="table">
            <thead>
              <tr>
                <th class="th-narrow" style="text-align:center;">Urut</th>
                <th>Nomor Tiket &amp; Masuk</th>
                <th>Surat Permohonan</th>
                <th>Tenant &amp; Perihal</th>
                <th>Jadwal Maintenance</th>
                <th>Tahap &amp; Keputusan</th>
                <th class="ta-r th-narrow">Aksi</th>
              </tr>
            </thead>
            <tbody>
              ${pg.items.map((t) => {
                const p = ticketIdParts(t);
                const ov = isOverdueSchedule(t);
                const dur = getDurationDays(t);
                const entered = t.history[0] ? fmtStamp(t.history[0].at) : fmtDate(ticketDateOf(t));
                return `
                  <tr class="${ov ? "tr-overdue" : ""}">
                    <td class="t-no ${ov ? "is-overdue" : ""}">
                      <span class="seq-pill">#${esc(p.seqStr)}</span>
                      <span class="t-sub">${esc(p.month)}/${esc(p.year.slice(2))}</span>
                    </td>
                    <td>
                      <span class="t-id ${ov ? "is-overdue" : ""}">${esc(t.id)}</span>
                      <span class="t-sub">${esc(entered)}</span>
                    </td>
                    <td>
                      <span class="mono" style="font-size:11.5px; font-weight:600; word-break:break-word;">${esc(t.noSurat)}</span>
                      <span class="t-sub">Tgl: <span class="t-date">${fmtDate(ticketDateOf(t))}</span></span>
                    </td>
                    <td>
                      <strong>${esc(t.perihal)}</strong>
                      <span class="t-sub">${esc(t.tenant)}</span>
                      <span class="t-unit">${esc(t.unit)}</span>
                    </td>
                    <td>
                      <div class="sched-cell">
                        <span class="sched-range ${ov ? "is-overdue" : ""}">${icon.cal} <span>${esc(fmtSched(t))}</span></span>
                        <span class="sched-dur">Durasi: ${dur} hari</span>
                        ${ov ? `<span class="overdue-pill">${icon.alert} Lewat (${overdueDays(t)}h)</span>` : ""}
                      </div>
                    </td>
                    <td>
                      <div style="display:grid; gap:5px; justify-items:start;">
                        ${statusTag(t.stage)}
                        ${decBadge(t.decision)}
                      </div>
                    </td>
                    <td>
                      <div class="t-actions t-actions--stack">
                        <button class="btn btn--dark btn--xs" data-open-ticket="${t.id}">Keputusan ↗</button>
                        <button class="linkish" style="font-size:11.5px;" data-preview-track="${t.id}">Tracking</button>
                      </div>
                    </td>
                  </tr>`;
              }).join("")}
            </tbody>
          </table>
        </div>
        ${renderPager("monthly", pg)}
      </div>`;
  }

  /* ---------------- 5. Laporan & Analitik ---------------- */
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
            <h3>Rekap Pengajuan per Bulan Surat</h3>
            <p class="acard__sub">Volume tiket berdasarkan bulan tanggal surat diajukan.</p>
          </div>
          <div class="bars">
            ${(() => {
              const mm = new Map();
              tickets.forEach((t) => { const m = ticketMonthOf(t); mm.set(m, (mm.get(m) || 0) + 1); });
              const rowsM = [...mm.entries()].sort((a, b) => b[0].localeCompare(a[0]));
              const maxM = Math.max(1, ...rowsM.map(([, c]) => c));
              return rowsM.map(([m, c]) => `
                <div class="bar-row">
                  <div class="bar-row__top"><span>${esc(fmtMonthYear(m))}</span><span class="mono">${c} tiket</span></div>
                  <div class="bar-row__track"><div class="bar-row__fill" style="width:${Math.round((c / maxM) * 100)}%; --tone:var(--orange)"></div></div>
                </div>`).join("");
            })()}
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

  /* ---------------- 6. Master Data ---------------- */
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

  /* ---------------- 7. Pengaturan ---------------- */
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
      "No.", "Nomor Tiket", "Nama Tenant Pelapor", "Nomor Surat", "Tanggal Surat",
      "Perihal", "Unit Maintenance", "Jadwal Maintenance", "Durasi (Hari)",
      "Status Jadwal", "Tahap Alur", "Keputusan", "Nomor Izin",
      "Bukti Surat Warga", "Surat Izin ke Tenant", "Keterangan",
    ];
    const rowsHtml = list.map((t, i) => {
      const ov = isOverdueSchedule(t);
      const cells = [
        i + 1, t.id, t.tenant, t.noSurat, ticketDateOf(t),
        t.perihal, t.unit, fmtSchedIso(t), getDurationDays(t),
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
      monPage = 1;
      renderMonitoringResults();
    } else if (e.target.id === "monthly-search") {
      monthlyQuery = e.target.value;
      monthlyPage = 1;
      renderMonthlyResults();
    }
  });

  adminBody.addEventListener("change", (e) => {
    if (e.target.id === "mon-month") { monMonth = e.target.value; monPage = 1; renderMonitoringResults(); }
    else if (e.target.id === "mon-sort") { monSort = e.target.value; monPage = 1; renderMonitoringResults(); }
    else if (e.target.id === "mon-tenant") { monTenant = e.target.value; monPage = 1; renderMonitoringResults(); }
    else if (e.target.id === "mon-decision") { monDecision = e.target.value; monPage = 1; renderMonitoringResults(); }
    else if (e.target.id === "mon-page-size") { monPageSize = +e.target.value || 20; monPage = 1; renderMonitoringResults(); }
    else if (e.target.id === "monthly-ym") { monthlySelected = e.target.value; monthlyPage = 1; renderMonthlyResults(); }
    else if (e.target.id === "monthly-order") { monthlySort = e.target.value; monthlyPage = 1; renderMonthlyResults(); }
    else if (e.target.id === "monthly-page-size") { monthlyPageSize = +e.target.value || 20; monthlyPage = 1; renderMonthlyResults(); }
    else if (e.target.id === "cal-tenant") { calTenant = e.target.value; renderCalendarBody(); }
    else if (e.target.id === "cal-unit") { calUnit = e.target.value; renderCalendarBody(); }
    else if (e.target.id === "cal-show-done") { calShowDone = e.target.checked; renderCalendarBody(); }
  });

  adminBody.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      const cell = e.target.closest(".cal-day[data-cal-date]");
      if (cell && e.target === cell) {
        e.preventDefault();
        calSelectedDate = cell.dataset.calDate;
        const ym = calSelectedDate.slice(0, 7);
        if (ym !== calMonth) calMonth = ym;
        renderCalendarBody();
      }
    }
  });

  adminBody.addEventListener("click", (e) => {
    const jumpTab = e.target.closest("[data-jump-tab]");
    if (jumpTab) {
      setAdminTab(jumpTab.dataset.jumpTab);
      return;
    }

    const jumpAct = e.target.closest("[data-jump-action]");
    if (jumpAct) {
      monStage = "all";
      monMonth = "all";
      monDecision = jumpAct.dataset.jumpAction === "waiting" ? "menunggu" : "all";
      monTenant = "all";
      monQuery = "";
      monSort = "priority";
      monPage = 1;
      setAdminTab("monitoring");
      return;
    }

    const jump = e.target.closest("[data-jump-stage]");
    if (jump) {
      monStage = jump.dataset.jumpStage;
      monMonth = "all";
      monDecision = "all";
      monTenant = "all";
      monQuery = "";
      monSort = "priority";
      monPage = 1;
      setAdminTab("monitoring");
      return;
    }

    // 1-click Reset Filter (Monitoring & Calendar)
    if (e.target.closest("#btn-mon-reset, [data-reset-mon]")) {
      monStage = "all";
      monMonth = "all";
      monDecision = "all";
      monTenant = "all";
      monQuery = "";
      monSort = "priority";
      monPage = 1;
      renderMonitoring();
      toast("Filter Monitoring dikembalikan ke default.");
      return;
    }
    if (e.target.closest("#btn-cal-reset, [data-reset-cal]")) {
      calTenant = "all";
      calUnit = "all";
      calShowDone = true;
      renderCalendar();
      toast("Filter Kalender dikembalikan ke default.");
      return;
    }

    // Calendar navigation & selection
    if (e.target.closest("#cal-prev")) {
      calMonth = shiftMonth(ensureCalMonth(), -1);
      calSelectedDate = "";
      renderCalendarBody();
      return;
    }
    if (e.target.closest("#cal-next")) {
      calMonth = shiftMonth(ensureCalMonth(), 1);
      calSelectedDate = "";
      renderCalendarBody();
      return;
    }
    if (e.target.closest("#cal-today")) {
      const tIso = today();
      calMonth = tIso.slice(0, 7);
      calSelectedDate = tIso;
      renderCalendarBody();
      return;
    }
    const calTicketBtn = e.target.closest("[data-cal-ticket]");
    if (calTicketBtn) {
      e.stopPropagation();
      openTicketModal(calTicketBtn.dataset.calTicket);
      return;
    }
    const calDateBtn = e.target.closest("[data-cal-date]");
    if (calDateBtn && !calDateBtn.disabled) {
      calSelectedDate = calDateBtn.dataset.calDate;
      const ym = calSelectedDate.slice(0, 7);
      if (ym !== calMonth) calMonth = ym;
      renderCalendarBody();
      return;
    }

    // Pagination buttons
    const pagerBtn = e.target.closest("[data-pager]");
    if (pagerBtn && !pagerBtn.disabled) {
      const target = pagerBtn.dataset.pager;
      const nextP = +pagerBtn.dataset.page || 1;
      if (target === "mon") {
        monPage = nextP;
        renderMonitoringResults();
        $("#mon-content")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      } else if (target === "monthly") {
        monthlyPage = nextP;
        renderMonthlyResults();
        $("#monthly-results")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
      return;
    }

    const mPick = e.target.closest("[data-monthly-ym]");
    if (mPick) {
      monthlySelected = mPick.dataset.monthlyYm;
      monthlyPage = 1;
      const sel = $("#monthly-ym");
      if (sel) sel.value = monthlySelected;
      renderMonthlyResults();
      return;
    }

    const stChip = e.target.closest("#mon-chips [data-stage]");
    if (stChip) { monStage = stChip.dataset.stage; monPage = 1; renderMonitoringResults(); return; }

    const modeBtn = e.target.closest("[data-mode]");
    if (modeBtn) {
      monModeManual = true;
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
    if (e.target.closest("#btn-monthly-xls")) {
      const suffix = monthlySelected === "all" ? "Semua_Bulan" : monthlySelected;
      exportTicketsExcel(getMonthlyFilteredTickets(), `Rekap_Tiket_Masuk_${suffix}_IMIP`);
      return;
    }
    if (e.target.closest("#btn-analytics-xls")) { exportTicketsExcel(tickets, "Rekap_Analitik_IMIP"); return; }
    if (e.target.closest("#btn-analytics-print")) { window.print(); return; }

    if (e.target.closest("#btn-admin-new")) {
      openAdminCreateModal();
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
      monStage = "all";
      monMonth = "all";
      monPage = 1;
      monthlySelected = "";
      monthlyQuery = "";
      monthlyPage = 1;
      calMonth = "";
      calSelectedDate = "";
      calTenant = "all";
      calUnit = "all";
      calShowDone = true;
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
  $("#btn-ac-nosurat").addEventListener("click", () => {
    $("#ac-nosurat").value = genLetterNo($("#ac-tenant").value, $("#ac-tglsurat").value || today());
  });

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
    const stamp = nowWita();
    const d = stamp.slice(0, 10);
    const tglSurat = $("#ac-tglsurat").value || d;
    const id = nextTicketId(tglSurat);
    const st = +$("#ac-stage").value || 2;
    const hist = [{ stage: 1, at: stamp, note: `Dicatat oleh admin (${getAdminUser() || "IMIP"}) dari pengajuan surat.` }];
    if (st === 2) hist.push({ stage: 2, at: stamp, note: STAGE_NOTES[2] });

    tickets.push(normalizeTicket({
      id,
      noSurat,
      tglSurat,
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
    monMonth = "all";
    monPage = 1;
    monthlySelected = ticketIdParts({ id, tglSurat }).ym;
    monthlyQuery = "";
    monthlyPage = 1;
    if (adminTab === "calendar" && mulai) {
      calMonth = mulai.slice(0, 7);
      calSelectedDate = mulai.slice(0, 10);
    }
    renderAdmin();
    toast(`Tiket ${id} berhasil dibuat.`);
  });

  // Responsif otomatis mode kartu/tabel saat ukuran layar berubah
  let resizeTimer;
  let lastMobile = window.innerWidth < 768;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      const nowMobile = window.innerWidth < 768;
      if (nowMobile !== lastMobile) {
        lastMobile = nowMobile;
        if (currentView === "admin") {
          if (adminTab === "monitoring" && !monModeManual) renderMonitoringResults();
          else if (adminTab === "monthly") renderMonthlyResults();
        }
      }
    }, 140);
  });

  /* ---------------- Init ---------------- */
  syncAdminButton();
  const initial = location.hash.replace("#", "");
  setView(["ajukan", "tracking", "admin"].includes(initial) && (initial !== "admin" || isAdmin()) ? initial : "ajukan", { scroll: false });
})();
