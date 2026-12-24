// src/views/admin/booking/quanlythanhtoan/components/shared/MethodBadge.jsx
import React from "react";
import { Flex, Text, Icon } from "@chakra-ui/react";
import { METHOD_CONFIG } from "../../constants";

export default function MethodBadge({ method }) {
  const cfg = METHOD_CONFIG[method] || METHOD_CONFIG["VNPAY"];
  return (
    <Flex align="center" gap="5px" px="9px" py="4px" borderRadius="8px"
      bg={cfg.bg} border={`1px solid ${cfg.border}`} display="inline-flex" w="fit-content">
      <Icon as={cfg.icon} boxSize="11px" color={cfg.color} />
      <Text fontSize="11.5px" fontWeight="700" color={cfg.color}>{cfg.label}</Text>
    </Flex>
  );
}