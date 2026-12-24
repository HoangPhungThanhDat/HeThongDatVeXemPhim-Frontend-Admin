// src/views/admin/booking/quanlythanhtoan/components/detail/KV.jsx
import React from "react";
import { Flex, Text } from "@chakra-ui/react";

export default function KV({ label, children, t, last }) {
  return (
    <Flex justify="space-between" align="center" gap="12px" py="10px" borderBottom={last ? "none" : "1px solid"} borderColor={t.border}>
      <Text fontSize="13px" color={t.sub} flexShrink="0">{label}</Text>
      <Flex align="center" gap="2px" minW="0">{children}</Flex>
    </Flex>
  );
}