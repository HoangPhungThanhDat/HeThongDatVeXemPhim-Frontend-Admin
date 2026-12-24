// src/views/admin/booking/quanlythanhtoan/components/detail/CopyButton.jsx
import React from "react";
import { IconButton, Tooltip, Icon, useToast } from "@chakra-ui/react";
import { MdContentCopy } from "react-icons/md";

export default function CopyButton({ value, label, t }) {
  const toast = useToast();
  return (
    <Tooltip label={`Sao chép ${label}`} hasArrow>
      <IconButton aria-label={`Sao chép ${label}`} size="xs" variant="ghost" color={t.sub} _hover={{ bg: t.hover, color: t.text }}
        icon={<Icon as={MdContentCopy} boxSize="14px" />}
        onClick={() => { navigator.clipboard?.writeText(value); toast({ title: `Đã sao chép ${label}`, status: "success", duration: 1500 }); }} />
    </Tooltip>
  );
}