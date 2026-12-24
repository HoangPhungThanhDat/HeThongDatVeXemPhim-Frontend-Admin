// src/views/admin/quanlylichchieudinhky/components/ScheduleDetail.jsx

import React from "react";
import {
  Box, Flex, Grid, Text, Button, Icon, useColorModeValue,
} from "@chakra-ui/react";
import { MdArrowBack, MdEdit, MdChevronRight, MdEventRepeat } from "react-icons/md";
import { REVERSE_DAYS_MAP, fmt } from "../constants";

// ─── Hằng số & hàm tiện ích ────────────────────────────────────────────────
const DAY_SHORT = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
const DAY_FULL = ["Chủ nhật", "Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7"];
const VI_TO_INDEX = { "Chủ nhật": 0, "Thứ 2": 1, "Thứ 3": 2, "Thứ 4": 3, "Thứ 5": 4, "Thứ 6": 5, "Thứ 7": 6 };
const WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0]; // hiển thị từ Thứ 2 → Chủ nhật
const NUM = { fontVariantNumeric: "tabular-nums" };
const DAY_MS = 86400000;

const pad = (n) => String(n).padStart(2, "0");
const parseDay = (v) => {
  if (!v) return null;
  const d = new Date(`${String(v).split("T")[0].split(" ")[0]}T00:00:00`);
  return isNaN(d.getTime()) ? null : d;
};
const fmtDay = (d) => (d ? `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}` : "—");
const toMinutes = (hhmm) => {
  if (!hhmm || !hhmm.includes(":")) return null;
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};

// ─── Thành phần nhỏ ────────────────────────────────────────────────────────
const Card = ({ t, title, children, flush }) => (
  <Box bg={t.card} border="1px solid" borderColor={t.border} borderRadius="12px" overflow="hidden">
    {title && (
      <Box px="20px" py="14px" borderBottom="1px solid" borderColor={t.border}>
        <Text fontSize="14px" fontWeight="700" color={t.text}>{title}</Text>
      </Box>
    )}
    <Box p={flush ? "0" : "20px"}>{children}</Box>
  </Box>
);

const Fact = ({ label, value, sub, first, t }) => (
  <Box px={{ base: "16px", md: "22px" }} py="16px" minW="0"
    borderLeft={{ base: "none", md: first ? "none" : "1px solid" }} borderColor={t.border}>
    <Text fontSize="12px" color={t.sub} mb="6px">{label}</Text>
    <Text fontSize="16px" fontWeight="700" color={t.text} noOfLines={1} sx={NUM}>{value}</Text>
    {sub && <Text fontSize="12.5px" color={t.sub} mt="2px" noOfLines={1}>{sub}</Text>}
  </Box>
);

const KV = ({ label, children, last, t }) => (
  <Flex justify="space-between" align="flex-start" gap="16px" py="10px"
    borderBottom={last ? "none" : "1px solid"} borderColor={t.border}>
    <Text fontSize="13px" color={t.sub} flexShrink="0">{label}</Text>
    <Text fontSize="13.5px" fontWeight="600" color={t.text} textAlign="right" sx={NUM}>{children}</Text>
  </Flex>
);

const StatusPill = ({ active }) => {
  const c = active ? "#10b981" : "#f59e0b";
  return (
    <Flex display="inline-flex" align="center" gap="7px" px="13px" py="6px" borderRadius="full" bg={`${c}1f`}>
      <Box w="7px" h="7px" borderRadius="full" bg={c} />
      <Text fontSize="13px" fontWeight="700" color={c}>{active ? "Hoạt động" : "Tạm dừng"}</Text>
    </Flex>
  );
};

// ─── Component chính ───────────────────────────────────────────────────────
export const ScheduleDetail = ({ sch, onBack, onEdit, getMovieTitle, getRoomName }) => {
  const t = {
    card: useColorModeValue("#ffffff", "#0b1437"),
    faint: useColorModeValue("#f8fafc", "#1B254B"),
    border: useColorModeValue("#e5e9f0", "#2D3A6B"),
    text: useColorModeValue("#0f172a", "#f1f5ff"),
    sub: useColorModeValue("#64748b", "#9fb0d9"),
    hover: useColorModeValue("#f1f5f9", "#16224f"),
    track: useColorModeValue("#e8ecf3", "#2D3A6B"),
  };
  if (!sch) return null;

  const active = sch.Status === "Active";
  const movieTitle = getMovieTitle(sch.MovieId);
  const roomName = getRoomName(sch.RoomId);

  const dayIdx = (Array.isArray(sch.DaysOfWeek) ? sch.DaysOfWeek : [])
    .map((d) => VI_TO_INDEX[REVERSE_DAYS_MAP[d] || d])
    .filter((i) => i !== undefined);

  const startTime = sch.StartTime?.slice(0, 5) || "--:--";
  const endTime = sch.EndTime?.slice(0, 5) || "--:--";
  const sM = toMinutes(startTime), eM = toMinutes(endTime);
  const slotMin = sM !== null && eM !== null ? (eM >= sM ? eM - sM : eM + 1440 - sM) : null;
  const slotText = slotMin !== null ? `${Math.floor(slotMin / 60)} giờ ${pad(slotMin % 60)} phút` : "—";

  // Tính các lần chiếu trong khoảng hiệu lực
  const start = parseDay(sch.StartDate);
  const end = parseDay(sch.EndDate);
  const today = new Date(); today.setHours(0, 0, 0, 0);
  let total = 0;
  const upcoming = [];
  if (start && end && end >= start) {
    const span = Math.min(Math.round((end - start) / DAY_MS), 800);
    for (let i = 0; i <= span; i++) {
      const d = new Date(start); d.setDate(start.getDate() + i);
      if (dayIdx.includes(d.getDay())) {
        total++;
        if (d >= today && upcoming.length < 6) upcoming.push(d);
      }
    }
  }

  // Tiến độ hiệu lực
  let pct = 0, phase = "—";
  if (start && end) {
    const totalDays = Math.round((end - start) / DAY_MS) + 1;
    const elapsed = Math.min(Math.max(Math.round((today - start) / DAY_MS) + 1, 0), totalDays);
    pct = totalDays > 0 ? (elapsed / totalDays) * 100 : 0;
    if (today < start) phase = `Bắt đầu sau ${Math.round((start - today) / DAY_MS)} ngày`;
    else if (today > end) phase = "Đã hết hiệu lực";
    else phase = `Còn ${Math.round((end - today) / DAY_MS)} ngày`;
  }

  return (
    <Box pt={{ base: "100px", md: "80px" }} pb="60px" maxW="1180px" mx="auto">
      {/* Breadcrumb + hành động */}
      <Flex justify="space-between" align="center" wrap="wrap" gap="12px" mb="22px">
        <Flex align="center" gap="4px" fontSize="13px" color={t.sub} wrap="wrap">
          <Text>Lịch chiếu</Text>
          <Icon as={MdChevronRight} boxSize="16px" />
          <Text as="button" onClick={onBack} _hover={{ color: t.text, textDecoration: "underline" }}>Lịch chiếu định kỳ</Text>
          <Icon as={MdChevronRight} boxSize="16px" />
          <Text color={t.text} fontWeight="600" sx={NUM}>#{sch.ScheduleId}</Text>
        </Flex>
        <Flex gap="8px">
          <Button size="sm" h="34px" variant="outline" borderColor={t.border} color={t.text} bg={t.card}
            _hover={{ bg: t.hover }} leftIcon={<Icon as={MdArrowBack} />} onClick={onBack}>Quay lại</Button>
          <Button size="sm" h="34px" bg="#f97316" color="white" _hover={{ bg: "#ea580c" }}
            leftIcon={<Icon as={MdEdit} />} onClick={onEdit}>Chỉnh sửa</Button>
        </Flex>
      </Flex>

      {/* Tiêu đề */}
      <Box mb="22px">
        <Flex align="center" gap="14px" wrap="wrap">
          <Text fontSize={{ base: "26px", md: "34px" }} fontWeight="800" letterSpacing="-0.8px" lineHeight="1.15" color={t.text}>
            {movieTitle}
          </Text>
          <StatusPill active={active} />
        </Flex>
        <Text mt="8px" fontSize="14px" color={t.sub}>
          {roomName} · Lặp lại hằng tuần lúc {startTime}
        </Text>
      </Box>

      {/* Thông tin chính */}
      <Box bg={t.card} border="1px solid" borderColor={t.border} borderRadius="12px" mb="20px" overflow="hidden">
        <Grid templateColumns={{ base: "1fr 1fr", md: "repeat(4, 1fr)" }}>
          <Fact t={t} first label="Khung giờ" value={`${startTime} – ${endTime}`} sub={slotText} />
          <Fact t={t} label="Giá vé" value={fmt(sch.Price || 0)} sub="mỗi suất chiếu" />
          <Fact t={t} label="Tần suất" value={`${dayIdx.length} ngày / tuần`} sub={dayIdx.length === 7 ? "Chiếu mỗi ngày" : "Theo các ngày đã chọn"} />
          <Fact t={t} label="Số lần chiếu dự kiến" value={total} sub="trong thời gian hiệu lực" />
        </Grid>
      </Box>

      <Grid templateColumns={{ base: "1fr", xl: "1fr 340px" }} gap="20px" alignItems="start">
        {/* Cột trái */}
        <Flex direction="column" gap="20px">
          <Card t={t} title="Lịch lặp trong tuần">
            <Grid templateColumns="repeat(7, 1fr)" gap={{ base: "6px", md: "10px" }}>
              {WEEK_ORDER.map((d) => {
                const on = dayIdx.includes(d);
                return (
                  <Box key={d} textAlign="center" py={{ base: "10px", md: "14px" }} borderRadius="10px" border="1px solid"
                    borderColor={on ? "#f97316" : t.border} bg={on ? "#f9731614" : "transparent"}>
                    <Text fontSize={{ base: "12px", md: "13px" }} fontWeight="700" color={on ? "#f97316" : t.sub}>{DAY_SHORT[d]}</Text>
                    <Text mt="6px" fontSize={{ base: "11px", md: "12.5px" }} fontWeight="600" color={on ? t.text : t.sub} sx={NUM}>
                      {on ? startTime : "—"}
                    </Text>
                  </Box>
                );
              })}
            </Grid>
            <Text mt="14px" fontSize="13px" color={t.sub}>
              {dayIdx.length
                ? `Chiếu vào ${WEEK_ORDER.filter((d) => dayIdx.includes(d)).map((d) => DAY_FULL[d]).join(", ")}.`
                : "Chưa chọn ngày chiếu nào."}
            </Text>
          </Card>

          <Card t={t} title="Các lần chiếu sắp tới" flush>
            {upcoming.length === 0 ? (
              <Flex direction="column" align="center" py="36px" gap="6px">
                <Icon as={MdEventRepeat} boxSize="30px" color={t.sub} />
                <Text fontSize="14px" fontWeight="600" color={t.text}>Không còn lần chiếu nào sắp tới</Text>
                <Text fontSize="13px" color={t.sub}>Lịch đã hết hiệu lực hoặc chưa chọn ngày chiếu.</Text>
              </Flex>
            ) : upcoming.map((d, i) => (
              <Flex key={d.getTime()} align="center" gap="16px" px="20px" py="13px"
                borderBottom={i < upcoming.length - 1 ? "1px solid" : "none"} borderColor={t.border}>
                <Flex direction="column" align="center" justify="center" w="48px" h="48px" borderRadius="10px" bg={t.faint} flexShrink="0">
                  <Text fontSize="11px" fontWeight="700" color="#f97316" lineHeight="1">{DAY_SHORT[d.getDay()]}</Text>
                  <Text fontSize="18px" fontWeight="800" color={t.text} lineHeight="1.2" sx={NUM}>{pad(d.getDate())}</Text>
                </Flex>
                <Box flex="1" minW="0">
                  <Text fontSize="14px" fontWeight="600" color={t.text} sx={NUM}>{DAY_FULL[d.getDay()]}, {fmtDay(d)}</Text>
                  <Text fontSize="12.5px" color={t.sub}>{roomName}</Text>
                </Box>
                <Text fontSize="14px" fontWeight="700" color={t.text} sx={NUM}>{startTime} – {endTime}</Text>
              </Flex>
            ))}
          </Card>
        </Flex>

        {/* Cột phải */}
        <Flex direction="column" gap="20px">
          <Card t={t} title="Hiệu lực">
            <Flex justify="space-between" align="baseline" mb="10px">
              <Text fontSize="13px" color={t.sub}>Tiến độ</Text>
              <Text fontSize="13.5px" fontWeight="700" color={t.text}>{phase}</Text>
            </Flex>
            <Box h="8px" borderRadius="full" bg={t.track} overflow="hidden">
              <Box h="100%" w={`${pct}%`} bg="#f97316" borderRadius="full" />
            </Box>
            <Flex justify="space-between" mt="8px" fontSize="12.5px" color={t.sub} sx={NUM}>
              <Text>{fmtDay(start)}</Text>
              <Text>{fmtDay(end)}</Text>
            </Flex>
          </Card>

          <Card t={t} title="Thông tin chung">
            <KV t={t} label="Phim">{movieTitle}</KV>
            <KV t={t} label="Phòng chiếu">{roomName}</KV>
            <KV t={t} label="Ngày bắt đầu">{fmtDay(start)}</KV>
            <KV t={t} label="Ngày kết thúc">{fmtDay(end)}</KV>
            <KV t={t} label="Giá vé">{fmt(sch.Price || 0)}</KV>
            <KV t={t} label="Mã lịch" last>#{sch.ScheduleId}</KV>
          </Card>
        </Flex>
      </Grid>
    </Box>
  );
};