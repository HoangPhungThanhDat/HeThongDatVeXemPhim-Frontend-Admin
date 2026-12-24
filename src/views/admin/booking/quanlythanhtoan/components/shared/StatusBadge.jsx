// src/views/admin/booking/quanlythanhtoan/components/shared/StatusBadge.jsx
import React from "react";
import { Flex, Box, Text } from "@chakra-ui/react";
import { STATUS_CONFIG } from "../../constants";
import { pulse } from "./animations";

export default function StatusBadge({ status, large }) {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG["Success"];
  return (
    <Flex align="center" gap="6px" px={large ? "13px" : "9px"} py={large ? "6px" : "4px"}
      borderRadius={large ? "full" : "8px"}
      bg={cfg.bg} border={`1px solid ${cfg.border}`} display="inline-flex">
      <Box w={large ? "7px" : "6px"} h={large ? "7px" : "6px"} borderRadius="full" bg={cfg.dot}
        sx={status === "Pending" ? { animation: `${pulse} 1.8s ease infinite` } : {}} />
      <Text fontSize={large ? "13px" : "11.5px"} fontWeight="700" color={cfg.color}>{cfg.label}</Text>
    </Flex>
  );
}