// src/views/admin/quanlysuatchieu/components/TimelineView.jsx
import React, { useMemo, useRef } from "react";
import { Box, Flex, Text, Icon, Tooltip } from "@chakra-ui/react";
import { MdWarningAmber } from "react-icons/md";
import { parseDT, fmtTime, fmtMoney, toDateKey, durationMin, fmtDuration } from "../utils/time";
import { getStatusKey, STATUS_META } from "./status";
import { useT, ACCENT } from "./theme";

const HOUR_W = 96;
const LABEL_W = 172;
const ROW_H = 78;

export const TimelineView = ({
  rooms, showtimes, dateKey, conflicts, getMovieTitle, selectedId, onSelect, onCreateAt,
}) => {
  const t = useT();
  const scrollRef = useRef(null);
  const dayStart = useMemo(() => new Date(`${dateKey}T00:00:00`), [dateKey]);

  const parsed = useMemo(
    () => showtimes
      .map((s) => ({ s, a: parseDT(s.StartTime), b: parseDT(s.EndTime) }))
      .filter((x) => x.a && x.b),
    [showtimes]
  );

  const [startH, endH] = useMemo(() => {
    let lo = 8, hi = 24;
    parsed.forEach(({ a, b }) => {
      lo = Math.min(lo, a.getHours());
      hi = Math.max(hi, Math.ceil((b - dayStart) / 3600000));
    });
    return [lo, Math.min(hi, 30)];
  }, [parsed, dayStart]);

  const hours = endH - startH;
  const trackW = hours * HOUR_W;
  const pct = (d) => (((d - dayStart) / 3600000 - startH) / hours) * 100;
  const isToday = dateKey === toDateKey(new Date());

  const byRoom = useMemo(() => {
    const m = {};
    parsed.forEach((x) => { (m[x.s.RoomId] = m[x.s.RoomId] || []).push(x); });
    return m;
  }, [parsed]);

  const handleTrackClick = (e, room) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = (e.clientX - rect.left) / rect.width;
    const mins = Math.round((startH * 60 + ratio * hours * 60) / 15) * 15;
    onCreateAt(room.RoomId, new Date(dayStart.getTime() + mins * 60000));
  };

  // Đồng bộ cuộn giữa thanh sticky và vùng nội dung
  const handleScroll = (e) => {
    if (scrollRef.current && e.target.scrollLeft !== scrollRef.current.scrollLeft) {
      scrollRef.current.scrollLeft = e.target.scrollLeft;
    }
  };

  return (
    <Box position="relative">
      {/* 🌟 THANH CUỘN STICKY TRÊN CÙNG (Giúp kéo sang phải xem 20h-22h dễ dàng) */}
      <Box
        position="sticky" top="0" zIndex="10"
        bg={t.card} borderBottom="1px solid" borderColor={t.border}
        overflowX="auto" overflowY="hidden"
        ref={scrollRef}
        onScroll={(e) => {
          // Khi kéo thanh cuộn này -> đồng bộ thanh cuộn của nội dung bên dưới
          const content = document.getElementById("timeline-content");
          if (content && content.scrollLeft !== e.target.scrollLeft) {
            content.scrollLeft = e.target.scrollLeft;
          }
        }}
        sx={{
          "&::-webkit-scrollbar": { height: "8px" },
          "&::-webkit-scrollbar-thumb": { bg: t.border, borderRadius: "4px" },
        }}
      >
        <Box w={`${LABEL_W + trackW}px`} h="1px" /> {/* Dummy box để tạo chiều rộng cho thanh cuộn */}
      </Box>

      {/* VÙNG NỘI DUNG CHÍNH (Bị giới hạn chiều cao để cuộn dọc) */}
      <Box 
        id="timeline-content"
        overflow="auto" 
        maxH="calc(100vh - 250px)" // Giới hạn chiều cao để thanh sticky hoạt động
        onScroll={handleScroll}
      >
        <Box minW={`${LABEL_W + trackW}px`} position="relative">
          {/* Hàng giờ */}
          <Flex borderBottom="1px solid" borderColor={t.border} bg={t.faint}>
            <Box w={`${LABEL_W}px`} flexShrink="0" position="sticky" left="0" zIndex="3" bg={t.faint}
              px="16px" py="10px" borderRight="1px solid" borderColor={t.border}>
              <Text fontSize="12px" fontWeight="600" color={t.sub}>Phòng chiếu</Text>
            </Box>
            <Flex w={`${trackW}px`}>
              {[...Array(hours)].map((_, i) => (
                <Box key={i} w={`${HOUR_W}px`} flexShrink="0" py="10px" pl="6px"
                  borderLeft={i ? "1px solid" : "none"} borderColor={t.grid}>
                  <Text fontSize="12px" fontWeight="600" color={t.sub}>
                    {String((startH + i) % 24).padStart(2, "0")}:00
                  </Text>
                </Box>
              ))}
            </Flex>
          </Flex>

          {/* Các hàng phòng */}
          {rooms.map((room) => {
            const items = byRoom[room.RoomId] || [];
            return (
              <Flex key={room.RoomId} borderBottom="1px solid" borderColor={t.border} h={`${ROW_H}px`}>
                <Box w={`${LABEL_W}px`} flexShrink="0" position="sticky" left="0" zIndex="2" bg={t.card}
                  px="16px" display="flex" flexDirection="column" justifyContent="center"
                  borderRight="1px solid" borderColor={t.border}>
                  <Text fontSize="14px" fontWeight="700" color={t.text} noOfLines={1}>{room.Name}</Text>
                  <Text fontSize="12px" color={t.sub}>{items.length} suất</Text>
                </Box>

                <Box
                  w={`${trackW}px`} position="relative" flexShrink="0" cursor="cell"
                  title="Bấm vào chỗ trống để thêm suất chiếu"
                  onClick={(e) => handleTrackClick(e, room)}
                  _hover={{ bg: t.faint }}>
                  {[...Array(hours)].map((_, i) => i > 0 && (
                    <Box key={i} position="absolute" top="0" bottom="0" w="1px" bg={t.grid}
                      left={`${(i / hours) * 100}%`} pointerEvents="none" />
                  ))}

                  {items.map(({ s, a, b }) => {
                    const key = getStatusKey(s);
                    const color = STATUS_META[key].color;
                    const clash = conflicts.has(s.ShowtimeId);
                    const selected = selectedId === s.ShowtimeId;
                    return (
                      <Tooltip key={s.ShowtimeId} hasArrow placement="top" label={
                        <Box>
                          <Text fontWeight="700">{getMovieTitle(s.MovieId)}</Text>
                          <Text>{fmtTime(a)} – {fmtTime(b)} · {fmtDuration(durationMin(a, b))}</Text>
                          <Text>{fmtMoney(s.Price)} · {STATUS_META[key].label}</Text>
                          {clash && <Text color="#fca5a5">Trùng giờ với suất khác trong phòng</Text>}
                        </Box>
                      }>
                        <Box
                          position="absolute" top="9px" bottom="9px"
                          left={`${pct(a)}%`} width={`${((b - a) / 3600000 / hours) * 100}%`} minW="8px"
                          px="9px" py="5px" overflow="hidden" borderRadius="8px"
                          bg={`${color}26`} borderLeft="4px solid" borderLeftColor={color}
                          outline={clash ? "2px solid #ef4444" : selected ? `2px solid ${ACCENT}` : "none"}
                          outlineOffset="1px" cursor="pointer" opacity={key === "cancelled" ? 0.55 : 1}
                          onClick={(e) => { e.stopPropagation(); onSelect(s); }}
                          _hover={{ bg: `${color}3d` }}>
                          <Flex align="center" gap="4px">
                            {clash && <Icon as={MdWarningAmber} color="#ef4444" boxSize="14px" flexShrink="0" />}
                            <Text fontSize="13px" fontWeight="700" color={t.text} noOfLines={1}
                              textDecoration={key === "cancelled" ? "line-through" : "none"}>
                              {getMovieTitle(s.MovieId)}
                            </Text>
                          </Flex>
                          <Text fontSize="12px" color={t.sub} noOfLines={1}>
                            {fmtTime(a)} – {fmtTime(b)}
                          </Text>
                        </Box>
                      </Tooltip>
                    );
                  })}
                </Box>
              </Flex>
            );
          })}

          {/* Đường "bây giờ" */}
          {isToday && pct(new Date()) >= 0 && pct(new Date()) <= 100 && (
            <Box position="absolute" top="0" bottom="0" left={`${LABEL_W}px`} w={`${trackW}px`} pointerEvents="none" zIndex="1">
              <Box position="absolute" top="0" bottom="0" w="2px" bg="#ef4444" left={`${pct(new Date())}%`} />
            </Box>
          )}
        </Box>
      </Box>

      {rooms.length === 0 && (
        <Text p="40px" textAlign="center" color={t.sub}>Chưa có phòng chiếu nào để hiển thị.</Text>
      )}
    </Box>
  );
};