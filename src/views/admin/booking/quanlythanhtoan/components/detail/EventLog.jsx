// src/views/admin/booking/quanlythanhtoan/components/detail/EventLog.jsx
import React from "react";
import { Box, Flex, Text } from "@chakra-ui/react";
import { METHOD_CONFIG } from "../../constants";
import { NUM } from "../../hooks/useDetailTheme";

// Diễn biến giao dịch (mới nhất ở trên)
export default function EventLog({ tx, t }) {
  const methodLabel = METHOD_CONFIG[tx.method]?.label || tx.method;
  const when = `${tx.time} · ${tx.date}`;
  const map = {
    Success: { color: "#10b981", title: `Thanh toán thành công qua ${methodLabel}`, note: when },
    Pending: { color: "#f59e0b", title: "Đang chờ cổng thanh toán xác nhận", note: when },
    Failed:  { color: "#ef4444", title: `Thanh toán qua ${methodLabel} thất bại`, note: when },
  };
  const last = map[tx.status] || map.Success;
  const events = [last, { color: t.sub, title: "Giao dịch được tạo", note: `Đơn hàng ${tx.orderId}` }];
  return (
    <Box>
      {events.map((e, i) => (
        <Flex key={e.title} gap="14px">
          <Flex direction="column" align="center" pt="5px">
            <Box w="10px" h="10px" borderRadius="full" bg={e.color} flexShrink="0" />
            {i < events.length - 1 && <Box w="1px" flex="1" bg={t.border} my="4px" />}
          </Flex>
          <Box pb={i < events.length - 1 ? "18px" : "0"}>
            <Text fontSize="14px" fontWeight="600" color={t.text}>{e.title}</Text>
            <Text fontSize="12.5px" color={t.sub} sx={NUM}>{e.note}</Text>
          </Box>
        </Flex>
      ))}
    </Box>
  );
}