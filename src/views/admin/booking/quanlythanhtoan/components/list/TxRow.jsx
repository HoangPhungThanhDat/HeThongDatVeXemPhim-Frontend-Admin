// src/views/admin/booking/quanlythanhtoan/components/list/TxRow.jsx
import React from "react";
import { Box, Flex, Text, Button, Icon } from "@chakra-ui/react";
import { MdVisibility, MdStore } from "react-icons/md";
import { DARK, fmt } from "../../constants";
import { fadeUp } from "../shared/animations";
import MethodBadge from "../shared/MethodBadge";
import StatusBadge from "../shared/StatusBadge";

// ─── Dòng danh sách ─────────────────────────────────────────────────────────
export default function TxRow({ tx, index, onView, isDark }) {
  const bg = isDark ? DARK.bgCard : "white";
  const ink = isDark ? DARK.ink : "#0f172a";

  return (
    <>
      <Box display={{ base: "block", md: "none" }} p="14px" borderRadius="14px" bg={bg} border={`1.5px solid ${isDark ? DARK.ink5 : "#f1f5f9"}`} sx={{ animation: `${fadeUp} 0.3s ease ${Math.min(index * 0.04, 0.4)}s both` }}>
        <Flex justify="space-between" align="flex-start" mb="10px">
          <Box>
            <Text fontSize="11px" fontWeight="700" color={isDark ? DARK.ink4 : "#94a3b8"} fontFamily="mono">{tx.id}</Text>
            <Text fontSize="13.5px" fontWeight="800" color={ink} mt="2px" noOfLines={1}>{tx.customer}</Text>
            <Text fontSize="11px" color={isDark ? DARK.ink3 : "#64748b"} mt="1px">{tx.movie}</Text>
          </Box>
          <Box textAlign="right">
            <Text fontSize="16px" fontWeight="800" color="#f97316">{fmt(tx.totalAmt)}</Text>
            <Text fontSize="10px" color={isDark ? DARK.ink4 : "#94a3b8"} mt="1px">{tx.time} • {tx.date}</Text>
          </Box>
        </Flex>
        <Flex gap="7px" flexWrap="wrap" mb="10px">
          <MethodBadge method={tx.method} />
          <StatusBadge status={tx.status} />
        </Flex>
        <Flex justify="space-between" align="center">
          <Text fontSize="11px" color={isDark ? DARK.ink3 : "#64748b"}>{tx.cinema} • {tx.seats}</Text>
          <Button size="xs" h="30px" px="12px" borderRadius="8px" bg="linear-gradient(135deg, #f97316, #fb923c)" color="white" fontSize="11.5px" fontWeight="700" leftIcon={<Icon as={MdVisibility} boxSize="11px" />} onClick={() => onView(tx)}>Chi tiết</Button>
        </Flex>
      </Box>

      <Box display={{ base: "none", md: "block" }} px="18px" py="13px" borderRadius="12px" bg={bg} border={`1.5px solid ${isDark ? DARK.ink5 : "#f1f5f9"}`} sx={{ animation: `${fadeUp} 0.3s ease ${Math.min(index * 0.04, 0.4)}s both` }}>
        <Flex align="center" gap="0">
          <Box w="28px" flexShrink="0"><Text fontSize="11px" fontWeight="700" color={isDark ? DARK.ink4 : "#cbd5e1"}>{String(index + 1).padStart(2,"0")}</Text></Box>
          <Box w="110px" flexShrink="0" pr="10px">
            <Text fontSize="11.5px" fontWeight="700" color="#f97316" fontFamily="mono">{tx.id}</Text>
            <Text fontSize="10px" color={isDark ? DARK.ink4 : "#94a3b8"} fontFamily="mono">{tx.orderId}</Text>
          </Box>
          <Box flex="1.4" minW="0" pr="12px">
            <Text fontSize="13px" fontWeight="700" color={ink} noOfLines={1}>{tx.customer}</Text>
            <Text fontSize="10.5px" color={isDark ? DARK.ink4 : "#94a3b8"}>{tx.phone}</Text>
          </Box>
          <Box flex="1.8" minW="0" pr="12px">
            <Text fontSize="12px" fontWeight="600" color={isDark ? DARK.ink2 : "#374151"} noOfLines={1}>{tx.movie}</Text>
            <Flex align="center" gap="4px" mt="2px">
              <Icon as={MdStore} boxSize="10px" color={isDark ? DARK.ink4 : "#94a3b8"} />
              <Text fontSize="10.5px" color={isDark ? DARK.ink4 : "#94a3b8"}>{tx.cinema}</Text>
            </Flex>
          </Box>
          <Box w="90px" flexShrink="0" pr="12px">
            <Text fontSize="11.5px" fontWeight="600" color={isDark ? DARK.ink2 : "#374151"}>{tx.time}</Text>
            <Text fontSize="10.5px" color={isDark ? DARK.ink4 : "#94a3b8"}>{tx.date}</Text>
          </Box>
          <Box w="130px" flexShrink="0" pr="12px"><MethodBadge method={tx.method} /></Box>
          <Box w="110px" flexShrink="0" pr="12px"><StatusBadge status={tx.status} /></Box>
          <Box w="100px" flexShrink="0" pr="12px" textAlign="right">
            <Text fontSize="14px" fontWeight="800" color={ink}>{fmt(tx.totalAmt)}</Text>
            <Text fontSize="10px" color={isDark ? DARK.ink4 : "#94a3b8"}>{tx.seats}</Text>
          </Box>
          <Box flexShrink="0">
            <Button size="xs" h="30px" px="11px" borderRadius="8px" bg="linear-gradient(135deg, #f97316, #fb923c)" color="white" fontSize="11.5px" fontWeight="700" leftIcon={<Icon as={MdVisibility} boxSize="12px" />} onClick={() => onView(tx)}>Xem</Button>
          </Box>
        </Flex>
      </Box>
    </>
  );
}