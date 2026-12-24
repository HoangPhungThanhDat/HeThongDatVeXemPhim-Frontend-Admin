// src/views/admin/quanlyve/components/TicketEdit.jsx
import React, { useState, useEffect, useMemo } from "react";
import {
  Box, Flex, Grid, Text, Button, Icon, Select, Textarea, Tooltip, Spinner,
  useColorModeValue, useToast,
} from "@chakra-ui/react";
import {
  MdArrowBack, MdChevronRight, MdCheck, MdTheaters, MdArrowForward, MdRefresh,
} from "react-icons/md";
import ShowtimeSeatApi from "api/booking/ShowtimeSeatApi";

const ORANGE = "#f97316";
const NUM = { fontVariantNumeric: "tabular-nums" };
const AISLE_EVERY = 4;

const STATUS_OPTIONS = ["Đã thanh toán", "Đã check-in", "Chờ xử lý", "Đã hủy", "Hết hạn"];

const statusColor = (status) => {
  const s = String(status || "").toLowerCase();
  if (s.includes("hủy") || s.includes("hết hạn")) return "#ef4444";
  if (s.includes("check-in")) return "#3b82f6";
  if (s.includes("thanh toán")) return "#10b981";
  return "#f59e0b";
};

// ─── Thành phần nhỏ ────────────────────────────────────────────────────────
const Card = ({ t, title, desc, right, children }) => (
  <Box bg={t.card} border="1px solid" borderColor={t.border} borderRadius="12px" overflow="hidden">
    <Flex align="center" justify="space-between" gap="12px" px="22px" py="15px" borderBottom="1px solid" borderColor={t.border}>
      <Box>
        <Text fontSize="15px" fontWeight="700" color={t.text}>{title}</Text>
        {desc && <Text fontSize="13px" color={t.sub} mt="2px">{desc}</Text>}
      </Box>
      {right}
    </Flex>
    <Box p="22px">{children}</Box>
  </Box>
);

const KV = ({ t, label, children, last }) => (
  <Flex justify="space-between" align="flex-start" gap="14px" py="10px" borderBottom={last ? "none" : "1px solid"} borderColor={t.border}>
    <Text fontSize="13px" color={t.sub} flexShrink="0">{label}</Text>
    <Text fontSize="13.5px" fontWeight="600" color={t.text} textAlign="right" sx={NUM}>{children || "—"}</Text>
  </Flex>
);

const Dot = ({ color }) => <Box w="7px" h="7px" borderRadius="full" bg={color} flexShrink="0" />;

// ─── Component chính ───────────────────────────────────────────────────────
export const TicketEdit = ({ ticket, onBack, onSave }) => {
  const toast = useToast();

  // Toàn bộ hook màu đặt ở đầu component
  const t = {
    card: useColorModeValue("#ffffff", "#0b1437"),
    input: useColorModeValue("#ffffff", "#1B254B"),
    faint: useColorModeValue("#f8fafc", "#111c44"),
    border: useColorModeValue("#e5e9f0", "#2D3A6B"),
    text: useColorModeValue("#0f172a", "#f1f5ff"),
    sub: useColorModeValue("#64748b", "#9fb0d9"),
    hover: useColorModeValue("#f1f5f9", "#16224f"),
    seatOrig: useColorModeValue("#ea580c", "#fdba74"),
    bar: useColorModeValue("0 8px 24px rgba(15,23,42,0.08)", "0 8px 24px rgba(0,0,0,0.4)"),
  };

  const [selectedSeat, setSelectedSeat] = useState(ticket?.seat || "");
  const [status, setStatus] = useState(ticket?.status || "Đã thanh toán");
  const [note, setNote] = useState(ticket?.note || "");
  const [seats, setSeats] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showtimeId, setShowtimeId] = useState(null);

  const fetchAllSeats = async (id) => {
    if (!id) return;
    setLoading(true);
    try {
      const response = await ShowtimeSeatApi.getPaged({ showtimeId: id, limit: 200 });
      let data = response?.data?.data || response?.data || response || [];
      if (!Array.isArray(data)) data = [];
      setSeats(data);
    } catch (err) {
      console.error("Lỗi tải ghế:", err);
      toast({
        title: "Lỗi tải ghế",
        description: err.response?.data?.message || "Không thể tải danh sách ghế",
        status: "error", duration: 3000, isClosable: true,
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const id = ticket?.showtimeId || ticket?.ShowtimeId || ticket?.showtime?.ShowtimeId || ticket?.Showtime?.ShowtimeId;
    if (id) { setShowtimeId(id); fetchAllSeats(id); }
  }, [ticket]); // eslint-disable-line

  // ─── Lưu: giữ nguyên cấu trúc dữ liệu gửi đi ───
  const handleSave = () => {
    const labelOf = (item) => {
      const d = item.Seat || item.seat || {};
      return `${d.Row || ""}${d.Number || ""}`;
    };
    const idsOf = (item) => {
      const d = item.Seat || item.seat || {};
      return {
        seatId: d.SeatId || d.id || item.SeatId || item.id,
        showtimeSeatId: item.ShowtimeSeatId || item.id,
      };
    };

    const found = seats.find((i) => labelOf(i) === selectedSeat);
    const oldFound = seats.find((i) => labelOf(i) === ticket?.seat);
    const next = found ? idsOf(found) : {};
    const prev = oldFound ? idsOf(oldFound) : {};

    onSave({
      id: ticket.id,
      userId: ticket.userId,
      showtimeId: ticket.showtimeId || showtimeId,
      seatId: next.seatId ?? null,
      status,
      note,
      seat: selectedSeat,
      oldSeatId: prev.seatId ?? null,
      oldShowtimeSeatId: prev.showtimeSeatId ?? null,
      newShowtimeSeatId: next.showtimeSeatId ?? null,
      code: ticket.code,
      customer: ticket.customer,
      email: ticket.email,
      phone: ticket.phone,
      movie: ticket.movie,
      showtime: ticket.showtime,
      price: ticket.price,
      combo: ticket.combo,
      qr: ticket.qr,
      showtimeSeatId: ticket.showtimeSeatId,
    });
  };

  // ─── Dữ liệu sơ đồ ghế ───
  const { rows, available, reserved } = useMemo(() => {
    const byRow = {};
    let av = 0, rs = 0;
    seats.forEach((item) => {
      const d = item.Seat || item.seat || {};
      const row = d.Row || d.row || "A";
      const number = d.Number || d.number || 0;
      const st = item.Status || item.status || "Available";
      const isAvail = String(st).toLowerCase() === "available";
      isAvail ? av++ : rs++;
      (byRow[row] = byRow[row] || []).push({ row, number, key: item.ShowtimeSeatId || item.id, isAvail });
    });
    const sorted = Object.keys(byRow).sort().map((r) => {
      const list = byRow[r].sort((a, b) => a.number - b.number);
      const chunks = [];
      for (let i = 0; i < list.length; i += AISLE_EVERY) chunks.push(list.slice(i, i + AISLE_EVERY));
      return { row: r, chunks };
    });
    return { rows: sorted, available: av, reserved: rs };
  }, [seats]);

  // ─── Thay đổi so với bản gốc ───
  const changes = [];
  if (selectedSeat !== (ticket?.seat || "")) changes.push({ label: "Ghế", from: ticket?.seat || "—", to: selectedSeat || "—" });
  if (status !== (ticket?.status || "")) changes.push({ label: "Trạng thái", from: ticket?.status || "—", to: status, color: statusColor(status) });
  if (note !== (ticket?.note || "")) changes.push({ label: "Ghi chú", from: null, to: "Đã cập nhật" });
  const dirty = changes.length > 0;

  const fieldProps = {
    bg: t.input, color: t.text, borderColor: t.border, borderRadius: "10px", fontSize: "14px",
    _hover: { borderColor: ORANGE },
    _focusVisible: { borderColor: ORANGE, boxShadow: "0 0 0 3px rgba(249,115,22,0.15)" },
  };

  // ─── Một ô ghế ───
  const renderSeat = (s) => {
    const label = `${s.row}${s.number}`;
    const isSel = label === selectedSeat;
    const isOrig = label === ticket?.seat;
    let style, tip;
    if (isSel) {
      style = { bg: ORANGE, color: "white", borderColor: ORANGE, boxShadow: "0 0 0 3px rgba(249,115,22,0.25)" };
      tip = `Ghế ${label} · ${isOrig ? "Ghế hiện tại" : "Ghế mới"}`;
    } else if (isOrig) {
      style = { bg: "#f9731614", color: t.seatOrig, borderColor: ORANGE, borderStyle: "dashed" };
      tip = `Ghế ${label} · Ghế hiện tại`;
    } else if (s.isAvail) {
      style = { bg: t.input, color: t.text, borderColor: t.border, _hover: { borderColor: ORANGE, color: ORANGE, bg: "#f9731610" } };
      tip = `Ghế ${label} · Trống`;
    } else {
      style = { bg: t.faint, color: t.sub, borderColor: "transparent", opacity: 0.55, cursor: "not-allowed" };
      tip = `Ghế ${label} · Đã đặt`;
    }
    return (
      <Tooltip key={s.key} label={tip} hasArrow openDelay={250}>
        <Box as="button" type="button" w={{ base: "30px", md: "36px" }} h={{ base: "30px", md: "36px" }}
          borderRadius="8px" border="1.5px solid" fontSize="12px" fontWeight="700" transition="all 0.12s"
          disabled={!s.isAvail && !isOrig}
          onClick={() => { if (s.isAvail || isOrig) setSelectedSeat(label); }}
          sx={NUM} {...style}>
          {s.number}
        </Box>
      </Tooltip>
    );
  };

  const LegendItem = ({ children, box }) => (
    <Flex align="center" gap="7px">
      <Box w="16px" h="16px" borderRadius="5px" border="1.5px solid" {...box} />
      <Text fontSize="12.5px" color={t.sub}>{children}</Text>
    </Flex>
  );

  return (
    <Box pt="0" pb="40px" maxW="1180px" mx="auto">
      {/* Breadcrumb */}
      <Flex align="center" gap="4px" fontSize="13px" color={t.sub} mb="14px" wrap="wrap">
        <Text>Vé &amp; Đơn hàng</Text>
        <Icon as={MdChevronRight} boxSize="16px" />
        <Text as="button" onClick={onBack} _hover={{ color: t.text, textDecoration: "underline" }}>Quản lý vé</Text>
        <Icon as={MdChevronRight} boxSize="16px" />
        <Text as="button" onClick={onBack} fontFamily="mono" _hover={{ color: t.text, textDecoration: "underline" }}>{ticket?.code}</Text>
        <Icon as={MdChevronRight} boxSize="16px" />
        <Text color={t.text} fontWeight="600">Chỉnh sửa</Text>
      </Flex>

      {/* Tiêu đề */}
      <Flex justify="space-between" align="flex-start" gap="12px" wrap="wrap" mb="24px">
        <Box>
          <Text fontSize={{ base: "24px", md: "30px" }} fontWeight="800" letterSpacing="-0.7px" color={t.text} lineHeight="1.15">
            Chỉnh sửa vé <Text as="span" fontFamily="mono" color={ORANGE}>{ticket?.code}</Text>
          </Text>
          <Text mt="6px" fontSize="14px" color={t.sub}>{ticket?.movie} · {ticket?.showtime}</Text>
        </Box>
        <Button variant="outline" size="sm" h="34px" borderColor={t.border} color={t.text} bg={t.card}
          _hover={{ bg: t.hover }} leftIcon={<Icon as={MdArrowBack} />} onClick={onBack}>Quay lại</Button>
      </Flex>

      <Grid templateColumns={{ base: "1fr", xl: "1fr 380px" }} gap="20px" alignItems="start">
        {/* ── Sơ đồ ghế ── */}
        <Flex direction="column" gap="20px">
          <Card t={t} title="Chọn ghế" desc="Bấm vào ghế trống để chuyển vé sang ghế mới."
            right={!loading && seats.length > 0 && (
              <Text fontSize="13px" color={t.sub} sx={NUM}>{available} trống · {reserved} đã đặt</Text>
            )}>
            {loading ? (
              <Flex direction="column" align="center" justify="center" h="260px" gap="14px">
                <Spinner size="lg" color={ORANGE} thickness="3px" />
                <Text fontSize="13px" color={t.sub}>Đang tải sơ đồ ghế...</Text>
              </Flex>
            ) : seats.length === 0 ? (
              <Flex direction="column" align="center" justify="center" py="48px" gap="6px">
                <Icon as={MdTheaters} boxSize="34px" color={t.sub} />
                <Text fontSize="14px" fontWeight="600" color={t.text}>Không có dữ liệu ghế</Text>
                <Text fontSize="13px" color={t.sub}>{showtimeId ? `Suất chiếu #${showtimeId}` : "Vé chưa gắn với suất chiếu nào."}</Text>
                {showtimeId && (
                  <Button mt="10px" size="sm" variant="outline" borderColor={t.border} color={t.text}
                    leftIcon={<Icon as={MdRefresh} />} onClick={() => fetchAllSeats(showtimeId)}>Thử lại</Button>
                )}
              </Flex>
            ) : (
              <>
                {/* Màn hình */}
                <Box mx="auto" w={{ base: "92%", md: "74%" }} mb={{ base: "26px", md: "34px" }} textAlign="center">
                  <Box h="6px" borderRadius="full" bg={ORANGE} opacity="0.85" />
                  <Box h="22px" mx="4%" bgGradient={`linear(to-b, ${ORANGE}22, transparent)`} borderBottomRadius="50%" />
                  <Text mt="-2px" fontSize="12px" fontWeight="600" color={t.sub} letterSpacing="2px">MÀN HÌNH</Text>
                </Box>

                {/* Ghế */}
                <Flex direction="column" align="center" gap={{ base: "7px", md: "9px" }} overflowX="auto" pb="4px">
                  {rows.map(({ row, chunks }) => (
                    <Flex key={row} align="center" gap={{ base: "8px", md: "12px" }}>
                      <Text w="18px" textAlign="center" fontSize="12px" fontWeight="700" color={t.sub} flexShrink="0">{row}</Text>
                      <Flex gap={{ base: "12px", md: "18px" }}>
                        {chunks.map((chunk, ci) => (
                          <Flex key={ci} gap={{ base: "5px", md: "7px" }}>
                            {chunk.map((s) => renderSeat(s))}
                          </Flex>
                        ))}
                      </Flex>
                      <Text w="18px" textAlign="center" fontSize="12px" fontWeight="700" color={t.sub} flexShrink="0">{row}</Text>
                    </Flex>
                  ))}
                </Flex>

                {/* Chú thích */}
                <Flex gap="20px" mt="26px" pt="18px" borderTop="1px solid" borderColor={t.border} wrap="wrap" justify="center">
                  <LegendItem box={{ bg: t.input, borderColor: t.border }}>Trống</LegendItem>
                  <LegendItem box={{ bg: ORANGE, borderColor: ORANGE }}>Đang chọn</LegendItem>
                  <LegendItem box={{ bg: "#f9731614", borderColor: ORANGE, borderStyle: "dashed" }}>Ghế hiện tại</LegendItem>
                  <LegendItem box={{ bg: t.faint, borderColor: "transparent", opacity: 0.6 }}>Đã đặt</LegendItem>
                </Flex>
              </>
            )}
          </Card>
        </Flex>

        {/* ── Cột phải ── */}
        <Flex direction="column" gap="20px">
          {/* Tóm tắt thay đổi */}
          <Card t={t} title="Tóm tắt thay đổi">
            {dirty ? (
              changes.map((c, i) => (
                <Flex key={c.label} align="center" justify="space-between" gap="12px" py="10px"
                  borderBottom={i < changes.length - 1 ? "1px solid" : "none"} borderColor={t.border}>
                  <Text fontSize="13px" color={t.sub}>{c.label}</Text>
                  <Flex align="center" gap="8px" minW="0">
                    {c.from && (
                      <>
                        <Text fontSize="13.5px" color={t.sub} textDecoration="line-through" noOfLines={1}>{c.from}</Text>
                        <Icon as={MdArrowForward} boxSize="14px" color={t.sub} flexShrink="0" />
                      </>
                    )}
                    {c.color && <Dot color={c.color} />}
                    <Text fontSize="13.5px" fontWeight="700" color={c.color || ORANGE} noOfLines={1}>{c.to}</Text>
                  </Flex>
                </Flex>
              ))
            ) : (
              <Text fontSize="13.5px" color={t.sub}>Chưa có thay đổi nào so với vé gốc.</Text>
            )}
          </Card>

          {/* Trạng thái & ghi chú */}
          <Card t={t} title="Trạng thái và ghi chú">
            <Text fontSize="13px" fontWeight="600" color={t.text} mb="6px">Trạng thái vé</Text>
            <Flex align="center" gap="10px" mb="18px">
              <Dot color={statusColor(status)} />
              <Select {...fieldProps} h="42px" value={status} onChange={(e) => setStatus(e.target.value)}>
                {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
              </Select>
            </Flex>
            <Text fontSize="13px" fontWeight="600" color={t.text} mb="6px">Ghi chú nội bộ</Text>
            <Textarea {...fieldProps} rows={4} resize="vertical" px="14px" py="10px"
              placeholder="Chỉ nhân viên nhìn thấy ghi chú này..." value={note} onChange={(e) => setNote(e.target.value)} />
          </Card>

          {/* Thông tin vé (chỉ đọc) */}
          <Card t={t} title="Thông tin vé" desc="Không thể chỉnh sửa tại đây.">
            <KV t={t} label="Mã vé"><Text as="span" fontFamily="mono">{ticket?.code}</Text></KV>
            <KV t={t} label="Khách hàng">{ticket?.customer}</KV>
            <KV t={t} label="Số điện thoại">{ticket?.phone}</KV>
            <KV t={t} label="Email">{ticket?.email}</KV>
            <KV t={t} label="Phim">{ticket?.movie}</KV>
            <KV t={t} label="Suất chiếu">{ticket?.showtime}</KV>
            <KV t={t} label="Giá vé" last>{ticket?.price}</KV>
          </Card>
        </Flex>
      </Grid>

      {/* Thanh hành động */}
      <Flex position="sticky" bottom="12px" zIndex="5" mt="20px" align="center" justify="space-between" gap="12px" wrap="wrap"
        px="20px" py="14px" bg={t.card} border="1px solid" borderColor={t.border} borderRadius="12px" boxShadow={t.bar}>
        <Flex align="center" gap="8px">
          <Dot color={dirty ? ORANGE : t.border} />
          <Text fontSize="13px" color={t.sub}>
            {dirty ? `${changes.length} thay đổi chưa lưu` : "Chưa có thay đổi"}
          </Text>
        </Flex>
        <Flex gap="10px">
          <Button variant="outline" h="40px" borderColor={t.border} color={t.text} _hover={{ bg: t.hover }} onClick={onBack}>Hủy bỏ</Button>
          <Button h="40px" px="22px" bg={ORANGE} color="white" fontWeight="700" _hover={{ bg: "#ea580c" }}
            _disabled={{ opacity: 0.45, cursor: "not-allowed", _hover: { bg: ORANGE } }}
            leftIcon={<Icon as={MdCheck} />} isDisabled={!dirty} onClick={handleSave}>Lưu thay đổi</Button>
        </Flex>
      </Flex>
    </Box>
  );
};