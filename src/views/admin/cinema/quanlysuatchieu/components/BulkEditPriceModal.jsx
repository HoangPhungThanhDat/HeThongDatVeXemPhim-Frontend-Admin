import React, { useState } from "react";
import {
  Modal, ModalOverlay, ModalContent, ModalHeader, ModalBody, ModalFooter, ModalCloseButton,
  Box, Input, Button, FormLabel, Text, Icon, Flex, Grid, Select,
} from "@chakra-ui/react";
import { MdAttachMoney, MdClose, MdAdd, MdRemove } from "react-icons/md";
import { useT, ACCENT } from "./theme";

const DEFAULT_SLOTS = [
  { id: 1, from: "08:00", to: "12:00", price: "" },
  { id: 2, from: "12:00", to: "18:00", price: "" },
  { id: 3, from: "18:00", to: "23:00", price: "" },
];

export const BulkEditPriceModal = ({ isOpen, onClose, onApply, movies = [], rooms = [] }) => {
  const t = useT();
  const [movieFilter, setMovieFilter] = useState("");
  const [roomFilter, setRoomFilter] = useState("");
  const [slots, setSlots] = useState(DEFAULT_SLOTS);

  const field = {
    h: "40px", fontSize: "14px", borderRadius: "10px", bg: t.input, color: t.text,
    borderColor: t.border, _focus: { borderColor: ACCENT, boxShadow: `0 0 0 3px ${ACCENT}22` },
  };

  const addSlot = () => setSlots([...slots, { id: Date.now(), from: "", to: "", price: "" }]);
  const removeSlot = (id) => slots.length > 1 && setSlots(slots.filter((s) => s.id !== id));
  const updateSlot = (id, k, v) => setSlots(slots.map((s) => (s.id === id ? { ...s, [k]: v } : s)));

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="xl" isCentered>
      <ModalOverlay bg="rgba(15,23,42,0.55)" backdropFilter="blur(4px)" />
      <ModalContent bg={t.card} borderRadius="16px" border="1px solid" borderColor={t.border}>
        <ModalHeader color={t.text} fontSize="17px" fontWeight="800" borderBottom="1px solid" borderColor={t.border}>
          Chỉnh sửa giá vé hàng loạt
        </ModalHeader>
        <ModalCloseButton color={t.sub} />
        <ModalBody py="20px">
          <Grid templateColumns={{ base: "1fr", md: "1fr 1fr" }} gap="12px" mb="16px">
            <Box>
              <FormLabel fontSize="12px" fontWeight="700" color={t.sub} mb="6px">Phim</FormLabel>
              <Select {...field} value={movieFilter} onChange={(e) => setMovieFilter(e.target.value)}>
                <option value="">Tất cả phim</option>
                {movies.map((m) => <option key={m.MovieId} value={m.MovieId}>{m.Title}</option>)}
              </Select>
            </Box>
            <Box>
              <FormLabel fontSize="12px" fontWeight="700" color={t.sub} mb="6px">Phòng chiếu</FormLabel>
              <Select {...field} value={roomFilter} onChange={(e) => setRoomFilter(e.target.value)}>
                <option value="">Tất cả phòng</option>
                {rooms.map((r) => <option key={r.RoomId} value={r.RoomId}>{r.Name}</option>)}
              </Select>
            </Box>
          </Grid>

          <Text fontSize="12px" fontWeight="700" color={t.sub} mb="8px">Khung giờ & giá vé</Text>
          {slots.map((slot) => (
            <Flex key={slot.id} gap="8px" mb="8px" align="center">
              <Input {...field} type="time" w="110px" value={slot.from} onChange={(e) => updateSlot(slot.id, "from", e.target.value)} />
              <Text fontSize="14px" color={t.sub}>→</Text>
              <Input {...field} type="time" w="110px" value={slot.to} onChange={(e) => updateSlot(slot.id, "to", e.target.value)} />
              <Input {...field} type="number" flex="1" placeholder="Giá vé (VNĐ)" value={slot.price}
                onChange={(e) => updateSlot(slot.id, "price", e.target.value)} />
              {slots.length > 1 && (
                <Icon as={MdRemove} boxSize="18px" color="#ef4444" cursor="pointer" onClick={() => removeSlot(slot.id)} />
              )}
            </Flex>
          ))}
          <Button size="sm" variant="ghost" color={ACCENT} leftIcon={<Icon as={MdAdd} />} onClick={addSlot} fontWeight="600">
            Thêm khung giờ
          </Button>

          <Box mt="16px" p="12px 14px" borderRadius="10px" bg={t.faint} border="1px solid" borderColor={t.border}>
            <Text fontSize="12px" color={t.sub}>
              Áp dụng giá vé mới cho tất cả suất chiếu trong khung giờ đã chọn. Suất đã có vé sẽ được cảnh báo trước khi áp dụng.
            </Text>
          </Box>
        </ModalBody>
        <ModalFooter borderTop="1px solid" borderColor={t.border} gap="8px">
          <Button variant="ghost" color={t.sub} leftIcon={<Icon as={MdClose} />} onClick={onClose}>Hủy</Button>
          <Button bg={ACCENT} color="white" _hover={{ bg: "#ea580c" }} leftIcon={<Icon as={MdAttachMoney} />}
            onClick={() => { onApply?.({ slots, movieFilter, roomFilter }); onClose(); }}>
            Áp dụng thay đổi
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
};