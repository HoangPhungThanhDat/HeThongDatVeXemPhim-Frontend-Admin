// src/views/admin/booking/quanlythanhtoan/constants.js
import {
  MdCreditCard, MdPhoneAndroid,
} from "react-icons/md";
import {
  FaMoneyBillWave, FaUniversity, FaWallet,
} from "react-icons/fa";

// ─── Dark Mode Colors ──────────────────────────────────────────────────────
export const DARK = {
  bg: "#0a0a18", bgCard: "#16213e", bgDark: "#0f0f1a", bgDeep: "#05050a",
  ink: "#f7fafc", ink2: "#e2e8f0", ink3: "#a0aec0", ink4: "#718096", ink5: "#4a5568", ink6: "#2d3748",
};

// ─── Payment method config ──────────────────────────────────────────────────
export const METHOD_CONFIG = {
  "VNPAY":      { label: "VNPAY", color: "#059669", bg: "#ecfdf5", border: "#6ee7b7", icon: FaUniversity },
  "Momo":       { label: "Momo", color: "#a50064", bg: "#fdf2f8", border: "#f9a8d4", icon: MdPhoneAndroid },
  "ZaloPay":    { label: "ZaloPay", color: "#0068ff", bg: "#eff6ff", border: "#93c5fd", icon: FaWallet },
  "Cash":       { label: "Tiền mặt", color: "#059669", bg: "#ecfdf5", border: "#6ee7b7", icon: FaMoneyBillWave },
  "CreditCard": { label: "Thẻ tín dụng", color: "#db2777", bg: "#fdf2f8", border: "#f9a8d4", icon: MdCreditCard },
};

export const STATUS_CONFIG = {
  "Success": { label: "Thành công", color: "#059669", bg: "#ecfdf5", border: "#6ee7b7", dot: "#10b981" },
  "Pending": { label: "Đang xử lý", color: "#b45309", bg: "#fffbeb", border: "#fcd34d", dot: "#f59e0b" },
  "Failed":  { label: "Thất bại", color: "#dc2626", bg: "#fef2f2", border: "#fca5a5", dot: "#ef4444" },
};

export const CINEMAS = ["Tất cả", "Gấu Phim BMT", "Gấu Phim HCM", "Gấu Phim HN", "Gấu Phim ĐN"];

export const PAGE_SIZE = 15;

export const fmt = (n) => (n || 0).toLocaleString("vi-VN") + "₫";

export const formatDate = (dateString) => {
  if (!dateString) return "—";
  const d = new Date(dateString);
  if (isNaN(d)) return "—";
  return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`;
};

export const formatTime = (dateString) => {
  if (!dateString) return "—";
  const d = new Date(dateString);
  if (isNaN(d)) return "—";
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
};