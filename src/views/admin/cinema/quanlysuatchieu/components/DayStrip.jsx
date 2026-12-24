import React from "react";
import { Box, Flex, Text, Button, IconButton, Icon, Input } from "@chakra-ui/react";
import { MdChevronLeft, MdChevronRight } from "react-icons/md";
import { addDays, toDateKey } from "../utils/time";
import { useT, ACCENT } from "./theme";

const LABELS = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];

export const DayStrip = ({ date, onChange, counts = {}, allowAll }) => {
  const t = useT();
  const base = date ? new Date(`${date}T00:00:00`) : new Date();
  const monday = addDays(base, -((base.getDay() + 6) % 7));
  const days = [...Array(7)].map((_, i) => addDays(monday, i));
  const todayKey = toDateKey(new Date());
  const shift = (n) => onChange(toDateKey(addDays(base, n)));

  return (
    <Flex align="center" gap="8px" wrap="wrap">
      <IconButton aria-label="Tuần trước" size="sm" variant="ghost" color={t.sub}
        icon={<Icon as={MdChevronLeft} boxSize="20px" />} onClick={() => shift(-7)} />

      <Flex gap="6px" flex="1" minW="0" overflowX="auto" py="2px">
        {days.map((d, i) => {
          const key = toDateKey(d);
          const active = key === date;
          const n = counts[key] || 0;
          return (
            <Box key={key} as="button" onClick={() => onChange(key)}
              flex="1" minW="64px" py="8px" px="6px" borderRadius="12px" textAlign="center"
              border="1px solid" borderColor={active ? ACCENT : t.border}
              bg={active ? ACCENT : "transparent"}
              color={active ? "white" : t.text}
              _hover={{ bg: active ? ACCENT : t.hover }}
              transition="background 0.15s">
              <Text fontSize="11px" fontWeight="600" opacity={active ? 0.9 : 0.6}>
                {LABELS[i]}{key === todayKey ? " · Nay" : ""}
              </Text>
              <Text fontSize="18px" fontWeight="800" lineHeight="1.2">{d.getDate()}</Text>
              <Text fontSize="11px" fontWeight="600" opacity={n ? 1 : 0.4}>
                {n ? `${n} suất` : "trống"}
              </Text>
            </Box>
          );
        })}
      </Flex>

      <IconButton aria-label="Tuần sau" size="sm" variant="ghost" color={t.sub}
        icon={<Icon as={MdChevronRight} boxSize="20px" />} onClick={() => shift(7)} />

      <Button size="sm" variant="outline" borderColor={t.border} color={t.text}
        onClick={() => onChange(todayKey)}>Hôm nay</Button>
      <Input type="date" size="sm" w="150px" borderRadius="8px" borderColor={t.border}
        bg={t.input} color={t.text} value={date || ""} onChange={(e) => e.target.value && onChange(e.target.value)} />
      {allowAll && (
        <Button size="sm" variant={date ? "ghost" : "solid"} colorScheme="orange"
          onClick={() => onChange(null)}>Tất cả ngày</Button>
      )}
    </Flex>
  );
};