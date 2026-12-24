import React, { useState } from "react";
import {
  Modal, ModalOverlay, ModalContent, ModalHeader, ModalBody, ModalFooter, ModalCloseButton,
  Box, Input, Button, FormLabel, Text, Icon, Flex,
} from "@chakra-ui/react";
import { MdContentCopy, MdClose } from "react-icons/md";
import { useT, ACCENT } from "./theme";

export const CloneWeekModal = ({ isOpen, onClose, onClone }) => {
  const t = useT();
  const [sourceDate, setSourceDate] = useState("");
  const [targetDate, setTargetDate] = useState("");

  const field = {
    h: "42px", fontSize: "14px", borderRadius: "10px", bg: t.input, color: t.text,
    borderColor: t.border, _focus: { borderColor: ACCENT, boxShadow: `0 0 0 3px ${ACCENT}22` },
  };
  const canClone = sourceDate && targetDate;

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="lg" isCentered>
      <ModalOverlay bg="rgba(15,23,42,0.55)" backdropFilter="blur(4px)" />
      <ModalContent bg={t.card} borderRadius="16px" border="1px solid" borderColor={t.border}>
        <ModalHeader color={t.text} fontSize="17px" fontWeight="800" borderBottom="1px solid" borderColor={t.border}>
          Nhân bản lịch tuần
        </ModalHeader>
        <ModalCloseButton color={t.sub} />
        <ModalBody py="20px">
          <Text fontSize="13px" color={t.sub} mb="16px">
            Sao chép toàn bộ suất chiếu từ tuần nguồn sang tuần đích. Suất trùng giờ sẽ được cảnh báo.
          </Text>
          <Flex direction={{ base: "column", md: "row" }} gap="12px" align="flex-end">
            <Box flex="1" w="100%">
              <FormLabel fontSize="12px" fontWeight="700" color={t.sub} mb="6px">Tuần nguồn (chọn 1 ngày)</FormLabel>
              <Input {...field} type="date" value={sourceDate} onChange={(e) => setSourceDate(e.target.value)} />
            </Box>
            <Text fontSize="20px" color={t.sub} pb="10px" display={{ base: "none", md: "block" }}>→</Text>
            <Box flex="1" w="100%">
              <FormLabel fontSize="12px" fontWeight="700" color={t.sub} mb="6px">Tuần đích (chọn 1 ngày)</FormLabel>
              <Input {...field} type="date" value={targetDate} onChange={(e) => setTargetDate(e.target.value)} />
            </Box>
          </Flex>
        </ModalBody>
        <ModalFooter borderTop="1px solid" borderColor={t.border} gap="8px">
          <Button variant="ghost" color={t.sub} leftIcon={<Icon as={MdClose} />} onClick={onClose}>Hủy</Button>
          <Button bg={ACCENT} color="white" _hover={{ bg: "#ea580c" }} leftIcon={<Icon as={MdContentCopy} />}
            isDisabled={!canClone}
            onClick={() => { onClone?.({ sourceDate, targetDate }); onClose(); }}>
            Nhân bản
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
};