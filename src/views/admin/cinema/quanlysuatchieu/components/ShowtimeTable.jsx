import React from "react";
import {
  Box, Text, Icon, IconButton, Flex, Tooltip,
  Table, Thead, Tbody, Tr, Th, Td, TableContainer,
} from "@chakra-ui/react";
import { MdEdit, MdDelete, MdWarningAmber } from "react-icons/md";
import { parseDT, fmtTime, fmtDate, fmtMoney, durationMin, fmtDuration } from "../utils/time";
import { StatusTag } from "./status";
import { useT, ACCENT } from "./theme";

export const ShowtimeTable = ({
  rows, conflicts, getMovieTitle, getRoomName, selectedId, onSelect, onEdit, onDelete,
}) => {
  const t = useT();
  const th = { color: t.sub, fontSize: "12px", fontWeight: "600", textTransform: "none", letterSpacing: "0", borderColor: t.border, bg: t.faint };

  return (
    <TableContainer>
      <Table size="md" variant="simple">
        <Thead>
          <Tr>
            <Th {...th}>Phim</Th>
            <Th {...th}>Phòng</Th>
            <Th {...th}>Ngày</Th>
            <Th {...th}>Giờ chiếu</Th>
            <Th {...th} isNumeric>Giá vé</Th>
            <Th {...th}>Trạng thái</Th>
            <Th {...th} textAlign="right">Thao tác</Th>
          </Tr>
        </Thead>
        <Tbody>
          {rows.map((s) => {
            const a = parseDT(s.StartTime), b = parseDT(s.EndTime);
            const clash = conflicts.has(s.ShowtimeId);
            return (
              <Tr key={s.ShowtimeId} cursor="pointer" onClick={() => onSelect(s)}
                bg={selectedId === s.ShowtimeId ? t.hover : "transparent"} _hover={{ bg: t.hover }}>
                <Td borderColor={t.border} maxW="280px">
                  <Flex align="center" gap="6px">
                    {clash && (
                      <Tooltip label="Trùng giờ với suất khác trong phòng" hasArrow>
                        <span><Icon as={MdWarningAmber} color="#ef4444" boxSize="16px" /></span>
                      </Tooltip>
                    )}
                    <Text fontWeight="700" color={t.text} noOfLines={1}>{getMovieTitle(s.MovieId) || "Chưa có phim"}</Text>
                  </Flex>
                </Td>
                <Td borderColor={t.border} color={t.text} whiteSpace="nowrap">{getRoomName(s.RoomId) || "—"}</Td>
                <Td borderColor={t.border} color={t.text} whiteSpace="nowrap">{fmtDate(a)}</Td>
                <Td borderColor={t.border} whiteSpace="nowrap">
                  <Text color={t.text} fontWeight="600">{fmtTime(a)} – {fmtTime(b)}</Text>
                  <Text fontSize="12px" color={t.sub}>{fmtDuration(durationMin(a, b))}</Text>
                </Td>
                <Td borderColor={t.border} isNumeric color={t.text} fontWeight="600">{fmtMoney(s.Price)}</Td>
                <Td borderColor={t.border}><StatusTag s={s} /></Td>
                <Td borderColor={t.border} onClick={(e) => e.stopPropagation()}>
                  <Flex justify="flex-end" gap="4px">
                    <Tooltip label="Chỉnh sửa" hasArrow>
                      <IconButton aria-label="Sửa" size="sm" variant="ghost" color={ACCENT}
                        icon={<Icon as={MdEdit} boxSize="18px" />} onClick={() => onEdit(s)} />
                    </Tooltip>
                    <Tooltip label="Xóa" hasArrow>
                      <IconButton aria-label="Xóa" size="sm" variant="ghost" color="#ef4444"
                        icon={<Icon as={MdDelete} boxSize="18px" />} onClick={() => onDelete(s.ShowtimeId)} />
                    </Tooltip>
                  </Flex>
                </Td>
              </Tr>
            );
          })}
        </Tbody>
      </Table>
      {rows.length === 0 && (
        <Box py="48px" textAlign="center">
          <Text fontWeight="700" color={t.text}>Không có suất chiếu nào khớp bộ lọc</Text>
          <Text fontSize="13px" color={t.sub}>Đổi ngày, phòng hoặc phim; hoặc thêm suất chiếu mới.</Text>
        </Box>
      )}
    </TableContainer>
  );
};