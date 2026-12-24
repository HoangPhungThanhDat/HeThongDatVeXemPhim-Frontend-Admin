// src/views/admin/quanlylichchieudinhky/components/ScheduleCard.jsx

import React, { useState } from "react";
import { DAYS_VI, REVERSE_DAYS_MAP, fmt } from "../constants";
import { StatusBadge } from "./shared/StatusBadge";
import { Btn } from "./mini/Btn";
import { Pill } from "./mini/Pill";

export const ScheduleCard = ({ 
  sch, index, onView, onEdit, onClone, onToggle, onDelete, getMovieTitle, getRoomName, isDark 
}) => {
  const [h, setH] = useState(false);
  
  // ─── Bảng màu động ─────────────────────────────────────────────────────
  const C = {
    bg: isDark ? "#0f1f3a" : "#ffffff",
    bgSub: isDark ? "#0a1f35" : "#f3f4f6",
    border: isDark ? "#1a3a5c" : "#f3f4f6",
    borderSub: isDark ? "#1a3a5c" : "#d1d5db",
    text: isDark ? "#e8f4f8" : "#111827",
    textMuted: isDark ? "#88b4d8" : "#6b7280",
    textLight: isDark ? "#5a8ab5" : "#9ca3af",
    accent: isDark ? "#4a9eff" : "#f97316",
    accentBg: isDark ? "rgba(74,158,255,0.12)" : "#f9731618",
    accentBorder: isDark ? "rgba(74,158,255,0.3)" : "#f9731630",
    priceBg: isDark ? "rgba(74,158,255,0.12)" : "#fff3e8",
    priceBorder: isDark ? "rgba(74,158,255,0.3)" : "#fed7aa",
    priceText: isDark ? "#6ab0ff" : "#f97316",
    priceLabel: isDark ? "#88b4d8" : "#ea6c0a",
    daysBg: isDark ? "#0a1f35" : "#f3f4f6",
    daysBorder: isDark ? "#1a3a5c" : "#d1d5db",
    dayActive: isDark ? "#4a9eff" : "#f97316",
    dayActiveShadow: isDark ? "0 2px 6px rgba(74,158,255,0.3)" : "0 2px 6px rgba(249,115,22,0.3)",
    timeBg1: isDark ? "rgba(74,158,255,0.12)" : "#fff3e8",
    timeBg2: isDark ? "rgba(124,58,237,0.15)" : "#f5f3ff",
    timeBorder1: isDark ? "rgba(74,158,255,0.3)" : "#fed7aa",
    timeBorder2: isDark ? "rgba(124,58,237,0.3)" : "#ddd6fe",
    timeText1: isDark ? "#6ab0ff" : "#f97316",
    timeText2: isDark ? "#a78bfa" : "#7c3aed",
    cinemaBg: isDark ? "rgba(74,158,255,0.12)" : "#eff6ff",
    cinemaBorder: isDark ? "rgba(74,158,255,0.3)" : "#bfdbfe",
    cinemaLabel: isDark ? "#6ab0ff" : "#2563eb",
    validityBg: isDark ? "#0a1f35" : "#f3f4f6",
    validityBorder: isDark ? "#1a3a5c" : "#d1d5db",
    footerBorder: isDark ? "#1a3a5c" : "#f3f4f6",
  };
  
  const daysOfWeek = Array.isArray(sch.DaysOfWeek) ? sch.DaysOfWeek : [];
  const daysVI = daysOfWeek.map(d => REVERSE_DAYS_MAP[d] || d);
  const dayIndices = daysVI.map(d => {
    const map = { "Chủ nhật": 0, "Thứ 2": 1, "Thứ 3": 2, "Thứ 4": 3, "Thứ 5": 4, "Thứ 6": 5, "Thứ 7": 6 };
    return map[d] !== undefined ? map[d] : 0;
  });

  const startTime = sch.StartTime?.slice(0, 5) || "--:--";
  const endTime = sch.EndTime?.slice(0, 5) || "--:--";

  return (
    <div
      onMouseEnter={() => setH(true)}
      onMouseLeave={() => setH(false)}
      style={{
        background: C.bg, borderRadius: 16,
        border: h ? `1.5px solid ${C.accent}` : `1.5px solid ${C.border}`,
        boxShadow: h 
          ? (isDark ? `0 6px 28px rgba(74,158,255,0.15)` : `0 6px 28px rgba(249,115,22,.10)`) 
          : (isDark ? "0 2px 8px rgba(0,0,0,.3)" : "0 2px 8px rgba(0,0,0,.05)"),
        transition: "all 0.2s", overflow: "hidden",
        animation: `gfadeUp 0.38s ease ${index * 0.06}s both`,
      }}
    >
      <div style={{ height: 3, background: h ? `linear-gradient(90deg, ${C.accent}, ${isDark ? '#6ab0ff' : '#fbbf24'})` : `linear-gradient(90deg, ${C.accent}40, transparent)`, transition: "all 0.2s" }} />
      
      <div style={{ padding: "18px 22px" }}>
        {/* Header */}
        <div style={{ display: "flex", alignItems: "flex-start", gap: 16, marginBottom: 16, flexWrap: "wrap" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, flex: "1 1 220px", minWidth: 0 }}>
            
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 15, fontWeight: 800, color: C.text, lineHeight: 1.25, marginBottom: 4, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                {getMovieTitle(sch.MovieId)}
              </div>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                <Pill color={C.textMuted} bg={C.bgSub} border={C.borderSub} size="sm">ID: #{sch.ScheduleId}</Pill>
              </div>
            </div>
          </div>

          <div style={{ display: "flex", gap: 8, flex: "1 1 160px", alignItems: "center", flexWrap: "wrap" }}>
            <div style={{ padding: "8px 12px", borderRadius: 10, background: C.cinemaBg, border: `1px solid ${C.cinemaBorder}` }}>
              <div style={{ fontSize: 9.5, fontWeight: 800, letterSpacing: "0.8px", textTransform: "uppercase", color: C.cinemaLabel, marginBottom: 2 }}>Rạp</div>
              <div style={{ fontSize: 12.5, fontWeight: 700, color: C.text }}>{getRoomName(sch.RoomId)}</div>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 10, flexShrink: 0 }}>
            <StatusBadge status={sch.Status} isDark={isDark} />
          </div>
        </div>

        {/* Content */}
        <div style={{ display: "flex", gap: 14, flexWrap: "wrap", alignItems: "stretch", marginBottom: 16 }}>
          {/* Days */}
          <div style={{ flex: "1 1 200px", padding: "12px 14px", borderRadius: 12, background: C.daysBg, border: `1px solid ${C.daysBorder}` }}>
            <div style={{ fontSize: 9.5, fontWeight: 800, letterSpacing: "1px", textTransform: "uppercase", color: C.textLight, marginBottom: 9 }}>Ngày chiếu / tuần</div>
            <div style={{ display: "flex", gap: 5, flexWrap: "wrap" }}>
              {[0, 1, 2, 3, 4, 5, 6].map(d => {
                const active = dayIndices.includes(d);
                const weekend = d === 0 || d === 6;
                return (
                  <div key={d} style={{
                    width: 32, height: 32, borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 10.5, fontWeight: 800,
                    background: active ? C.dayActive : C.bg,
                    color: active ? "#fff" : weekend ? C.accent : C.textLight,
                    border: `1.5px solid ${active ? C.dayActive : C.borderSub}`,
                    boxShadow: active ? C.dayActiveShadow : "none",
                  }}>
                    {DAYS_VI[d]}
                  </div>
                );
              })}
            </div>
            <div style={{ fontSize: 11, color: C.textMuted, marginTop: 8, fontWeight: 500 }}>
              {daysVI.join(" · ") || "Chưa có ngày"}
            </div>
          </div>

          {/* Giờ hoạt động */}
          <div style={{ flex: "1 1 200px", padding: "12px 14px", borderRadius: 12, background: C.daysBg, border: `1px solid ${C.daysBorder}` }}>
            <div style={{ fontSize: 9.5, fontWeight: 800, letterSpacing: "1px", textTransform: "uppercase", color: C.textLight, marginBottom: 9 }}>Khung giờ hoạt động</div>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ padding: "4px 10px", borderRadius: 7, fontSize: 13, fontWeight: 800, background: C.timeBg1, color: C.timeText1, border: `1px solid ${C.timeBorder1}` }}>
                {startTime}
              </span>
              <span style={{ fontSize: 12, color: C.textLight }}>đến</span>
              <span style={{ padding: "4px 10px", borderRadius: 7, fontSize: 13, fontWeight: 800, background: C.timeBg2, color: C.timeText2, border: `1px solid ${C.timeBorder2}` }}>
                {endTime}
              </span>
            </div>
            <div style={{ fontSize: 11, color: C.textMuted, marginTop: 8, fontWeight: 500 }}>
              Tổng cộng {daysOfWeek.length} ngày chiếu / tuần
            </div>
          </div>

          {/* Price & Validity */}
          <div style={{ flex: "1 1 150px", display: "flex", flexDirection: "column", gap: 8 }}>
            <div style={{ flex: 1, padding: "12px 14px", borderRadius: 12, background: C.priceBg, border: `1px solid ${C.priceBorder}` }}>
              <div style={{ fontSize: 9.5, fontWeight: 800, letterSpacing: "1px", textTransform: "uppercase", color: C.priceLabel, marginBottom: 6 }}>Giá vé</div>
              <div style={{ fontSize: 18, fontWeight: 900, color: C.priceText, letterSpacing: "-0.5px" }}>{fmt(sch.Price || 0)}</div>
            </div>
            <div style={{ padding: "10px 14px", borderRadius: 12, background: C.validityBg, border: `1px solid ${C.validityBorder}` }}>
              <div style={{ fontSize: 9.5, fontWeight: 800, letterSpacing: "1px", textTransform: "uppercase", color: C.textLight, marginBottom: 4 }}>Hiệu lực</div>
              <div style={{ fontSize: 11.5, fontWeight: 700, color: C.text }}>{sch.StartDate?.split('T')[0] || sch.StartDate}</div>
              <div style={{ fontSize: 11, color: C.textLight }}>→ {sch.EndDate?.split('T')[0] || sch.EndDate}</div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", borderTop: `1px solid ${C.footerBorder}`, paddingTop: 14 }}>
          <div style={{ flex: 1, display: "flex", gap: 8, flexWrap: "wrap" }}>
            <Btn variant="ghost" size="sm" icon="👁" onClick={() => onView(sch)} isDark={isDark}>Xem chi tiết</Btn>
            <Btn variant="primary" size="sm" icon="✏️" onClick={() => onEdit(sch)} isDark={isDark}>Chỉnh sửa</Btn>
            <Btn variant={sch.Status === "Active" ? "warn" : "ghost"} size="sm" icon={sch.Status === "Active" ? "⏸" : "▶"} onClick={() => onToggle(sch.ScheduleId, sch.Status)} isDark={isDark}>
              {sch.Status === "Active" ? "Tạm dừng" : "Kích hoạt"}
            </Btn>
            <Btn variant="danger" size="sm" icon="🗑" onClick={() => onDelete(sch.ScheduleId)} isDark={isDark}>Xóa</Btn>
          </div>
        </div>
      </div>
    </div>
  );
};