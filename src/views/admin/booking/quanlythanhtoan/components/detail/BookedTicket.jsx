// src/views/admin/booking/quanlythanhtoan/components/detail/BookedTicket.jsx
import React from "react";
import { Box, Flex, Grid, Text, Icon } from "@chakra-ui/react";
import { MdQrCode } from "react-icons/md";
import { NUM } from "../../hooks/useDetailTheme";

// Vé đã đặt – điểm nhấn riêng của hệ thống rạp phim
export default function BookedTicket({ tx, t }) {
  const notch = (side) => (
    <Box position="absolute" top="-10px" {...{ [side]: "-10px" }} w="20px" h="20px" borderRadius="full"
      bg={t.page} border="1px solid" borderColor={t.border} zIndex="1"
      clipPath={side === "left" ? "inset(0 0 0 50%)" : "inset(0 50% 0 0)"} />
  );
  return (
    <Box bg={t.card} border="1px solid" borderColor={t.border} borderRadius="12px" position="relative">
      <Box h="4px" bg="#f97316" borderTopRadius="12px" />
      <Box p="20px">
        <Text fontSize="12px" color={t.sub}>{tx.cinema}</Text>
        <Text fontSize="18px" fontWeight="800" color={t.text} lineHeight="1.3" mt="2px">{tx.movie}</Text>
        <Grid templateColumns="1fr 1fr" gap="14px" mt="16px">
          <Box><Text fontSize="12px" color={t.sub}>Phòng</Text><Text fontSize="14px" fontWeight="700" color={t.text}>{tx.room}</Text></Box>
          <Box><Text fontSize="12px" color={t.sub}>Suất chiếu</Text><Text fontSize="14px" fontWeight="700" color={t.text} sx={NUM}>{tx.showTime} · {tx.showDate}</Text></Box>
        </Grid>
        <Text fontSize="12px" color={t.sub} mt="16px" mb="6px">Ghế ({tx.seatList.length})</Text>
        <Flex gap="6px" wrap="wrap">
          {tx.seatList.length ? tx.seatList.map((s) => (
            <Box key={s} px="10px" py="3px" borderRadius="6px" bg="#f9731620" color="#f97316" fontWeight="800" fontSize="13px">{s}</Box>
          )) : <Text fontSize="13px" color={t.sub}>—</Text>}
        </Flex>
      </Box>
      <Box position="relative" h="0" borderTop="2px dashed" borderColor={t.border}>{notch("left")}{notch("right")}</Box>
      <Flex align="center" gap="14px" p="16px 20px">
        <Flex w="64px" h="64px" borderRadius="10px" bg={t.faint} border="1px solid" borderColor={t.border} align="center" justify="center" flexShrink="0">
          <Icon as={MdQrCode} boxSize="46px" color={t.sub} />
        </Flex>
        <Box minW="0">
          <Text fontSize="12px" color={t.sub}>Mã vé</Text>
          <Text fontSize="13px" fontFamily="mono" fontWeight="600" color={t.text} noOfLines={1}>{tx.orderId}</Text>
        </Box>
      </Flex>
    </Box>
  );
}