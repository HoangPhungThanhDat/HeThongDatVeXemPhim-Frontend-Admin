// src/views/admin/quanlylichchieudinhky/components/ScheduleForm.jsx

import React, { useState, useEffect, useMemo } from "react";
import {
  Box, Flex, Grid, Text, Button, Icon, Input, Select, Switch,
  FormControl, FormLabel, FormErrorMessage, FormHelperText,
  InputGroup, InputRightElement, useColorModeValue,
} from "@chakra-ui/react";
import { MdArrowBack, MdChevronRight, MdCheck } from "react-icons/md";
import { DAYS_OPTIONS_VI, REVERSE_DAYS_MAP, fmt } from "../constants";

// ─── Hằng số & hàm tiện ích ────────────────────────────────────────────────
const VI_TO_INDEX = { "Chủ nhật": 0, "Thứ 2": 1, "Thứ 3": 2, "Thứ 4": 3, "Thứ 5": 4, "Thứ 6": 5, "Thứ 7": 6 };
const DAY_SHORT = { "Thứ 2": "T2", "Thứ 3": "T3", "Thứ 4": "T4", "Thứ 5": "T5", "Thứ 6": "T6", "Thứ 7": "T7", "Chủ nhật": "CN" };
const WEEKDAYS = ["Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6"];
const WEEKEND = ["Thứ 7", "Chủ nhật"];
const NUM = { fontVariantNumeric: "tabular-nums" };
const DAY_MS = 86400000;

const pad = (n) => String(n).padStart(2, "0");
const toKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parseDay = (v) => {
  if (!v) return null;
  const d = new Date(`${v}T00:00:00`);
  return isNaN(d.getTime()) ? null : d;
};
const fmtDay = (d) => (d ? `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}` : "—");
const toMin = (hhmm) => {
  if (!hhmm || !hhmm.includes(":")) return null;
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};

// ─── Thành phần nhỏ ────────────────────────────────────────────────────────
const Section = ({ t, title, desc, children }) => (
  <Box bg={t.card} border="1px solid" borderColor={t.border} borderRadius="12px" overflow="hidden">
    <Box px="22px" py="16px" borderBottom="1px solid" borderColor={t.border}>
      <Text fontSize="15px" fontWeight="700" color={t.text}>{title}</Text>
      {desc && <Text fontSize="13px" color={t.sub} mt="2px">{desc}</Text>}
    </Box>
    <Box p="22px">{children}</Box>
  </Box>
);

const Field = ({ t, label, required, error, hint, children }) => (
  <FormControl isInvalid={!!error}>
    <FormLabel fontSize="13px" fontWeight="600" color={t.text} mb="6px">
      {label}{required && <Text as="span" color="#f97316"> *</Text>}
    </FormLabel>
    {children}
    {error
      ? <FormErrorMessage fontSize="12.5px">{error}</FormErrorMessage>
      : hint && <FormHelperText fontSize="12.5px" color={t.sub} mt="6px">{hint}</FormHelperText>}
  </FormControl>
);

const Chip = ({ t, active, onClick, children }) => (
  <Box as="button" type="button" onClick={onClick} px="12px" h="30px" borderRadius="full" fontSize="12.5px" fontWeight="600"
    border="1px solid" borderColor={active ? "#f97316" : t.border} color={active ? "#f97316" : t.sub}
    bg={active ? "#f9731614" : "transparent"} _hover={{ borderColor: "#f97316", color: "#f97316" }} transition="all 0.15s">
    {children}
  </Box>
);

const KV = ({ t, label, children, last }) => (
  <Flex justify="space-between" align="flex-start" gap="14px" py="9px" borderBottom={last ? "none" : "1px solid"} borderColor={t.border}>
    <Text fontSize="13px" color={t.sub} flexShrink="0">{label}</Text>
    <Text fontSize="13px" fontWeight="600" color={t.text} textAlign="right" sx={NUM}>{children}</Text>
  </Flex>
);

// ─── Component chính ───────────────────────────────────────────────────────
export const ScheduleForm = ({
  schedule, onCancel, onSave, isAdd, movies = [], rooms = [], getMovieTitle, getRoomName, isSubmitting,
}) => {
  const t = {
    card: useColorModeValue("#ffffff", "#0b1437"),
    input: useColorModeValue("#ffffff", "#1B254B"),
    faint: useColorModeValue("#f8fafc", "#111c44"),
    border: useColorModeValue("#e5e9f0", "#2D3A6B"),
    text: useColorModeValue("#0f172a", "#f1f5ff"),
    sub: useColorModeValue("#64748b", "#9fb0d9"),
    hover: useColorModeValue("#f1f5f9", "#16224f"),
  };

  const [form, setForm] = useState({
    movieId: "", roomId: "", days: [], priceBase: 80000,
    startDate: "", endDate: "", startTime: "08:00", endTime: "22:00", status: "Active",
  });
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!schedule) return;
    const daysVI = Array.isArray(schedule.DaysOfWeek)
      ? schedule.DaysOfWeek.map((d) => REVERSE_DAYS_MAP[d] || d) : [];
    setForm({
      movieId: schedule.MovieId || "",
      roomId: schedule.RoomId || "",
      days: daysVI,
      priceBase: Number(schedule.Price) || 0,
      startDate: schedule.StartDate?.split("T")[0] || schedule.StartDate || "",
      endDate: schedule.EndDate?.split("T")[0] || schedule.EndDate || "",
      startTime: schedule.StartTime?.slice(0, 5) || "08:00",
      endTime: schedule.EndTime?.slice(0, 5) || "22:00",
      status: schedule.Status || "Active",
    });
  }, [schedule]);

  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }));
  const setDays = (arr) => set("days")([...arr].sort((a, b) => DAYS_OPTIONS_VI.indexOf(a) - DAYS_OPTIONS_VI.indexOf(b)));
  const toggleDay = (d) => setDays(form.days.includes(d) ? form.days.filter((x) => x !== d) : [...form.days, d]);

  const setRange = (days) => {
    const s = parseDay(form.startDate) || new Date();
    const e = new Date(s); e.setDate(s.getDate() + days - 1);
    setForm((f) => ({ ...f, startDate: toKey(s), endDate: toKey(e) }));
  };

  // ─── Kiểm tra dữ liệu ───
  const errors = useMemo(() => {
    const e = {};
    if (!form.movieId) e.movieId = "Chọn phim cần chiếu.";
    if (!form.roomId) e.roomId = "Chọn phòng chiếu.";
    if (!form.days.length) e.days = "Chọn ít nhất một ngày chiếu trong tuần.";
    if (!form.startTime) e.startTime = "Nhập giờ mở cửa.";
    if (!form.endTime) e.endTime = "Nhập giờ đóng cửa.";
    else if (form.startTime && form.endTime === form.startTime) e.endTime = "Giờ đóng cửa phải khác giờ mở cửa.";
    if (!(Number(form.priceBase) > 0)) e.priceBase = "Giá vé phải lớn hơn 0.";
    if (!form.startDate) e.startDate = "Chọn ngày bắt đầu.";
    if (!form.endDate) e.endDate = "Chọn ngày kết thúc.";
    else if (form.startDate && form.endDate < form.startDate) e.endDate = "Ngày kết thúc phải sau ngày bắt đầu.";
    return e;
  }, [form]);
  const show = (k) => (submitted ? errors[k] : undefined);

  const handleSubmit = () => {
    setSubmitted(true);
    if (Object.keys(errors).length) return;
    onSave({
      ...form,
      movieId: Number(form.movieId),
      roomId: Number(form.roomId),
      priceBase: Number(form.priceBase),
    });
  };

  // ─── Số liệu cho phần xem trước ───
  const sM = toMin(form.startTime), eM = toMin(form.endTime);
  const slotMin = sM !== null && eM !== null && sM !== eM ? (eM > sM ? eM - sM : eM + 1440 - sM) : null;
  const slotText = slotMin ? `${Math.floor(slotMin / 60)} giờ ${pad(slotMin % 60)} phút` : "—";

  const start = parseDay(form.startDate), end = parseDay(form.endDate);
  let total = 0;
  if (start && end && end >= start) {
    const span = Math.min(Math.round((end - start) / DAY_MS), 800);
    const idx = form.days.map((d) => VI_TO_INDEX[d]);
    for (let i = 0; i <= span; i++) {
      const d = new Date(start); d.setDate(start.getDate() + i);
      if (idx.includes(d.getDay())) total++;
    }
  }

  const inputProps = {
    h: "42px", fontSize: "14px", borderRadius: "10px", bg: t.input, color: t.text, borderColor: t.border,
    _hover: { borderColor: "#f97316" },
    _focusVisible: { borderColor: "#f97316", boxShadow: "0 0 0 3px rgba(249,115,22,0.15)" },
  };

  const movieTitle = form.movieId ? getMovieTitle(form.movieId) : "Chưa chọn phim";
  const roomName = form.roomId ? getRoomName(form.roomId) : "Chưa chọn phòng";
  const active = form.status === "Active";

  return (
    <Box pt={{ base: "100px", md: "80px" }} pb="40px" maxW="1180px" mx="auto">
      {/* Breadcrumb */}
      <Flex align="center" gap="4px" fontSize="13px" color={t.sub} mb="14px" wrap="wrap">
        <Text>Lịch chiếu</Text>
        <Icon as={MdChevronRight} boxSize="16px" />
        <Text as="button" onClick={onCancel} _hover={{ color: t.text, textDecoration: "underline" }}>Lịch chiếu định kỳ</Text>
        <Icon as={MdChevronRight} boxSize="16px" />
        <Text color={t.text} fontWeight="600">{isAdd ? "Tạo mới" : `Chỉnh sửa #${schedule?.ScheduleId ?? ""}`}</Text>
      </Flex>

      {/* Tiêu đề */}
      <Flex justify="space-between" align="flex-start" gap="12px" wrap="wrap" mb="24px">
        <Box>
          <Text fontSize={{ base: "24px", md: "30px" }} fontWeight="800" letterSpacing="-0.7px" color={t.text} lineHeight="1.15">
            {isAdd ? "Tạo lịch chiếu định kỳ" : "Chỉnh sửa lịch chiếu định kỳ"}
          </Text>
          <Text mt="6px" fontSize="14px" color={t.sub}>
            Thiết lập phim, phòng và khung giờ lặp lại hằng tuần cho một khoảng thời gian.
          </Text>
        </Box>
        <Button variant="outline" size="sm" h="34px" borderColor={t.border} color={t.text} bg={t.card} _hover={{ bg: t.hover }}
          leftIcon={<Icon as={MdArrowBack} />} onClick={onCancel}>Quay lại</Button>
      </Flex>

      <Grid templateColumns={{ base: "1fr", xl: "1fr 340px" }} gap="20px" alignItems="start">
        {/* ── Cột form ── */}
        <Flex direction="column" gap="20px">
          <Section t={t} title="Phim và phòng chiếu" desc="Chọn phim và phòng sẽ áp dụng lịch này.">
            <Grid templateColumns={{ base: "1fr", md: "1fr 1fr" }} gap="18px">
              <Field t={t} label="Phim" required error={show("movieId")}>
                <Select {...inputProps} value={form.movieId} onChange={(e) => set("movieId")(e.target.value)}>
                  <option value="">Chọn phim</option>
                  {movies.map((m) => <option key={m.MovieId} value={m.MovieId}>{m.Title}</option>)}
                </Select>
              </Field>
              <Field t={t} label="Phòng chiếu" required error={show("roomId")}>
                <Select {...inputProps} value={form.roomId} onChange={(e) => set("roomId")(e.target.value)}>
                  <option value="">Chọn phòng</option>
                  {rooms.map((r) => <option key={r.RoomId} value={r.RoomId}>{r.Name}</option>)}
                </Select>
              </Field>
            </Grid>
          </Section>

          <Section t={t} title="Ngày chiếu trong tuần" desc="Lịch sẽ lặp lại vào các ngày được chọn.">
            <FormControl isInvalid={!!show("days")}>
              <Grid templateColumns="repeat(7, 1fr)" gap={{ base: "6px", md: "10px" }}>
                {DAYS_OPTIONS_VI.map((d) => {
                  const on = form.days.includes(d);
                  return (
                    <Box key={d} as="button" type="button" onClick={() => toggleDay(d)} py="14px" borderRadius="10px"
                      border="1px solid" borderColor={on ? "#f97316" : t.border} bg={on ? "#f97316" : "transparent"}
                      color={on ? "white" : t.text} fontWeight="700" fontSize={{ base: "13px", md: "14px" }}
                      _hover={{ borderColor: "#f97316", bg: on ? "#ea580c" : t.hover }} transition="all 0.15s">
                      {DAY_SHORT[d] || d}
                    </Box>
                  );
                })}
              </Grid>
              <FormErrorMessage fontSize="12.5px">{show("days")}</FormErrorMessage>
            </FormControl>
            <Flex gap="8px" mt="14px" wrap="wrap">
              <Chip t={t} active={form.days.length === 7} onClick={() => setDays(DAYS_OPTIONS_VI)}>Cả tuần</Chip>
              <Chip t={t} active={form.days.length === 5 && WEEKDAYS.every((d) => form.days.includes(d))} onClick={() => setDays(WEEKDAYS)}>Thứ 2 – Thứ 6</Chip>
              <Chip t={t} active={form.days.length === 2 && WEEKEND.every((d) => form.days.includes(d))} onClick={() => setDays(WEEKEND)}>Cuối tuần</Chip>
              {form.days.length > 0 && <Chip t={t} onClick={() => setDays([])}>Bỏ chọn</Chip>}
            </Flex>
          </Section>

          <Section t={t} title="Khung giờ và giá vé" desc="Giờ mở cửa, đóng cửa của lịch và giá vé áp dụng.">
            <Grid templateColumns={{ base: "1fr", md: "1fr 1fr 1fr" }} gap="18px">
              <Field t={t} label="Giờ mở cửa" required error={show("startTime")}>
                <Input {...inputProps} type="time" value={form.startTime} onChange={(e) => set("startTime")(e.target.value)} />
              </Field>
              <Field t={t} label="Giờ đóng cửa" required error={show("endTime")} hint={slotMin ? `Tổng thời gian: ${slotText}` : undefined}>
                <Input {...inputProps} type="time" value={form.endTime} onChange={(e) => set("endTime")(e.target.value)} />
              </Field>
              <Field t={t} label="Giá vé" required error={show("priceBase")} hint={Number(form.priceBase) > 0 ? fmt(form.priceBase) : undefined}>
                <InputGroup>
                  <Input {...inputProps} type="number" step="5000" min="0" pr="40px" value={form.priceBase}
                    onChange={(e) => set("priceBase")(parseInt(e.target.value) || 0)} />
                  <InputRightElement h="42px" pointerEvents="none" color={t.sub} fontSize="13px">₫</InputRightElement>
                </InputGroup>
              </Field>
            </Grid>
          </Section>

          <Section t={t} title="Thời gian hiệu lực" desc="Khoảng ngày mà lịch có tác dụng.">
            <Grid templateColumns={{ base: "1fr", md: "1fr 1fr" }} gap="18px">
              <Field t={t} label="Ngày bắt đầu" required error={show("startDate")}>
                <Input {...inputProps} type="date" value={form.startDate} onChange={(e) => set("startDate")(e.target.value)} />
              </Field>
              <Field t={t} label="Ngày kết thúc" required error={show("endDate")}>
                <Input {...inputProps} type="date" min={form.startDate || undefined} value={form.endDate} onChange={(e) => set("endDate")(e.target.value)} />
              </Field>
            </Grid>
            <Flex gap="8px" mt="14px" align="center" wrap="wrap">
              <Text fontSize="13px" color={t.sub}>Đặt nhanh:</Text>
              <Chip t={t} onClick={() => setRange(7)}>1 tuần</Chip>
              <Chip t={t} onClick={() => setRange(30)}>1 tháng</Chip>
              <Chip t={t} onClick={() => setRange(90)}>3 tháng</Chip>
            </Flex>
          </Section>

          <Section t={t} title="Trạng thái">
            <Flex justify="space-between" align="center" gap="16px">
              <Box>
                <Text fontSize="14px" fontWeight="600" color={t.text}>Kích hoạt lịch chiếu</Text>
                <Text fontSize="13px" color={t.sub} mt="2px">
                  {active ? "Lịch đang hoạt động." : "Lịch đang tạm dừng."}
                </Text>
              </Box>
              <Switch size="lg" colorScheme="orange" isChecked={active}
                onChange={(e) => set("status")(e.target.checked ? "Active" : "Inactive")} />
            </Flex>
          </Section>

          {/* Thanh hành động */}
          <Flex position="sticky" bottom="12px" zIndex="5" align="center" justify="space-between" gap="12px" wrap="wrap"
            px="20px" py="14px" bg={t.card} border="1px solid" borderColor={t.border} borderRadius="12px"
            boxShadow="0 8px 24px rgba(15,23,42,0.08)">
            <Text fontSize="13px" color={t.sub}>
              {submitted && Object.keys(errors).length
                ? `Còn ${Object.keys(errors).length} mục cần kiểm tra.`
                : <>Các trường có <Text as="span" color="#f97316">*</Text> là bắt buộc.</>}
            </Text>
            <Flex gap="10px">
              <Button variant="outline" h="40px" borderColor={t.border} color={t.text} _hover={{ bg: t.hover }}
                onClick={onCancel} isDisabled={isSubmitting}>Hủy bỏ</Button>
              <Button h="40px" px="22px" bg="#f97316" color="white" _hover={{ bg: "#ea580c" }} fontWeight="700"
                leftIcon={<Icon as={MdCheck} />} onClick={handleSubmit} isLoading={isSubmitting} loadingText="Đang lưu...">
                {isAdd ? "Tạo lịch chiếu" : "Lưu thay đổi"}
              </Button>
            </Flex>
          </Flex>
        </Flex>

        {/* ── Cột xem trước ── */}
        <Box position={{ xl: "sticky" }} top="90px" display={{ base: "none", md: "block" }}>
          <Box bg={t.card} border="1px solid" borderColor={t.border} borderRadius="12px" overflow="hidden">
            <Box h="4px" bg="#f97316" />
            <Box p="20px">
              <Text fontSize="12px" color={t.sub}>Xem trước lịch</Text>
              <Text mt="4px" fontSize="18px" fontWeight="800" color={form.movieId ? t.text : t.sub} lineHeight="1.3">{movieTitle}</Text>
              <Text fontSize="13px" color={t.sub} mt="2px">{roomName}</Text>

              <Grid templateColumns="repeat(7, 1fr)" gap="4px" mt="16px">
                {DAYS_OPTIONS_VI.map((d) => {
                  const on = form.days.includes(d);
                  return (
                    <Box key={d} textAlign="center" py="6px" borderRadius="6px" fontSize="11.5px" fontWeight="700"
                      bg={on ? "#f9731620" : t.faint} color={on ? "#f97316" : t.sub}>
                      {DAY_SHORT[d] || d}
                    </Box>
                  );
                })}
              </Grid>

              <Box mt="12px">
                <KV t={t} label="Khung giờ">{form.startTime} – {form.endTime}</KV>
                <KV t={t} label="Giá vé">{fmt(form.priceBase || 0)}</KV>
                <KV t={t} label="Hiệu lực">{start ? fmtDay(start) : "—"} → {end ? fmtDay(end) : "—"}</KV>
                <KV t={t} label="Số lần chiếu dự kiến">{total}</KV>
                <KV t={t} label="Trạng thái" last>
                  <Text as="span" color={active ? "#10b981" : "#f59e0b"} fontWeight="700">{active ? "Hoạt động" : "Tạm dừng"}</Text>
                </KV>
              </Box>
            </Box>
          </Box>
        </Box>
      </Grid>
    </Box>
  );
};