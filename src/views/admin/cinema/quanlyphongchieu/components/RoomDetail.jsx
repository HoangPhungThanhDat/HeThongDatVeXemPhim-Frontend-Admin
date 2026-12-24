// src/views/admin/quanlyphongchieu/components/RoomDetail.jsx

import React, { useState, useEffect, useMemo } from "react";
import {
  Box, Flex, Grid, Text, Button, Icon, IconButton, Tooltip, Spinner,
  useColorModeValue, useToast,
} from "@chakra-ui/react";
import {
  MdArrowBack, MdEdit, MdCheckCircle, MdBuild, MdRefresh, MdChevronRight,
  MdContentCopy, MdClose, MdStar, MdEventSeat, MdMeetingRoom, MdViewModule,
  MdWarningAmber, MdLocalMovies,
} from "react-icons/md";
import { FaHeart, FaUserFriends } from "react-icons/fa";
import { fadeUp } from "./shared/animations";
import { useRoom } from "../hooks/useRoom";

const ORANGE = "#f97316";
const NUM = { fontVariantNumeric: "tabular-nums" };

// ─── Loại ghế & trạng thái ghế ─────────────────────────────────────────────
const SEAT_TYPES = {
  Normal:     { label: "Ghế thường", short: "Thường",   color: "#f97316", text: "#c2410c", icon: null },
  VIP:        { label: "Ghế VIP",    short: "VIP",      color: "#eab308", text: "#a16207", icon: MdStar },
  Couple:     { label: "Ghế đôi",    short: "Đôi",      color: "#ec4899", text: "#be185d", icon: FaHeart },
  Sweetbox:   { label: "Sweetbox",   short: "Sweetbox", color: "#8b5cf6", text: "#6d28d9", icon: FaHeart },
  Accessible: { label: "Tiếp cận",   short: "Tiếp cận", color: "#06b6d4", text: "#0e7490", icon: FaUserFriends },
};
const SEAT_STATUS = {
  Available: { color: "#10b981", label: "Trống" },
  Booked:    { color: "#ef4444", label: "Đã đặt" },
  Reserved:  { color: "#f59e0b", label: "Đã giữ" },
  Broken:    { color: "#6b7280", label: "Hỏng" },
  Inactive:  { color: "#9ca3af", label: "Không dùng" },
};

const getSeatType = (s) => s.SeatType || s.seat_type || "Normal";
const getSeatStatus = (s) => s.Status || s.status || "Available";

const roomStatus = (s) => {
  if (s === "Active") return { label: "Hoạt động", color: "#10b981" };
  if (s === "Maintenance") return { label: "Bảo trì", color: "#f59e0b" };
  return { label: s || "Không xác định", color: "#94a3b8" };
};

const formatDateTime = (v) => {
  if (!v) return "—";
  const d = new Date(v);
  if (isNaN(d.getTime())) return String(v);
  const p = (n) => String(n).padStart(2, "0");
  return `${p(d.getHours())}:${p(d.getMinutes())} ${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()}`;
};

// ─── Thành phần nhỏ ────────────────────────────────────────────────────────
const Card = ({ t, title, right, children, pad = "22px" }) => (
  <Box bg={t.card} border="1px solid" borderColor={t.border} borderRadius="14px" overflow="hidden">
    <Flex align="center" justify="space-between" gap="12px" px="22px" py="15px" borderBottom="1px solid" borderColor={t.border}>
      <Text fontSize="15px" fontWeight="700" color={t.text}>{title}</Text>
      {right}
    </Flex>
    <Box p={pad}>{children}</Box>
  </Box>
);

const Prop = ({ t, label, children, last }) => (
  <Flex justify="space-between" align="center" gap="14px" py="11px" borderBottom={last ? "none" : "1px solid"} borderColor={t.border}>
    <Text fontSize="13px" color={t.sub} flexShrink="0">{label}</Text>
    <Flex align="center" gap="2px" minW="0" justify="flex-end">{children}</Flex>
  </Flex>
);

const Stat = ({ t, icon, label, value, sub, first }) => (
  <Flex align="center" gap="14px" px={{ base: "16px", md: "22px" }} py="18px" minW="0"
    borderLeft={{ base: "none", md: first ? "none" : "1px solid" }} borderColor={t.border}>
    <Flex w="40px" h="40px" borderRadius="11px" bg="#f9731618" align="center" justify="center" flexShrink="0">
      <Icon as={icon} boxSize="20px" color={ORANGE} />
    </Flex>
    <Box minW="0">
      <Text fontSize="12px" color={t.sub}>{label}</Text>
      <Text fontSize="18px" fontWeight="800" color={t.text} noOfLines={1} sx={NUM}>{value}</Text>
      {sub && <Text fontSize="12px" color={t.sub} noOfLines={1}>{sub}</Text>}
    </Box>
  </Flex>
);

const Pill = ({ color, children, size = "md" }) => (
  <Flex display="inline-flex" align="center" gap="7px" px={size === "md" ? "13px" : "10px"} py={size === "md" ? "6px" : "4px"}
    borderRadius="full" bg={`${color}1f`}>
    <Box w="7px" h="7px" borderRadius="full" bg={color} />
    <Text fontSize={size === "md" ? "13px" : "12px"} fontWeight="700" color={color}>{children}</Text>
  </Flex>
);

// ─── Sơ đồ ghế ─────────────────────────────────────────────────────────────
const SeatMap = ({ seatsByRow = {}, typeCounts = {}, t }) => {
  const isDark = useColorModeValue(false, true);
  const [filterType, setFilterType] = useState("all");
  const [selected, setSelected] = useState(null);

  const filtered = useMemo(() => {
    if (filterType === "all") return seatsByRow;
    const out = {};
    Object.entries(seatsByRow).forEach(([row, seats]) => {
      const f = seats.filter((s) => getSeatType(s).toLowerCase() === filterType.toLowerCase());
      if (f.length) out[row] = f;
    });
    return out;
  }, [seatsByRow, filterType]);

  const rows = Object.keys(filtered).sort();
  const totalSeats = Object.values(seatsByRow).reduce((n, a) => n + a.length, 0);

  const seatName = (seat) => {
    let row = seat.Row || seat.row;
    let number = seat.Number || seat.number;
    if ((!row || !number) && seat.Name) {
      const m = seat.Name.match(/^([A-Za-z]+)(\d+)$/);
      if (m) { row = m[1]; number = parseInt(m[2], 10); }
    }
    row = row || "?"; number = number || "?";
    const couple = getSeatType(seat) === "Couple";
    return { row, number, couple, label: couple ? `${row}${number}-${Number(number) + 1}` : `${row}${number}` };
  };

  const renderSeat = (seat) => {
    const type = SEAT_TYPES[getSeatType(seat)] || SEAT_TYPES.Normal;
    const status = getSeatStatus(seat);
    const st = SEAT_STATUS[status] || SEAT_STATUS.Available;
    const { label, couple } = seatName(seat);
    const booked = status === "Booked" || status === "Reserved";
    const off = status === "Broken" || status === "Inactive";
    const key = seat.SeatId || seat.id || label;
    const isSel = selected && (selected.SeatId || selected.id) === (seat.SeatId || seat.id);

    let bg = `${type.color}1f`, border = `${type.color}80`, color = isDark ? type.color : type.text;
    if (booked) { bg = "#ef44441f"; border = "#ef444480"; color = isDark ? "#fca5a5" : "#b91c1c"; }
    if (off) { bg = isDark ? "rgba(148,163,184,0.12)" : "#f1f5f9"; border = isDark ? "#475569" : "#cbd5e1"; color = t.sub; }

    return (
      <Tooltip key={key} hasArrow placement="top" label={`${type.label} · ${label} · ${st.label}`}>
        <Box as="button" type="button" position="relative" flex="1" minW={couple ? "56px" : "32px"} maxW={couple ? "92px" : "48px"}
          h="38px" onClick={() => setSelected(seat)} transition="transform 0.15s" _hover={{ transform: "translateY(-3px)", zIndex: 2 }}
          _focusVisible={{ outline: `2px solid ${ORANGE}`, outlineOffset: "2px" }}>
          <Flex position="absolute" inset="0" align="center" justify="center" bg={bg} border="1.5px solid" borderColor={border}
            borderRadius="8px 8px 4px 4px" opacity={off ? 0.65 : 1}
            boxShadow={isSel ? `0 0 0 2px ${t.card}, 0 0 0 4px ${type.color}` : "none"}>
            <Text fontSize={couple ? "10.5px" : "11.5px"} fontWeight="800" color={color} sx={NUM}>{label}</Text>
          </Flex>
          {booked && (
            <Flex position="absolute" top="-5px" right="-5px" w="14px" h="14px" borderRadius="full" bg="#ef4444" align="center" justify="center" zIndex="1">
              <Icon as={MdClose} boxSize="10px" color="white" />
            </Flex>
          )}
          {type.icon && !booked && !off && (
            <Flex position="absolute" top="-6px" right="-6px" w="16px" h="16px" borderRadius="full" bg={t.card} border="1px solid" borderColor={t.border} align="center" justify="center" zIndex="1">
              <Icon as={type.icon} boxSize="9px" color={type.color} />
            </Flex>
          )}
        </Box>
      </Tooltip>
    );
  };

  const filterChips = [{ key: "all", label: "Tất cả", count: totalSeats }, ...Object.keys(SEAT_TYPES)
    .filter((k) => typeCounts[k] > 0).map((k) => ({ key: k.toLowerCase(), label: SEAT_TYPES[k].short, count: typeCounts[k], color: SEAT_TYPES[k].color }))];

  const selType = selected ? SEAT_TYPES[getSeatType(selected)] || SEAT_TYPES.Normal : null;
  const selStatus = selected ? SEAT_STATUS[getSeatStatus(selected)] || SEAT_STATUS.Available : null;

  return (
    <Box>
      {/* Bộ lọc theo loại ghế */}
      <Flex gap="8px" wrap="wrap" mb="18px">
        {filterChips.map((c) => {
          const active = filterType === c.key;
          return (
            <Flex as="button" type="button" key={c.key} onClick={() => setFilterType(c.key)} align="center" gap="7px" px="12px" h="32px"
              borderRadius="full" border="1px solid" borderColor={active ? ORANGE : t.border} bg={active ? "#f9731614" : "transparent"}
              color={active ? ORANGE : t.sub} fontSize="13px" fontWeight="600" _hover={{ borderColor: ORANGE }} transition="all 0.15s">
              {c.color && <Box w="8px" h="8px" borderRadius="3px" bg={c.color} />}
              {c.label}
              <Text as="span" fontSize="12px" opacity={0.75} sx={NUM}>{c.count}</Text>
            </Flex>
          );
        })}
      </Flex>

      {rows.length > 0 ? (
        <Box bg={t.faint} border="1px solid" borderColor={t.border} borderRadius="14px" py="28px" px={{ base: "10px", md: "22px" }} overflowX="auto">
          {/* Màn hình */}
          <Box w="100%" maxW="640px" mx="auto" mb="32px" textAlign="center">
            <Box h="26px" borderTop="4px solid" borderColor={ORANGE} borderRadius="50% 50% 0 0 / 100% 100% 0 0" bgGradient={`linear(to-b, ${ORANGE}26, transparent)`} />
            <Flex justify="center" align="center" gap="6px" mt="6px" color={t.sub}>
              <Icon as={MdLocalMovies} boxSize="13px" />
              <Text fontSize="12px" fontWeight="600" letterSpacing="2px">MÀN HÌNH</Text>
            </Flex>
          </Box>

          {/* Hàng ghế */}
          <Flex direction="column" gap="8px" minW="min-content">
            {rows.map((row) => (
              <Flex key={row} gap="8px" align="center">
                <Text w="22px" textAlign="center" fontSize="12px" fontWeight="800" color={t.sub} fontFamily="mono">{row}</Text>
                <Flex gap="8px" flex="1" justify="center">{filtered[row].map(renderSeat)}</Flex>
                <Text w="22px" textAlign="center" fontSize="12px" fontWeight="800" color={t.sub} fontFamily="mono">{row}</Text>
              </Flex>
            ))}
          </Flex>
        </Box>
      ) : (
        <Flex direction="column" align="center" py="48px" border="1px dashed" borderColor={t.border} borderRadius="14px" gap="8px">
          <Icon as={MdEventSeat} boxSize="34px" color={t.sub} />
          <Text fontSize="14px" color={t.sub}>
            {filterType !== "all" ? "Không có ghế thuộc loại này trong phòng." : "Chưa có ghế nào được tạo cho phòng này."}
          </Text>
        </Flex>
      )}

      {/* Chú thích trạng thái */}
      <Flex gap="16px" mt="18px" wrap="wrap" align="center" justify="center">
        {Object.entries(SEAT_STATUS).map(([k, s]) => (
          <Flex key={k} align="center" gap="6px">
            <Box w="8px" h="8px" borderRadius="full" bg={s.color} />
            <Text fontSize="12.5px" color={t.sub}>{s.label}</Text>
          </Flex>
        ))}
      </Flex>

      {/* Ghế đang chọn */}
      {selected && (
        <Flex mt="18px" p="14px 16px" borderRadius="12px" bg={t.faint} border="1px solid" borderColor={t.border} align="center" justify="space-between"
          gap="12px" sx={{ animation: `${fadeUp} 0.2s ease both` }}>
          <Flex align="center" gap="12px" minW="0">
            <Flex w="42px" h="42px" borderRadius="10px" align="center" justify="center" bg={`${selType.color}1f`} border="1.5px solid" borderColor={`${selType.color}80`} flexShrink="0">
              <Text fontWeight="800" fontSize="13px" color={isDark ? selType.color : selType.text}>{seatName(selected).label}</Text>
            </Flex>
            <Box minW="0">
              <Text fontSize="14px" fontWeight="700" color={t.text}>Ghế {seatName(selected).label}</Text>
              <Flex gap="8px" align="center" mt="2px" wrap="wrap">
                <Text fontSize="12.5px" color={t.sub}>{selType.label}</Text>
                <Pill color={selStatus.color} size="sm">{selStatus.label}</Pill>
              </Flex>
            </Box>
          </Flex>
          <IconButton aria-label="Đóng" size="sm" variant="ghost" color={t.sub} _hover={{ bg: t.hover }}
            icon={<Icon as={MdClose} boxSize="16px" />} onClick={() => setSelected(null)} />
        </Flex>
      )}
    </Box>
  );
};

// ─── Component chính ───────────────────────────────────────────────────────
const RoomDetail = ({ room, cinemaName, onBack, onToggle, onEdit }) => {
  const toast = useToast();
  const { loadRoomDetail, roomDetail, loadingDetail } = useRoom();
  const [localRoom, setLocalRoom] = useState(room);

  const t = {
    card: useColorModeValue("#ffffff", "#0b1437"),
    faint: useColorModeValue("#f8fafc", "#111c44"),
    border: useColorModeValue("#e5e9f0", "#2D3A6B"),
    text: useColorModeValue("#0f172a", "#f1f5ff"),
    sub: useColorModeValue("#64748b", "#9fb0d9"),
    hover: useColorModeValue("#f1f5f9", "#16224f"),
    track: useColorModeValue("#e8ecf3", "#2D3A6B"),
  };

  useEffect(() => {
    if (room?.RoomId) {
      loadRoomDetail(room.RoomId).then((data) => { if (data) setLocalRoom(data); });
    }
  }, [room?.RoomId, loadRoomDetail]);

  const roomData = roomDetail || localRoom || {};
  const seatsByRow = roomData.SeatsByRow || {};

  // Thống kê ghế theo loại / trạng thái
  const { typeCounts, total, brokenOff, rowCount, colCount } = useMemo(() => {
    const counts = {};
    let n = 0, bad = 0;
    Object.values(seatsByRow).forEach((seats) => seats.forEach((s) => {
      const ty = getSeatType(s);
      counts[ty] = (counts[ty] || 0) + 1;
      n++;
      const st = getSeatStatus(s);
      if (st === "Broken" || st === "Inactive") bad++;
    }));
    const rowKeys = Object.keys(seatsByRow);
    const cols = rowKeys.reduce((m, r) => Math.max(m, seatsByRow[r].length), 0);
    return { typeCounts: counts, total: n, brokenOff: bad, rowCount: rowKeys.length, colCount: cols };
  }, [seatsByRow]);

  if (loadingDetail) {
    return (
      <Flex justify="center" align="center" minH="420px" direction="column" gap="16px">
        <Spinner size="xl" color={ORANGE} thickness="4px" />
        <Text color={t.sub} fontSize="14px">Đang tải sơ đồ phòng chiếu...</Text>
      </Flex>
    );
  }

  const status = roomStatus(roomData.Status);
  const isMaintenance = roomData.Status === "Maintenance";
  const totalSeats = roomData.TotalSeats || roomData.SeatCount || total || 0;
  const roomType = roomData.RoomType || "Standard";

  const copy = (text, label) => {
    navigator.clipboard?.writeText(String(text));
    toast({ title: `Đã sao chép ${label}`, status: "success", duration: 1500, position: "top-right" });
  };

  return (
    <Box pt="0" pb="40px" maxW="1180px" mx="auto" sx={{ animation: `${fadeUp} 0.3s ease both` }}>
      {/* Breadcrumb + hành động */}
      <Flex justify="space-between" align="center" wrap="wrap" gap="12px" mb="22px">
        <Flex align="center" gap="4px" fontSize="13px" color={t.sub} wrap="wrap">
          <Text>Rạp chiếu</Text>
          <Icon as={MdChevronRight} boxSize="16px" />
          <Text>{cinemaName}</Text>
          <Icon as={MdChevronRight} boxSize="16px" />
          <Text as="button" onClick={onBack} _hover={{ color: t.text, textDecoration: "underline" }}>Phòng chiếu</Text>
          <Icon as={MdChevronRight} boxSize="16px" />
          <Text color={t.text} fontWeight="600">{roomData.Name}</Text>
        </Flex>
        <Flex gap="8px" wrap="wrap">
          <Button size="sm" h="36px" variant="outline" borderColor={t.border} color={t.text} bg={t.card} _hover={{ bg: t.hover }}
            leftIcon={<Icon as={MdArrowBack} />} onClick={onBack}>Quay lại</Button>
          <Tooltip label="Tải lại dữ liệu phòng" hasArrow>
            <IconButton aria-label="Làm mới" size="sm" h="36px" w="36px" variant="outline" borderColor={t.border} color={t.text} bg={t.card}
              _hover={{ bg: t.hover }} icon={<Icon as={MdRefresh} boxSize="18px" />} onClick={() => loadRoomDetail(roomData.RoomId)} />
          </Tooltip>
          <Button size="sm" h="36px" variant="outline"
            borderColor={isMaintenance ? "#10b98166" : "#f59e0b66"} color={isMaintenance ? "#10b981" : "#f59e0b"} bg={t.card}
            _hover={{ bg: isMaintenance ? "#10b9811a" : "#f59e0b1a" }}
            leftIcon={<Icon as={isMaintenance ? MdCheckCircle : MdBuild} />} onClick={() => onToggle(roomData.RoomId)}>
            {isMaintenance ? "Kích hoạt phòng" : "Đánh dấu bảo trì"}
          </Button>
          <Button size="sm" h="36px" bg={ORANGE} color="white" _hover={{ bg: "#ea580c" }}
            leftIcon={<Icon as={MdEdit} />} onClick={() => onEdit(room)}>Chỉnh sửa</Button>
        </Flex>
      </Flex>

      {/* Tiêu đề */}
      <Box mb="22px">
        <Flex align="center" gap="14px" wrap="wrap">
          <Text fontSize={{ base: "26px", md: "36px" }} fontWeight="800" letterSpacing="-1px" lineHeight="1.12" color={t.text}>{roomData.Name}</Text>
          <Pill color={status.color}>{status.label}</Pill>
        </Flex>
        <Text mt="8px" fontSize="14px" color={t.sub}>{cinemaName} · {roomType} · {totalSeats} ghế</Text>
      </Box>

      {/* Cảnh báo bảo trì */}
      {isMaintenance && (
        <Flex gap="12px" p="14px 18px" mb="20px" borderRadius="12px" bg="#f59e0b14" border="1px solid #f59e0b55" align="flex-start">
          <Icon as={MdWarningAmber} boxSize="22px" color="#f59e0b" mt="1px" />
          <Box>
            <Text fontSize="14px" fontWeight="700" color={t.text}>Phòng đang bảo trì</Text>
            <Text fontSize="13px" color={t.sub} mt="2px">
              Phòng này không nhận suất chiếu mới. Bấm "Kích hoạt phòng" để đưa phòng vào hoạt động trở lại.
            </Text>
          </Box>
        </Flex>
      )}

      {/* Thông tin chính */}
      <Box bg={t.card} border="1px solid" borderColor={t.border} borderRadius="14px" mb="20px" overflow="hidden">
        <Grid templateColumns={{ base: "1fr 1fr", md: "repeat(4, 1fr)" }}>
          <Stat t={t} first icon={MdEventSeat} label="Tổng số ghế" value={totalSeats} sub={brokenOff ? `${brokenOff} ghế hỏng / không dùng` : "Tất cả hoạt động"} />
          <Stat t={t} icon={MdViewModule} label="Sơ đồ" value={`${rowCount} × ${colCount}`} sub="hàng × cột tối đa" />
          <Stat t={t} icon={MdMeetingRoom} label="Loại phòng" value={roomType} />
          <Stat t={t} icon={MdLocalMovies} label="Rạp" value={cinemaName || "—"} />
        </Grid>
      </Box>

      <Grid templateColumns={{ base: "1fr", xl: "1fr 360px" }} gap="20px" alignItems="start">
        {/* Cột trái: sơ đồ ghế */}
        <Card t={t} title="Sơ đồ ghế ngồi"
          right={<Text fontSize="13px" color={t.sub} sx={NUM}>{total} ghế</Text>}>
          <SeatMap seatsByRow={seatsByRow} typeCounts={typeCounts} t={t} />
        </Card>

        {/* Cột phải */}
        <Flex direction="column" gap="20px">
          <Card t={t} title="Thuộc tính">
            <Prop t={t} label="Mã phòng">
              <Text fontSize="13.5px" fontWeight="600" color={t.text} fontFamily="mono">#{roomData.RoomId}</Text>
              <Tooltip label="Sao chép mã phòng" hasArrow>
                <IconButton aria-label="Sao chép" size="xs" variant="ghost" color={t.sub} _hover={{ bg: t.hover, color: t.text }}
                  icon={<Icon as={MdContentCopy} boxSize="14px" />} onClick={() => copy(roomData.RoomId, "mã phòng")} />
              </Tooltip>
            </Prop>
            <Prop t={t} label="Rạp"><Text fontSize="13.5px" fontWeight="600" color={t.text}>{cinemaName || "—"}</Text></Prop>
            <Prop t={t} label="Loại phòng"><Text fontSize="13.5px" fontWeight="600" color={t.text}>{roomType}</Text></Prop>
            <Prop t={t} label="Trạng thái" last><Text fontSize="13.5px" fontWeight="700" color={status.color}>{status.label}</Text></Prop>
          </Card>

          <Card t={t} title="Phân bổ loại ghế">
            {total === 0 ? (
              <Text fontSize="14px" color={t.sub}>Chưa có dữ liệu ghế.</Text>
            ) : (
              <>
                <Flex h="10px" borderRadius="full" overflow="hidden" bg={t.track} mb="16px">
                  {Object.keys(SEAT_TYPES).filter((k) => typeCounts[k] > 0).map((k) => (
                    <Box key={k} h="100%" w={`${(typeCounts[k] / total) * 100}%`} bg={SEAT_TYPES[k].color} />
                  ))}
                </Flex>
                {Object.keys(SEAT_TYPES).filter((k) => typeCounts[k] > 0).map((k, i, arr) => (
                  <Flex key={k} align="center" justify="space-between" py="9px" borderBottom={i < arr.length - 1 ? "1px solid" : "none"} borderColor={t.border}>
                    <Flex align="center" gap="9px">
                      <Box w="10px" h="10px" borderRadius="3px" bg={SEAT_TYPES[k].color} />
                      <Text fontSize="13.5px" color={t.text}>{SEAT_TYPES[k].label}</Text>
                    </Flex>
                    <Text fontSize="13.5px" fontWeight="700" color={t.text} sx={NUM}>
                      {typeCounts[k]} <Text as="span" fontWeight="500" color={t.sub}>· {Math.round((typeCounts[k] / total) * 100)}%</Text>
                    </Text>
                  </Flex>
                ))}
              </>
            )}
          </Card>

          <Card t={t} title="Thông tin tạo">
            <Prop t={t} label="Người tạo"><Text fontSize="13.5px" fontWeight="600" color={t.text}>{roomData.CreatedBy || "N/A"}</Text></Prop>
            <Prop t={t} label="Ngày tạo" last><Text fontSize="13.5px" fontWeight="600" color={t.text} sx={NUM}>{formatDateTime(roomData.CreatedAt)}</Text></Prop>
          </Card>
        </Flex>
      </Grid>
    </Box>
  );
};

export default RoomDetail;