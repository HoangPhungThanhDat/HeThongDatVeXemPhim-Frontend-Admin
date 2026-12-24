// src/views/admin/booking/quanlythanhtoan/components/detail/Fact.jsx
import React from "react";
import { Box, Text } from "@chakra-ui/react";

export default function Fact({ label, children, t, first }) {
  return (
    <Box px={{ base: "16px", md: "22px" }} py="16px" minW="0"
      borderLeft={{ base: "none", md: first ? "none" : "1px solid" }} borderColor={t.border}>
      <Text fontSize="12px" color={t.sub} mb="6px">{label}</Text>
      {typeof children === "string"
        ? <Text fontSize="14px" fontWeight="600" color={t.text} noOfLines={1}>{children}</Text>
        : children}
    </Box>
  );
}