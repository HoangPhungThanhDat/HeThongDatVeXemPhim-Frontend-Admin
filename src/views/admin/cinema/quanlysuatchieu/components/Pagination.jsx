import React from "react";
import { Flex, Text, Button } from "@chakra-ui/react";
import { useT, ACCENT } from "./theme";

export const Pagination = ({ page, totalPages, goToPage, shown, total }) => {
  const t = useT();
  if (totalPages <= 1) return null;
  let start = Math.max(1, page - 2);
  const end = Math.min(totalPages, start + 4);
  start = Math.max(1, end - 4);
  const nums = [];
  for (let i = start; i <= end; i++) nums.push(i);

  return (
    <Flex justify="space-between" align="center" wrap="wrap" gap="10px" px="16px" py="12px"
      borderTop="1px solid" borderColor={t.border}>
      <Text fontSize="13px" color={t.sub}>Hiển thị {shown} / {total} suất chiếu</Text>
      <Flex gap="4px">
        <Button size="sm" variant="ghost" color={t.sub} isDisabled={page === 1} onClick={() => goToPage(page - 1)}>Trước</Button>
        {nums.map((n) => (
          <Button key={n} size="sm" minW="32px" variant={n === page ? "solid" : "ghost"}
            bg={n === page ? ACCENT : "transparent"} color={n === page ? "white" : t.sub}
            _hover={{ bg: n === page ? ACCENT : t.hover }} onClick={() => goToPage(n)}>{n}</Button>
        ))}
        <Button size="sm" variant="ghost" color={t.sub} isDisabled={page === totalPages} onClick={() => goToPage(page + 1)}>Sau</Button>
      </Flex>
    </Flex>
  );
};