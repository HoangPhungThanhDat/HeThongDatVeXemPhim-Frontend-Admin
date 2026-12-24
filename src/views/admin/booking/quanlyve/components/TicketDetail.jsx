// src/views/admin/quanlyve/components/TicketDetail.jsx

import React from "react";
import {
  Box, Flex, Grid, Text, Button, Icon, IconButton, Tooltip, Image,
  useToast, useColorModeValue,
} from "@chakra-ui/react";
import {
  MdArrowBack, MdEdit, MdCancel, MdContentCopy, MdChevronRight, MdDelete, MdMovie,
  MdCalendarToday, MdAccessTime, MdLocationOn, MdMeetingRoom, MdCheck, MdClose,
} from "react-icons/md";
import { QRCodeCanvas } from "qrcode.react";

const NUM = { fontVariantNumeric: "tabular-nums" };
const ORANGE = "#f97316";

// ─── Trạng thái vé ─────────────────────────────────────────────────────────
const parseStatus = (status) => {
  const s = String(status || "").toLowerCase();
  const cancelled = s.includes("hủy") || s.includes("cancel");
  const checkedIn = s.includes("check-in");
  const paid = checkedIn || s.includes("thanh toán") || s.includes("paid");
  const color = cancelled ? "#ef4444" : checkedIn ? "#3b82f6" : paid ? "#10b981" : "#f59e0b";
  return { cancelled, checkedIn, paid, color };
};

// Các bước vòng đời vé suy ra từ trạng thái hiện tại
const buildSteps = ({ cancelled, checkedIn, paid }) => {
  if (cancelled) {
    return [
      { label: "Đặt vé", note: "Vé được tạo", state: "done" },
      { label: "Đã hủy", note: "Vé không còn hiệu lực", state: "failed" },
    ];
  }
  return [
    { label: "Đặt vé", note: "Vé được tạo", state: "done" },
    { label: "Thanh toán", note: paid ? "Đã thanh toán" : "Đang chờ thanh toán", state: paid ? "done" : "current" },
    { label: "Soát vé", note: checkedIn ? "Đã check-in" : "Chưa check-in", state: checkedIn ? "done" : paid ? "current" : "todo" },
  ];
};

// ─── Thành phần nhỏ ────────────────────────────────────────────────────────
const Card = ({ t, title, children, pad = "20px" }) => (
  <Box bg={t.card} border="1px solid" borderColor={t.border} borderRadius="14px" overflow="hidden">
    {title && (
      <Box px="22px" py="15px" borderBottom="1px solid" borderColor={t.border}>
        <Text fontSize="14px" fontWeight="700" color={t.text}>{title}</Text>
      </Box>
    )}
    <Box p={pad}>{children}</Box>
  </Box>
);

const KV = ({ label, children, last, t }) => (
  <Flex justify="space-between" align="center" gap="14px" py="11px" borderBottom={last ? "none" : "1px solid"} borderColor={t.border}>
    <Text fontSize="13px" color={t.sub} flexShrink="0">{label}</Text>
    <Flex align="center" gap="2px" minW="0">{children}</Flex>
  </Flex>
);

const HeroInfo = ({ icon, label, value, t }) => (
  <Box minW="0">
    <Flex align="center" gap="6px" color={t.sub} mb="5px">
      <Icon as={icon} boxSize="14px" />
      <Text fontSize="12px" fontWeight="500">{label}</Text>
    </Flex>
    <Text fontSize="17px" fontWeight="700" color={t.text} noOfLines={1} sx={NUM}>{value || "—"}</Text>
  </Box>
);

const Stepper = ({ steps, t }) => {
  const color = { done: "#10b981", current: "#f59e0b", failed: "#ef4444", todo: t.border };
  return (
    <Flex>
      {steps.map((s, i) => (
        <Flex key={s.label} flex="1" direction="column" minW="0">
          <Flex align="center">
            <Flex w="28px" h="28px" borderRadius="full" align="center" justify="center" flexShrink="0"
              bg={s.state === "todo" ? "transparent" : color[s.state]} border="2px solid" borderColor={color[s.state]}>
              {s.state === "done" && <Icon as={MdCheck} color="white" boxSize="16px" />}
              {s.state === "failed" && <Icon as={MdClose} color="white" boxSize="16px" />}
              {s.state === "current" && <Box w="8px" h="8px" borderRadius="full" bg="white" />}
            </Flex>
            {i < steps.length - 1 && (
              <Box flex="1" h="2px" mx="10px" bg={steps[i + 1].state === "todo" || steps[i + 1].state === "current" ? t.border : color[steps[i + 1].state]} />
            )}
          </Flex>
          <Text mt="10px" fontSize="14px" fontWeight="700" color={t.text}>{s.label}</Text>
          <Text fontSize="12.5px" color={t.sub}>{s.note}</Text>
        </Flex>
      ))}
    </Flex>
  );
};

// ─── Component chính ───────────────────────────────────────────────────────
export const TicketDetail = ({ ticket, onBack, onEdit, onDelete, onCancel }) => {
  const toast = useToast();
  const t = {
    page: useColorModeValue("#f4f6fa", "#111c44"),
    card: useColorModeValue("#ffffff", "#0b1437"),
    faint: useColorModeValue("#f8fafc", "#111c44"),
    border: useColorModeValue("#e5e9f0", "#2D3A6B"),
    text: useColorModeValue("#0f172a", "#f1f5ff"),
    sub: useColorModeValue("#64748b", "#9fb0d9"),
    hover: useColorModeValue("#f1f5f9", "#16224f"),
    seat: useColorModeValue("#ea580c", "#fdba74"),
    glow: useColorModeValue("0 1px 3px rgba(15,23,42,0.06)", "0 12px 32px rgba(2,6,23,0.35)"),
    posterOpacity: useColorModeValue(0.07, 0.16),
  };
  if (!ticket) return null;

  const st = parseStatus(ticket.status);
  const seats = String(ticket.seat || "").split(",").map((s) => s.trim()).filter(Boolean);

  // ticket.showtime dạng "08:00 27/10/2026 - Phòng Vip 01"
  const showtimeParts = String(ticket.showtime || "").split(" - ");
  const [timePart, datePart] = (showtimeParts[0] || "").split(" ");
  const roomName = showtimeParts[1]?.replace("Phòng", "").trim() || ticket.room || "—";

  const qrData = JSON.stringify({ code: ticket.code, id: ticket.id });

  const copy = (text, label) => {
    navigator.clipboard?.writeText(String(text));
    toast({ title: `Đã sao chép ${label}`, status: "success", duration: 1500, position: "top-right" });
  };
  const CopyBtn = ({ value, label }) => (
    <Tooltip label={`Sao chép ${label}`} hasArrow>
      <IconButton aria-label={`Sao chép ${label}`} size="xs" variant="ghost"
        color={t.sub} _hover={{ bg: t.hover, color: t.text }}
        icon={<Icon as={MdContentCopy} boxSize="14px" />} onClick={() => copy(value, label)} />
    </Tooltip>
  );

  const notch = (pos) => (
    <Box position="absolute" w="24px" h="24px" borderRadius="full" bg={t.page} border="1px solid" borderColor={t.border} zIndex="2" {...pos} />
  );

  return (
    <Box pt="0" pb="50px">
      <Box bg={t.page} borderRadius="18px" p={{ base: "14px", md: "24px" }}>
        <Box maxW="1180px" mx="auto">
          {/* Breadcrumb + hành động */}
          <Flex justify="space-between" align="center" wrap="wrap" gap="12px" mb="20px">
            <Flex align="center" gap="4px" fontSize="13px" color={t.sub} wrap="wrap">
              <Text>Vé &amp; Đơn hàng</Text>
              <Icon as={MdChevronRight} boxSize="16px" />
              <Text as="button" onClick={onBack} _hover={{ color: t.text, textDecoration: "underline" }}>Quản lý vé</Text>
              <Icon as={MdChevronRight} boxSize="16px" />
              <Text color={t.text} fontWeight="600" fontFamily="mono">{ticket.code}</Text>
            </Flex>
            <Flex gap="8px">
              <Button size="sm" h="36px" variant="outline" borderColor={t.border} color={t.text} bg={t.card}
                _hover={{ bg: t.hover }} leftIcon={<Icon as={MdArrowBack} />} onClick={onBack}>Quay lại</Button>
              {onCancel && !st.cancelled && (
                <Button size="sm" h="36px" variant="outline" borderColor={t.border} color={t.text} bg={t.card}
                  _hover={{ bg: t.hover }} leftIcon={<Icon as={MdCancel} />}
                  onClick={() => onCancel(ticket.id, ticket.showtimeSeatId)}>Hủy vé</Button>
              )}
              <Button size="sm" h="36px" bg={ORANGE} color="white" _hover={{ bg: "#ea580c" }}
                leftIcon={<Icon as={MdEdit} />} onClick={() => onEdit(ticket)}>Chỉnh sửa</Button>
            </Flex>
          </Flex>

          {/* ═════ VÉ CHÍNH ═════ */}
          <Flex direction={{ base: "column", lg: "row" }} position="relative" overflow="hidden" borderRadius="20px"
            bg={t.card} color={t.text} border="1px solid" borderColor={t.border} boxShadow={t.glow}>
            {ticket.posterUrl && (
              <Image src={ticket.posterUrl} alt="" position="absolute" inset="0" w="100%" h="100%" objectFit="cover"
                opacity={t.posterOpacity} filter="blur(28px)" transform="scale(1.2)" pointerEvents="none" />
            )}
            <Box position="absolute" top="0" left="0" right="0" h="4px" bg={ORANGE} zIndex="1" />

            {/* Poster */}
            <Box display={{ base: "none", md: "block" }} p="32px" pr="0" position="relative" flexShrink="0">
              {ticket.posterUrl ? (
                <Image src={ticket.posterUrl} alt={ticket.movie} w="150px" h="220px" objectFit="cover" borderRadius="12px"
                  boxShadow="0 10px 24px rgba(15,23,42,0.25)" />
              ) : (
                <Flex w="150px" h="220px" borderRadius="12px" bg={t.faint} border="1px solid" borderColor={t.border}
                  align="center" justify="center"><Icon as={MdMovie} boxSize="40px" color={t.sub} /></Flex>
              )}
            </Box>

            {/* Thông tin */}
            <Box flex="1" minW="0" p={{ base: "26px 22px", md: "32px" }} position="relative">
              <Flex align="center" gap="12px" wrap="wrap" mb="14px">
                <Flex display="inline-flex" align="center" gap="7px" px="12px" py="5px" borderRadius="full" bg={`${st.color}1f`}>
                  <Box w="7px" h="7px" borderRadius="full" bg={st.color} />
                  <Text fontSize="13px" fontWeight="700" color={st.color}>{ticket.status}</Text>
                </Flex>
                <Flex align="center" gap="2px">
                  <Text fontFamily="mono" fontSize="13px" color={t.sub} letterSpacing="1px">{ticket.code}</Text>
                  <CopyBtn value={ticket.code} label="mã vé" />
                </Flex>
              </Flex>

              <Text fontSize={{ base: "28px", md: "38px" }} fontWeight="800" lineHeight="1.12" letterSpacing="-1px" mb="26px">
                {ticket.movie}
              </Text>

              <Grid templateColumns={{ base: "1fr 1fr", md: "repeat(4, 1fr)" }} gap="20px" mb="26px">
                <HeroInfo icon={MdCalendarToday} label="Ngày chiếu" value={datePart} t={t} />
                <HeroInfo icon={MdAccessTime} label="Giờ chiếu" value={timePart} t={t} />
                <HeroInfo icon={MdLocationOn} label="Rạp" value={ticket.cinema || "Gấu Phim"} t={t} />
                <HeroInfo icon={MdMeetingRoom} label="Phòng" value={roomName} t={t} />
              </Grid>

              <Text fontSize="12px" color={t.sub} mb="8px">Ghế ({seats.length})</Text>
              <Flex gap="8px" wrap="wrap">
                {seats.length ? seats.map((s) => (
                  <Flex key={s} minW="48px" h="44px" px="12px" borderRadius="10px" align="center" justify="center"
                    bg="#f9731614" border="1px solid #f9731655">
                    <Text fontSize="16px" fontWeight="800" color={t.seat}>{s}</Text>
                  </Flex>
                )) : <Text fontSize="14px" color={t.sub}>—</Text>}
              </Flex>
            </Box>

            {/* Đường xé */}
            <Box display={{ base: "none", lg: "block" }} position="relative" w="0" borderLeft="2px dashed" borderColor={t.border} zIndex="1">
              {notch({ top: "-12px", left: "-13px" })}
              {notch({ bottom: "-12px", left: "-13px" })}
            </Box>
            <Box display={{ base: "block", lg: "none" }} position="relative" h="0" borderTop="2px dashed" borderColor={t.border} zIndex="1">
              {notch({ left: "-12px", top: "-13px" })}
              {notch({ right: "-12px", top: "-13px" })}
            </Box>

            {/* QR */}
            <Flex w={{ base: "100%", lg: "270px" }} direction="column" align="center" justify="center" p="28px" position="relative">
              <Box p="12px" bg="white" borderRadius="14px" border="1px solid" borderColor={t.border} opacity={st.cancelled ? 0.3 : 1}>
                <QRCodeCanvas value={qrData} size={150} level="H" />
              </Box>
              <Text mt="14px" fontSize="13px" textAlign="center" color={t.sub}>
                {st.cancelled ? "Vé đã hủy, mã QR hết hiệu lực" : "Đưa mã này cho nhân viên soát vé"}
              </Text>
            </Flex>
          </Flex>

          {/* ═════ TIẾN TRÌNH ═════ */}
          <Box mt="20px">
            <Card t={t} title="Tiến trình vé" pad="22px 24px">
              <Stepper steps={buildSteps(st)} t={t} />
            </Card>
          </Box>

          {/* ═════ CHI TIẾT ═════ */}
          <Grid templateColumns={{ base: "1fr", xl: "1fr 360px" }} gap="20px" alignItems="start" mt="20px">
            <Flex direction="column" gap="20px">
              <Card t={t} title="Khách hàng">
                <Flex align="center" gap="14px" mb="6px">
                  <Flex w="46px" h="46px" borderRadius="full" bg="#f9731620" color={ORANGE} align="center" justify="center"
                    fontWeight="800" fontSize="18px" flexShrink="0">
                    {String(ticket.customer || "?").charAt(0).toUpperCase()}
                  </Flex>
                  <Box minW="0">
                    <Text fontSize="16px" fontWeight="700" color={t.text} noOfLines={1}>{ticket.customer || "Khách vãng lai"}</Text>
                    <Text fontSize="12.5px" color={t.sub}>Người đặt vé</Text>
                  </Box>
                </Flex>
                <KV t={t} label="Số điện thoại" last>
                  <Text fontSize="13.5px" fontWeight="600" color={t.text} sx={NUM}>{ticket.phone || "—"}</Text>
                  {ticket.phone && <CopyBtn value={ticket.phone} label="số điện thoại" />}
                </KV>
              </Card>

              <Card t={t} title="Chi tiết vé">
                <KV t={t} label="Mã vé">
                  <Text fontSize="13.5px" fontWeight="600" color={t.text} fontFamily="mono">{ticket.code}</Text>
                  <CopyBtn value={ticket.code} label="mã vé" />
                </KV>
                <KV t={t} label="Mã nội bộ"><Text fontSize="13.5px" fontWeight="600" color={t.text} sx={NUM}>#{ticket.id}</Text></KV>
                <KV t={t} label="Phim"><Text fontSize="13.5px" fontWeight="600" color={t.text} textAlign="right">{ticket.movie}</Text></KV>
                <KV t={t} label="Suất chiếu"><Text fontSize="13.5px" fontWeight="600" color={t.text} sx={NUM}>{timePart} · {datePart}</Text></KV>
                <KV t={t} label="Rạp · Phòng" last><Text fontSize="13.5px" fontWeight="600" color={t.text}>{ticket.cinema || "Gấu Phim"} · {roomName}</Text></KV>
              </Card>
            </Flex>

            <Flex direction="column" gap="20px">
              <Card t={t} title="Thanh toán">
                <Text fontSize="13px" color={t.sub}>Tổng thanh toán</Text>
                <Text fontSize="32px" fontWeight="800" letterSpacing="-1px" color={t.text} lineHeight="1.15" sx={NUM}>{ticket.price}</Text>
                <Box mt="10px">
                  <KV t={t} label="Số ghế"><Text fontSize="13.5px" fontWeight="600" color={t.text} sx={NUM}>{seats.length}</Text></KV>
                  <KV t={t} label="Trạng thái" last>
                    <Flex align="center" gap="6px">
                      <Box w="7px" h="7px" borderRadius="full" bg={st.color} />
                      <Text fontSize="13.5px" fontWeight="700" color={st.color}>{ticket.status}</Text>
                    </Flex>
                  </KV>
                </Box>
              </Card>

              <Box bg={t.card} border="1px solid" borderColor="#ef444455" borderRadius="14px" p="20px">
                <Text fontSize="14px" fontWeight="700" color="#ef4444">Xóa vé</Text>
                <Text fontSize="13px" color={t.sub} mt="4px" mb="14px">
                  Xóa vĩnh viễn vé này khỏi hệ thống. Thao tác không thể hoàn tác.
                </Text>
                <Button size="sm" h="36px" variant="outline" borderColor="#ef444466" color="#ef4444"
                  _hover={{ bg: "#ef44441a" }} leftIcon={<Icon as={MdDelete} />}
                  onClick={() => onDelete(ticket.id, ticket.showtimeSeatId)}>Xóa vé này</Button>
              </Box>
            </Flex>
          </Grid>
        </Box>
      </Box>
    </Box>
  );
};