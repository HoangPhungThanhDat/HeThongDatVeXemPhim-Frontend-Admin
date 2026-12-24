// src/views/admin/booking/quanlythanhtoan/hooks/useDetailTheme.js
import { useColorModeValue } from "@chakra-ui/react";
import { DARK } from "../constants";

export const useDetailTheme = () => ({
  page: useColorModeValue("#f6f8fb", "transparent"),  // ✅ ĐÃ SỬA: DARK.bg → "transparent"
  card: useColorModeValue("#ffffff", DARK.bgCard),
  faint: useColorModeValue("#f8fafc", DARK.ink6),
  border: useColorModeValue("#e5e9f0", DARK.ink5),
  text: useColorModeValue("#0f172a", DARK.ink),
  sub: useColorModeValue("#64748b", DARK.ink3),
  hover: useColorModeValue("#f1f5f9", DARK.ink6),
});

export const NUM = { fontVariantNumeric: "tabular-nums" };