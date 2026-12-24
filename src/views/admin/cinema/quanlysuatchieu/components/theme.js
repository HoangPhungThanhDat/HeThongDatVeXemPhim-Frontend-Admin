import { useColorModeValue as v } from "@chakra-ui/react";

export const ACCENT = "#f97316";

// Token màu dùng chung – dark mode dùng palette navy của admin
export const useT = () => ({
  page: v("#f4f6fa", "#111c44"),
  card: v("#ffffff", "#0b1437"),
  input: v("#ffffff", "#1B254B"),
  border: v("#e6eaf1", "#2D3A6B"),
  text: v("#0f172a", "#f1f5ff"),
  sub: v("#64748b", "#9fb0d9"),
  faint: v("#f8fafc", "#0f1a42"),
  hover: v("#fff7ed", "#16224f"),
  grid: v("#eef1f6", "#1b2756"),
});