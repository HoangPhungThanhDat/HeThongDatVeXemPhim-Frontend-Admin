// src/views/admin/booking/quanlythanhtoan/components/detail/DCard.jsx
import React from "react";
import { Box, Flex, Text } from "@chakra-ui/react";

export default function DCard({ t, title, action, children, flush }) {
  return (
    <Box bg={t.card} border="1px solid" borderColor={t.border} borderRadius="12px" overflow="hidden">
      {title && (
        <Flex align="center" justify="space-between" px="20px" py="14px" borderBottom="1px solid" borderColor={t.border}>
          <Text fontSize="14px" fontWeight="700" color={t.text}>{title}</Text>
          {action}
        </Flex>
      )}
      <Box p={flush ? "0" : "20px"}>{children}</Box>
    </Box>
  );
}