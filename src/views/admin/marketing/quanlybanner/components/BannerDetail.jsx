// src/views/admin/marketing/quanlybanner/components/BannerDetail.jsx
import React from "react";
import {
  Box, Flex, Grid, Text, Button, Icon, IconButton, Tooltip, Image,
  useColorModeValue, useToast,
} from "@chakra-ui/react";
import {
  MdArrowBack, MdEdit, MdChevronRight, MdContentCopy, MdImage, MdOpenInNew,
  MdLayers, MdPinDrop, MdSchedule, MdLink, MdAdd,
} from "react-icons/md";
import { STATUS_MAP, POSITION_MAP } from "../constants";

const ORANGE = "#f97316";
const NUM = { fontVariantNumeric: "tabular-nums" };
const pad = (n) => String(n).padStart(2, "0");

// HH:mm:ss dd/MM/yyyy
const formatDate = (v) => {
  if (!v) return "—";
  const d = new Date(v);
  if (isNaN(d.getTime())) return String(v);
  return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())} ${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
};
const formatShort = (d) => `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
const formatHM = (d) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;

const statusColor = (s) => {
  const v = String(s || "").toLowerCase();
  if (v === "active") return "#10b981";
  if (v === "inactive") return "#94a3b8";
  return "#f59e0b";
};

// ─── Thành phần nhỏ ────────────────────────────────────────────────────────
const Card = ({ t, title, action, children }) => (
  <Box bg={t.card} border="1px solid" borderColor={t.border} borderRadius="14px" overflow="hidden">
    <Flex align="center" justify="space-between" px="22px" py="15px" borderBottom="1px solid" borderColor={t.border}>
      <Text fontSize="15px" fontWeight="700" color={t.text}>{title}</Text>
      {action}
    </Flex>
    <Box p="22px">{children}</Box>
  </Box>
);

const Prop = ({ t, label, children, last }) => (
  <Flex justify="space-between" align="center" gap="14px" py="11px" borderBottom={last ? "none" : "1px solid"} borderColor={t.border}>
    <Text fontSize="13px" color={t.sub} flexShrink="0">{label}</Text>
    <Flex align="center" gap="2px" minW="0" justify="flex-end">{children}</Flex>
  </Flex>
);

const Stat = ({ t, icon, label, value, first }) => (
  <Flex align="center" gap="14px" px={{ base: "16px", md: "22px" }} py="18px" minW="0"
    borderLeft={{ base: "none", md: first ? "none" : "1px solid" }} borderColor={t.border}>
    <Flex w="40px" h="40px" borderRadius="11px" bg="#f9731618" align="center" justify="center" flexShrink="0">
      <Icon as={icon} boxSize="20px" color={ORANGE} />
    </Flex>
    <Box minW="0">
      <Text fontSize="12px" color={t.sub}>{label}</Text>
      <Text fontSize="16px" fontWeight="700" color={t.text} noOfLines={1} sx={NUM}>{value}</Text>
    </Box>
  </Flex>
);

const Chip = ({ children, color, t }) => (
  <Flex display="inline-flex" align="center" px="10px" h="26px" borderRadius="full" fontSize="12.5px" fontWeight="600"
    bg={color ? `${color}1f` : t.faint} color={color || t.sub} border="1px solid" borderColor={color ? "transparent" : t.border}>
    {children}
  </Flex>
);

// ─── Component chính ───────────────────────────────────────────────────────
export function BannerDetail({ banner, onBack, onEdit }) {
  const toast = useToast();
  const t = {
    card: useColorModeValue("#ffffff", "#0b1437"),
    faint: useColorModeValue("#f6f8fb", "#111c44"),
    border: useColorModeValue("#e5e9f0", "#2D3A6B"),
    text: useColorModeValue("#0f172a", "#f1f5ff"),
    sub: useColorModeValue("#64748b", "#9fb0d9"),
    hover: useColorModeValue("#f1f5f9", "#16224f"),
    track: useColorModeValue("#e8ecf3", "#2D3A6B"),
    shadow: useColorModeValue("0 10px 30px rgba(15,23,42,0.08)", "0 10px 30px rgba(0,0,0,0.35)"),
  };
  if (!banner) return null;

  // Lấy dữ liệu với nhiều tên trường dự phòng
  const id = banner.BannerId || banner.id || banner.ID || "N/A";
  const title = banner.Title || banner.title || "Không có tiêu đề";
  const image = banner.ImageUrl || banner.image || "";
  const status = banner.Status || banner.status || "Inactive";
  const linkType = banner.LinkType || banner.linkType || "None";
  const linkTarget = banner.linkTarget || banner.LinkUrl || banner.linkUrl || "";
  const scheduleStart = banner.ScheduleStart || banner.scheduleStart || "";
  const scheduleEnd = banner.ScheduleEnd || banner.scheduleEnd || "";
  const scheduledOn = banner.ScheduledOn !== undefined ? banner.ScheduledOn : (banner.scheduledOn || false);
  const order = banner.order || banner.Order || 0;
  const note = banner.Note || banner.note || "";
  const position = banner.Position || banner.position || "";
  const userId = banner.UserId || banner.userId || banner.user_id || "N/A";
  const updatedBy = banner.UpdatedBy || banner.updatedBy || banner.updated_by || "N/A";
  const createdAt = banner.CreatedAt || banner.createdAt || banner.created_at || "";
  const updatedAt = banner.UpdatedAt || banner.updatedAt || banner.updated_at || "";

  const displayStatus = STATUS_MAP[status] || status;
  const displayPosition = POSITION_MAP[position] || position || "Chưa xác định";
  const sColor = statusColor(status);
  const hasLinkType = linkType && linkType !== "None";
  const isUrl = /^(https?:\/\/|\/)/.test(linkTarget);

  const copy = (text, label) => {
    navigator.clipboard?.writeText(String(text));
    toast({ title: `Đã sao chép ${label}`, status: "success", duration: 1500, position: "top-right" });
  };
  const CopyBtn = ({ value, label }) => (
    <Tooltip label={`Sao chép ${label}`} hasArrow>
      <IconButton aria-label={`Sao chép ${label}`} size="xs" variant="ghost" color={t.sub}
        _hover={{ bg: t.hover, color: t.text }} icon={<Icon as={MdContentCopy} boxSize="14px" />}
        onClick={() => copy(value, label)} />
    </Tooltip>
  );

  // ─── Dòng thời gian hẹn giờ ───
  const start = scheduleStart ? new Date(scheduleStart) : null;
  const end = scheduleEnd ? new Date(scheduleEnd) : null;
  const validSched = scheduledOn && start && end && !isNaN(start) && !isNaN(end) && end > start;
  const now = new Date();
  let phase = "", phaseColor = t.sub, pct = 0, nowPct = null;
  if (validSched) {
    pct = Math.min(Math.max(((now - start) / (end - start)) * 100, 0), 100);
    if (now < start) { phase = "Chưa bắt đầu"; phaseColor = "#f59e0b"; }
    else if (now > end) { phase = "Đã kết thúc"; phaseColor = "#94a3b8"; }
    else { phase = "Đang hiển thị"; phaseColor = "#10b981"; nowPct = pct; }
  }

  // ─── Nhật ký hoạt động ───
  const activity = [];
  const sameTime = createdAt && updatedAt && String(createdAt) === String(updatedAt);
  if (updatedAt && !sameTime) activity.push({ icon: MdEdit, title: "Cập nhật banner", who: updatedBy, time: updatedAt });
  activity.push({ icon: MdAdd, title: "Tạo banner", who: userId, time: createdAt });

  return (
    <Box pt="0" pb="40px" maxW="1180px" mx="auto">
      {/* Breadcrumb + hành động */}
      <Flex justify="space-between" align="center" wrap="wrap" gap="12px" mb="22px">
        <Flex align="center" gap="4px" fontSize="13px" color={t.sub} wrap="wrap">
          <Text>Marketing</Text>
          <Icon as={MdChevronRight} boxSize="16px" />
          <Text as="button" onClick={onBack} _hover={{ color: t.text, textDecoration: "underline" }}>Quản lý banner</Text>
          <Icon as={MdChevronRight} boxSize="16px" />
          <Text color={t.text} fontWeight="600" sx={NUM}>#{id}</Text>
        </Flex>
        <Flex gap="8px">
          <Button size="sm" h="36px" variant="outline" borderColor={t.border} color={t.text} bg={t.card}
            _hover={{ bg: t.hover }} leftIcon={<Icon as={MdArrowBack} />} onClick={onBack}>Quay lại</Button>
          <Button size="sm" h="36px" bg={ORANGE} color="white" _hover={{ bg: "#ea580c" }}
            leftIcon={<Icon as={MdEdit} />} onClick={onEdit}>Chỉnh sửa</Button>
        </Flex>
      </Flex>

      {/* Tiêu đề */}
      <Box mb="24px">
        <Flex align="center" gap="14px" wrap="wrap">
          <Text fontSize={{ base: "26px", md: "36px" }} fontWeight="800" letterSpacing="-1px" lineHeight="1.12" color={t.text}>
            {title}
          </Text>
          <Flex display="inline-flex" align="center" gap="7px" px="13px" py="6px" borderRadius="full" bg={`${sColor}1f`}>
            <Box w="7px" h="7px" borderRadius="full" bg={sColor} />
            <Text fontSize="13px" fontWeight="700" color={sColor}>{displayStatus}</Text>
          </Flex>
        </Flex>
        <Flex gap="8px" mt="12px" wrap="wrap">
          <Chip t={t}>{displayPosition}</Chip>
          <Chip t={t}>Thứ tự #{order}</Chip>
          {hasLinkType && <Chip t={t}>Liên kết: {linkType}</Chip>}
          {scheduledOn && <Chip t={t} color="#3b82f6">Hẹn giờ</Chip>}
        </Flex>
      </Box>

      {/* ═════ XEM TRƯỚC BANNER ═════ */}
      <Box position="relative" overflow="hidden" borderRadius="18px" border="1px solid" borderColor={t.border}
        bg={t.faint} boxShadow={t.shadow} mb="20px">
        {image && (
          <Image src={image} alt="" position="absolute" inset="0" w="100%" h="100%" objectFit="cover"
            filter="blur(36px)" opacity="0.55" transform="scale(1.25)" pointerEvents="none" />
        )}
        <Flex position="relative" justify="center" align="center" p={{ base: "16px", md: "32px" }} minH="220px">
          <Image src={image} alt={title} maxW="100%" maxH={{ base: "260px", md: "420px" }} objectFit="contain"
            borderRadius="10px" boxShadow="0 16px 40px rgba(2,6,23,0.35)"
            fallback={
              <Flex direction="column" align="center" gap="8px" color={t.sub}>
                <Icon as={MdImage} boxSize="38px" />
                <Text fontSize="13px">Chưa có ảnh banner</Text>
              </Flex>
            } />
        </Flex>
        {image && (
          <Button as="a" href={image} target="_blank" rel="noreferrer" position="absolute" top="14px" right="14px"
            size="sm" h="32px" borderRadius="full" bg="rgba(15,23,42,0.6)" color="white" backdropFilter="blur(8px)"
            _hover={{ bg: "rgba(15,23,42,0.8)" }} rightIcon={<Icon as={MdOpenInNew} />}>Mở ảnh gốc</Button>
        )}
      </Box>

      {/* Thông tin chính */}
      <Box bg={t.card} border="1px solid" borderColor={t.border} borderRadius="14px" mb="20px" overflow="hidden">
        <Grid templateColumns={{ base: "1fr 1fr", md: "repeat(4, 1fr)" }}>
          <Stat t={t} first icon={MdLayers} label="Thứ tự hiển thị" value={`#${order}`} />
          <Stat t={t} icon={MdPinDrop} label="Vị trí" value={displayPosition} />
          <Stat t={t} icon={MdSchedule} label="Hẹn giờ" value={scheduledOn ? "Đang bật" : "Tắt"} />
          <Stat t={t} icon={MdLink} label="Loại liên kết" value={hasLinkType ? linkType : "Không có"} />
        </Grid>
      </Box>

      <Grid templateColumns={{ base: "1fr", xl: "1fr 380px" }} gap="20px" alignItems="start">
        {/* ── Cột trái ── */}
        <Flex direction="column" gap="20px">
          <Card t={t} title="Lịch hiển thị"
            action={validSched && (
              <Flex align="center" gap="7px">
                <Box w="7px" h="7px" borderRadius="full" bg={phaseColor} />
                <Text fontSize="13px" fontWeight="700" color={phaseColor}>{phase}</Text>
              </Flex>
            )}>
            {validSched ? (
              <>
                {/* Trục thời gian */}
                <Box position="relative" mt="26px" mb="8px">
                  <Box h="8px" borderRadius="full" bg={t.track} overflow="hidden">
                    <Box h="100%" w={`${pct}%`} bg={ORANGE} borderRadius="full" />
                  </Box>
                  <Box position="absolute" left="0" top="50%" transform="translate(-50%,-50%)" w="16px" h="16px" borderRadius="full"
                    bg={t.card} border="3px solid" borderColor={now >= start ? ORANGE : t.track} />
                  <Box position="absolute" right="0" top="50%" transform="translate(50%,-50%)" w="16px" h="16px" borderRadius="full"
                    bg={t.card} border="3px solid" borderColor={now > end ? ORANGE : t.track} />
                  {nowPct !== null && (
                    <Flex position="absolute" left={`${nowPct}%`} top="-26px" transform="translateX(-50%)" direction="column" align="center">
                      <Text fontSize="11.5px" fontWeight="700" color={ORANGE} whiteSpace="nowrap">Hiện tại</Text>
                      <Box w="2px" h="10px" bg={ORANGE} />
                    </Flex>
                  )}
                </Box>
                <Flex justify="space-between" mt="16px" gap="16px">
                  <Box>
                    <Text fontSize="12px" color={t.sub}>Bắt đầu</Text>
                    <Text fontSize="15px" fontWeight="700" color={t.text} sx={NUM}>{formatShort(start)}</Text>
                    <Text fontSize="13px" color={t.sub} sx={NUM}>{formatHM(start)}</Text>
                  </Box>
                  <Box textAlign="right">
                    <Text fontSize="12px" color={t.sub}>Kết thúc</Text>
                    <Text fontSize="15px" fontWeight="700" color={t.text} sx={NUM}>{formatShort(end)}</Text>
                    <Text fontSize="13px" color={t.sub} sx={NUM}>{formatHM(end)}</Text>
                  </Box>
                </Flex>
              </>
            ) : (
              <Text fontSize="14px" color={t.sub} lineHeight="1.6">
                Banner không đặt hẹn giờ nên hiển thị liên tục khi đang ở trạng thái hoạt động.
              </Text>
            )}
          </Card>

          <Card t={t} title="Liên kết khi bấm vào banner">
            {linkTarget ? (
              <Flex align="center" gap="12px" p="12px 14px" borderRadius="10px" bg={t.faint} border="1px solid" borderColor={t.border}>
                <Flex w="36px" h="36px" borderRadius="9px" bg="#f9731618" align="center" justify="center" flexShrink="0">
                  <Icon as={MdLink} color={ORANGE} boxSize="18px" />
                </Flex>
                <Box flex="1" minW="0">
                  <Text fontSize="12px" color={t.sub}>{hasLinkType ? linkType : "Liên kết"}</Text>
                  <Text fontSize="14px" fontWeight="600" color={t.text} fontFamily="mono" noOfLines={1}>{linkTarget}</Text>
                </Box>
                <CopyBtn value={linkTarget} label="liên kết" />
                {isUrl && (
                  <Tooltip label="Mở liên kết" hasArrow>
                    <IconButton as="a" href={linkTarget} target="_blank" rel="noreferrer" aria-label="Mở liên kết" size="xs" variant="ghost"
                      color={t.sub} _hover={{ bg: t.hover, color: t.text }} icon={<Icon as={MdOpenInNew} boxSize="14px" />} />
                  </Tooltip>
                )}
              </Flex>
            ) : (
              <Text fontSize="14px" color={t.sub}>Banner này không gắn liên kết nào.</Text>
            )}
          </Card>

          {note && (
            <Card t={t} title="Ghi chú nội bộ">
              <Box pl="16px" borderLeft="3px solid" borderColor={ORANGE}>
                <Text fontSize="14.5px" color={t.text} lineHeight="1.75" whiteSpace="pre-wrap">{note}</Text>
              </Box>
            </Card>
          )}
        </Flex>

        {/* ── Cột phải ── */}
        <Flex direction="column" gap="20px">
          <Card t={t} title="Thuộc tính">
            <Prop t={t} label="Mã banner">
              <Text fontSize="13.5px" fontWeight="600" color={t.text} fontFamily="mono">#{id}</Text>
              <CopyBtn value={id} label="mã banner" />
            </Prop>
            <Prop t={t} label="Trạng thái"><Text fontSize="13.5px" fontWeight="700" color={sColor}>{displayStatus}</Text></Prop>
            <Prop t={t} label="Vị trí"><Text fontSize="13.5px" fontWeight="600" color={t.text}>{displayPosition}</Text></Prop>
            <Prop t={t} label="Thứ tự"><Text fontSize="13.5px" fontWeight="600" color={t.text} sx={NUM}>#{order}</Text></Prop>
            <Prop t={t} label="Hẹn giờ" last><Text fontSize="13.5px" fontWeight="600" color={t.text}>{scheduledOn ? "Đang bật" : "Tắt"}</Text></Prop>
          </Card>

          <Card t={t} title="Nhật ký hoạt động">
            {activity.map((a, i) => (
              <Flex key={a.title} gap="14px">
                <Flex direction="column" align="center">
                  <Flex w="32px" h="32px" borderRadius="full" bg="#f9731618" align="center" justify="center" flexShrink="0">
                    <Icon as={a.icon} boxSize="16px" color={ORANGE} />
                  </Flex>
                  {i < activity.length - 1 && <Box w="1px" flex="1" bg={t.border} my="4px" />}
                </Flex>
                <Box pb={i < activity.length - 1 ? "18px" : "0"} minW="0">
                  <Text fontSize="14px" fontWeight="600" color={t.text}>{a.title}</Text>
                  <Text fontSize="12.5px" color={t.sub}>
                    Bởi người dùng <Text as="span" fontFamily="mono" color={t.text}>#{a.who}</Text>
                  </Text>
                  <Text fontSize="12.5px" color={t.sub} sx={NUM}>{formatDate(a.time)}</Text>
                </Box>
              </Flex>
            ))}
          </Card>
        </Flex>
      </Grid>
    </Box>
  );
}