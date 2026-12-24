import React from "react";
import { Flex, Box, Text } from "@chakra-ui/react";
import { parseDT } from "../utils/time";

export const STATUS_META = {
  live: { label: "Đang chiếu", color: "#f97316" },
  upcoming: { label: "Sắp chiếu", color: "#3b82f6" },
  done: { label: "Đã chiếu xong", color: "#94a3b8" },
  cancelled: { label: "Đã hủy", color: "#ef4444" },
};

// Trạng thái hiển thị = trạng thái lưu trong DB + thời gian thực
export function getStatusKey(s, now = new Date()) {
  if (s.Status === "Cancelled") return "cancelled";
  if (s.Status === "Finished") return "done";
  const a = parseDT(s.StartTime), b = parseDT(s.EndTime);
  if (a && b) {
    if (now >= a && now <= b) return "live";
    if (now > b) return "done";
  }
  return "upcoming";
}

export const StatusTag = ({ s }) => {
  const meta = STATUS_META[getStatusKey(s)];
  return (
    <Flex display="inline-flex" align="center" gap="6px" px="9px" py="3px"
      borderRadius="full" bg={`${meta.color}1f`}>
      <Box w="6px" h="6px" borderRadius="full" bg={meta.color} />
      <Text fontSize="12px" fontWeight="600" color={meta.color} whiteSpace="nowrap">
        {meta.label}
      </Text>
    </Flex>
  );
};