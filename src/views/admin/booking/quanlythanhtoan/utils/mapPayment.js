// src/views/admin/booking/quanlythanhtoan/utils/mapPayment.js
import { formatDate, formatTime } from "../constants";

// ─── Map dữ liệu API → giao dịch hiển thị ───────────────────────────────────
export const mapPayment = (item) => {
  const ticket = item.ticket;
  const showtime = ticket?.showtime;
  const movie = showtime?.movie;
  const user = ticket?.user;
  const seat = ticket?.seat;
  const room = seat?.room;
  const cinema = room?.cinema;

  const seatList = [];
  const comboItems = [];
  let comboPrice = 0;

  ticket?.orderdetails?.forEach((od) => {
    if (od.TicketId) {
      const s = od.ticket?.seat;
      if (s) seatList.push(`${s.Row}${s.Number}`);
    } else if (od.ItemId) {
      comboPrice += od.Price * od.Quantity;
      comboItems.push({
        name: od.item?.Name || od.fooddrink?.Name || `Combo #${od.ItemId}`,
        qty: od.Quantity,
        price: od.Price,
      });
    }
  });

  const showStart = showtime?.StartTime ? String(showtime.StartTime).replace(" ", "T") : null;

  return {
    paymentId: item.PaymentId,
    id: `PAY-${String(item.PaymentId).padStart(6, "0")}`,
    orderId: `ORD-${String(item.TicketId).padStart(6, "0")}`,
    date: formatDate(item.PaymentDate || item.CreatedAt),
    time: formatTime(item.PaymentDate || item.CreatedAt),
    customer: user?.FullName || "Khách vãng lai",
    phone: user?.PhoneNumber || "—",
    email: user?.Email || "—",
    movie: movie?.Title || "Không xác định",
    cinema: cinema?.Name || "Gấu Phim",
    room: room?.Name || "—",
    showDate: formatDate(showStart),
    showTime: formatTime(showStart),
    seats: seatList.length > 0 ? seatList.join(", ") : "—",
    seatList,
    comboItems,
    ticketAmt: item.Amount - comboPrice,
    combo: comboPrice,
    totalAmt: item.Amount,
    method: item.PaymentMethod,
    status: item.PaymentStatus,
  };
};