import React from "react";
import {
  Drawer, DrawerOverlay, DrawerContent, DrawerHeader, DrawerBody, DrawerFooter,
  DrawerCloseButton, Box, Flex, Text, Button, Icon,
} from "@chakra-ui/react";
import { MdEdit, MdDelete, MdContentCopy, MdWarningAmber } from "react-icons/md";
import { parseDT, fmtTime, fmtDate, fmtMoney, durationMin, fmtDuration } from "../utils/time";
import { StatusTag } from "./status";
import { useT, ACCENT } from "./theme";

const Row = ({ label, value, t }) => (
  <Flex justify="space-between" gap="16px" py="10px" borderBottom="1px solid" borderColor={t.border}>
    <Text fontSize="13px" color={t.sub}>{label}</Text>
    <Text fontSize="13px" fontWeight="600" color={t.text} textAlign="right">{value || "—"}</Text>
  </Flex>
);

export const DetailDrawer = ({
  isOpen, onClose, s, conflict, getMovieTitle, getRoomName, onEdit, onDuplicate, onDelete,
}) => {
  const t = useT();
  if (!s) return null;
  const a = parseDT(s.StartTime), b = parseDT(s.EndTime);

  return (
    <Drawer isOpen={isOpen} onClose={onClose} placement="right" size="sm">
      <DrawerOverlay />
      <DrawerContent bg={t.card}>
        <DrawerCloseButton color={t.sub} />
        <DrawerHeader borderBottom="1px solid" borderColor={t.border} pr="48px">
          <Text fontSize="18px" fontWeight="800" color={t.text} noOfLines={2}>{getMovieTitle(s.MovieId)}</Text>
          <Flex align="center" gap="10px" mt="6px">
            <StatusTag s={s} />
            <Text fontSize="13px" fontWeight="500" color={t.sub}>{getRoomName(s.RoomId)}</Text>
          </Flex>
        </DrawerHeader>

        <DrawerBody>
          {conflict && (
            <Flex gap="8px" p="12px" mt="4px" mb="6px" borderRadius="10px" bg="#ef44441a" align="flex-start">
              <Icon as={MdWarningAmber} color="#ef4444" boxSize="18px" mt="1px" />
              <Text fontSize="13px" color="#ef4444" fontWeight="600">
                Suất này trùng giờ với một suất khác trong cùng phòng. Hãy đổi giờ hoặc đổi phòng.
              </Text>
            </Flex>
          )}
          <Row t={t} label="Ngày chiếu" value={fmtDate(a)} />
          <Row t={t} label="Giờ chiếu" value={`${fmtTime(a)} – ${fmtTime(b)}`} />
          <Row t={t} label="Thời lượng" value={fmtDuration(durationMin(a, b))} />
          <Row t={t} label="Giá vé cơ bản" value={fmtMoney(s.Price)} />
          <Row t={t} label="Mã suất" value={`#${s.ShowtimeId}`} />
          <Row t={t} label="Người tạo" value={s.CreatedBy} />
          <Row t={t} label="Ngày tạo" value={s.CreatedAt} />
          <Row t={t} label="Người cập nhật" value={s.UpdatedBy} />
          <Row t={t} label="Cập nhật lúc" value={s.UpdatedAt} />
        </DrawerBody>

        <DrawerFooter borderTop="1px solid" borderColor={t.border} gap="8px">
          <Button flex="1" bg={ACCENT} color="white" _hover={{ bg: "#ea580c" }}
            leftIcon={<Icon as={MdEdit} />} onClick={() => onEdit(s)}>Chỉnh sửa</Button>
          <Button variant="outline" borderColor={t.border} color={t.text}
            leftIcon={<Icon as={MdContentCopy} />} onClick={() => onDuplicate(s)}>Nhân đôi</Button>
          <Button variant="outline" borderColor="#ef444466" color="#ef4444"
            leftIcon={<Icon as={MdDelete} />} onClick={() => onDelete(s.ShowtimeId)}>Xóa</Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
};