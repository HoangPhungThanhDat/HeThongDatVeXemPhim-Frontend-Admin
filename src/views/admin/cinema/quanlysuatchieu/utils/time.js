export const pad = (n) => String(n).padStart(2, "0");

// Chấp nhận "2026-10-23 14:30:00", "2026-10-23T14:30", "23-10-2026 14:30:00"
export function parseDT(v) {
  if (!v) return null;
  if (v instanceof Date) return isNaN(v.getTime()) ? null : v;
  const s = String(v).trim().replace(" ", "T");
  const m = s.match(/^(\d{2})-(\d{2})-(\d{4})T(.+)$/);
  const d = new Date(m ? `${m[3]}-${m[2]}-${m[1]}T${m[4]}` : s);
  return isNaN(d.getTime()) ? null : d;
}

export const toDateKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const toInputDT = (d) => `${toDateKey(d)}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
export const fmtTime = (d) => (d ? `${pad(d.getHours())}:${pad(d.getMinutes())}` : "--:--");
export const fmtDate = (d) => (d ? d.toLocaleDateString("vi-VN") : "N/A");
export const fmtMoney = (n) => (n || n === 0 ? `${Number(n).toLocaleString("vi-VN")}đ` : "N/A");
export const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
export const durationMin = (a, b) => (a && b ? Math.round((b - a) / 60000) : 0);
export const fmtDuration = (m) => (m ? `${Math.floor(m / 60)}g ${pad(m % 60)}p` : "—");

// Trả về Set<ShowtimeId> của các suất bị chồng giờ trong cùng một phòng
export function findConflicts(list) {
  const byRoom = {};
  list.forEach((s) => {
    if (s.Status === "Cancelled") return;
    const a = parseDT(s.StartTime), b = parseDT(s.EndTime);
    if (!a || !b) return;
    (byRoom[s.RoomId] = byRoom[s.RoomId] || []).push({ id: s.ShowtimeId, a, b });
  });
  const out = new Set();
  Object.values(byRoom).forEach((arr) => {
    arr.sort((x, y) => x.a - y.a);
    let last = null;
    arr.forEach((cur) => {
      if (last && cur.a < last.b) { out.add(cur.id); out.add(last.id); }
      if (!last || cur.b > last.b) last = cur;
    });
  });
  return out;
}