import React from "react";
import {
  Modal, ModalOverlay, ModalContent, ModalHeader, ModalBody, ModalFooter, ModalCloseButton,
  Box, Grid, Input, Select, Button, FormLabel, Text, Icon,
} from "@chakra-ui/react";
import { MdSave, MdClose } from "react-icons/md";
import { useT, ACCENT } from "./theme";

const Field = ({ label, required, children, t }) => (
  <Box>
    <FormLabel fontSize="12px" fontWeight="700" color={t.sub} mb="6px">
      {label}{required && <Text as="span" color={ACCENT}> *</Text>}
    </FormLabel>
    {children}
  </Box>
);

export const EditModal = ({ isOpen, onClose, value, onChange, onSave, movies = [], rooms = [], isSubmitting = false }) => {
  const t = useT();
  if (!value) return null;
  const canSave = value.movieId && value.roomId && value.startTime && value.endTime && value.price;

  const field = {
    h: "42px", fontSize: "14px", borderRadius: "10px", bg: t.input, color: t.text,
    borderColor: t.border, _focus: { borderColor: ACCENT, boxShadow: `0 0 0 3px ${ACCENT}22` },
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="xl" isCentered>
      <ModalOverlay bg="rgba(15,23,42,0.55)" backdropFilter="blur(4px)" />
      <ModalContent bg={t.card} borderRadius="16px" border="1px solid" borderColor={t.border}>
        <ModalHeader color={t.text} fontSize="17px" fontWeight="800" borderBottom="1px solid" borderColor={t.border}>
          Chỉnh sửa suất chiếu <Text as="span" color={t.sub} fontSize="13px">#{value.showtimeId}</Text>
        </ModalHeader>
        <ModalCloseButton color={t.sub} />
        <ModalBody py="20px">
          <Grid templateColumns={{ base: "1fr", md: "1fr 1fr" }} gap="16px">
            <Field label="Phim" required t={t}>
              <Select {...field} placeholder="-- Chọn phim --" value={value.movieId}
                onChange={(e) => onChange({ ...value, movieId: e.target.value })}>
                {movies.map((m) => <option key={m.MovieId} value={m.MovieId}>{m.Title}</option>)}
              </Select>
            </Field>
            <Field label="Phòng chiếu" required t={t}>
              <Select {...field} placeholder="-- Chọn phòng --" value={value.roomId}
                onChange={(e) => onChange({ ...value, roomId: e.target.value })}>
                {rooms.map((r) => <option key={r.RoomId} value={r.RoomId}>{r.Name}</option>)}
              </Select>
            </Field>
            <Field label="Giờ bắt đầu" required t={t}>
              <Input {...field} type="datetime-local" value={value.startTime}
                onChange={(e) => onChange({ ...value, startTime: e.target.value })} />
            </Field>
            <Field label="Giờ kết thúc" required t={t}>
              <Input {...field} type="datetime-local" value={value.endTime}
                onChange={(e) => onChange({ ...value, endTime: e.target.value })} />
            </Field>
            <Field label="Giá vé cơ bản" required t={t}>
              <Input {...field} type="number" value={value.price}
                onChange={(e) => onChange({ ...value, price: e.target.value })} />
              {value.price && (
                <Text fontSize="11px" color={t.sub} mt="1">{Number(value.price).toLocaleString("vi-VN")} VNĐ</Text>
              )}
            </Field>
            <Field label="Trạng thái" t={t}>
              <Select {...field} value={value.status || "Scheduled"}
                onChange={(e) => onChange({ ...value, status: e.target.value })}>
                <option value="Scheduled">Đã lên lịch</option>
                <option value="Cancelled">Đã hủy</option>
                <option value="Finished">Đã kết thúc</option>
              </Select>
            </Field>
          </Grid>
        </ModalBody>
        <ModalFooter borderTop="1px solid" borderColor={t.border} gap="8px">
          <Button variant="ghost" color={t.sub} leftIcon={<Icon as={MdClose} />} onClick={onClose} isDisabled={isSubmitting}>
            Hủy
          </Button>
          <Button bg={ACCENT} color="white" _hover={{ bg: "#ea580c" }} leftIcon={<Icon as={MdSave} />}
            isDisabled={!canSave || isSubmitting} isLoading={isSubmitting} loadingText="Đang lưu..."
            onClick={onSave}>
            Lưu thay đổi
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
};