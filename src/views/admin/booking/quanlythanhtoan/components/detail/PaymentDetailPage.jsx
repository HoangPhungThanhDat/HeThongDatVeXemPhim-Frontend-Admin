// src/views/admin/booking/quanlythanhtoan/components/detail/PaymentDetailPage.jsx
import React from "react";
import { Box, Flex, Grid, Text, Button, Icon, Center } from "@chakra-ui/react";
import {
  MdArrowBack, MdPrint, MdReceiptLong, MdChevronRight,
} from "react-icons/md";
import { fmt } from "../../constants";
import { fadeIn } from "../shared/animations";
import { useDetailTheme, NUM } from "../../hooks/useDetailTheme";
import MethodBadge from "../shared/MethodBadge";
import StatusBadge from "../shared/StatusBadge";
import DCard from "./DCard";
import CopyButton from "./CopyButton";
import Fact from "./Fact";
import KV from "./KV";
import EventLog from "./EventLog";
import BookedTicket from "./BookedTicket";

export default function PaymentDetailPage({ tx, onBack }) {
  const t = useDetailTheme();

  if (!tx) {
    return (
      <Center minH="70vh" flexDirection="column" gap="10px">
        <Icon as={MdReceiptLong} boxSize="44px" color={t.sub} />
        <Text fontWeight="700" color={t.text}>Không tìm thấy giao dịch</Text>
        <Text fontSize="13px" color={t.sub}>Giao dịch có thể đã bị xóa hoặc đường dẫn không đúng.</Text>
        <Button mt="8px" colorScheme="orange" leftIcon={<Icon as={MdArrowBack} />} onClick={onBack}>Quay lại danh sách</Button>
      </Center>
    );
  }

  const seatCount = tx.seatList.length;
  const lines = [
    {
      name: `Vé xem phim · ${tx.movie}`, sub: seatCount ? `Ghế ${tx.seats}` : null,
      qty: seatCount || 1, unit: seatCount ? Math.round(tx.ticketAmt / seatCount) : tx.ticketAmt, total: tx.ticketAmt,
    },
    ...tx.comboItems.map((c) => ({ name: c.name, sub: "Combo bắp nước", qty: c.qty, unit: c.price, total: c.price * c.qty })),
  ];
  const cols = { base: "1fr auto", md: "1fr 70px 130px 140px" };
  const th = { fontSize: "12px", color: t.sub, fontWeight: "600" };

  return (
    <Box bg={t.page} borderRadius="16px" p={{ base: "14px", md: "24px" }} sx={{ animation: `${fadeIn} 0.25s ease both` }}>
      <Box maxW="1180px" mx="auto">
        {/* Breadcrumb + hành động */}
        <Flex justify="space-between" align="center" wrap="wrap" gap="12px" mb="22px" sx={{ "@media print": { display: "none" } }}>
          <Flex align="center" gap="4px" fontSize="13px" color={t.sub}>
            <Text>Thanh toán</Text>
            <Icon as={MdChevronRight} boxSize="16px" />
            <Text as="button" onClick={onBack} _hover={{ color: t.text, textDecoration: "underline" }}>Lịch sử thanh toán</Text>
            <Icon as={MdChevronRight} boxSize="16px" />
            <Text fontFamily="mono" color={t.text} fontWeight="600">{tx.id}</Text>
          </Flex>
          <Flex gap="8px">
            <Button size="sm" h="34px" variant="outline" borderColor={t.border} color={t.text} bg={t.card} _hover={{ bg: t.hover }}
              leftIcon={<Icon as={MdArrowBack} />} onClick={onBack}>Quay lại</Button>
            <Button size="sm" h="34px" variant="outline" borderColor={t.border} color={t.text} bg={t.card} _hover={{ bg: t.hover }}
              leftIcon={<Icon as={MdPrint} />} onClick={() => window.print()}>In biên lai</Button>
          </Flex>
        </Flex>

        {/* Số tiền + trạng thái */}
        <Box mb="22px">
          <Flex align="center" gap="14px" wrap="wrap">
            <Text fontSize={{ base: "34px", md: "44px" }} fontWeight="800" letterSpacing="-1.5px" lineHeight="1.05" color={t.text} sx={NUM}>
              {fmt(tx.totalAmt)}
            </Text>
            <StatusBadge status={tx.status} large />
          </Flex>
          <Text mt="8px" fontSize="14px" color={t.sub} sx={NUM}>
            {tx.customer} · {tx.time}, {tx.date}
          </Text>
        </Box>

        {/* Thông tin chính */}
        <Box bg={t.card} border="1px solid" borderColor={t.border} borderRadius="12px" mb="20px" overflow="hidden">
          <Grid templateColumns={{ base: "1fr 1fr", md: "repeat(4, 1fr)" }}>
            <Fact t={t} first label="Khách hàng">{tx.customer}</Fact>
            <Fact t={t} label="Phương thức"><MethodBadge method={tx.method} /></Fact>
            <Fact t={t} label="Thời gian thanh toán">{`${tx.time} · ${tx.date}`}</Fact>
            <Fact t={t} label="Mã đơn hàng">{tx.orderId}</Fact>
          </Grid>
        </Box>

        <Grid templateColumns={{ base: "1fr", xl: "1fr 360px" }} gap="20px" alignItems="start">
          {/* Cột trái */}
          <Flex direction="column" gap="20px" order={{ base: 2, xl: 1 }}>
            <DCard t={t} title="Chi tiết thanh toán" flush>
              <Grid templateColumns={cols} px="20px" py="10px" bg={t.faint} borderBottom="1px solid" borderColor={t.border} gap="12px">
                <Text {...th}>Mô tả</Text>
                <Text {...th} textAlign="right" display={{ base: "none", md: "block" }}>SL</Text>
                <Text {...th} textAlign="right" display={{ base: "none", md: "block" }}>Đơn giá</Text>
                <Text {...th} textAlign="right">Thành tiền</Text>
              </Grid>
              {lines.map((l, i) => (
                <Grid key={i} templateColumns={cols} px="20px" py="14px" gap="12px" alignItems="center"
                  borderBottom="1px solid" borderColor={t.border}>
                  <Box minW="0">
                    <Text fontSize="14px" fontWeight="600" color={t.text} noOfLines={2}>{l.name}</Text>
                    {l.sub && <Text fontSize="12.5px" color={t.sub} noOfLines={1}>{l.sub}</Text>}
                    <Text fontSize="12.5px" color={t.sub} display={{ base: "block", md: "none" }} sx={NUM}>{l.qty} × {fmt(l.unit)}</Text>
                  </Box>
                  <Text fontSize="14px" color={t.text} textAlign="right" display={{ base: "none", md: "block" }} sx={NUM}>{l.qty}</Text>
                  <Text fontSize="14px" color={t.text} textAlign="right" display={{ base: "none", md: "block" }} sx={NUM}>{fmt(l.unit)}</Text>
                  <Text fontSize="14px" fontWeight="600" color={t.text} textAlign="right" sx={NUM}>{fmt(l.total)}</Text>
                </Grid>
              ))}
              <Flex justify="space-between" align="center" px="20px" py="16px" bg={t.faint}>
                <Text fontSize="14px" fontWeight="700" color={t.text}>Tổng thanh toán</Text>
                <Text fontSize="20px" fontWeight="800" color={t.text} sx={NUM}>{fmt(tx.totalAmt)}</Text>
              </Flex>
            </DCard>

            <DCard t={t} title="Diễn biến giao dịch">
              <EventLog tx={tx} t={t} />
            </DCard>

            <DCard t={t} title="Thông tin suất chiếu">
              <Grid templateColumns={{ base: "1fr", md: "1fr 1fr" }} columnGap="32px">
                <KV t={t} label="Phim"><Text fontSize="14px" fontWeight="600" color={t.text} textAlign="right">{tx.movie}</Text></KV>
                <KV t={t} label="Rạp"><Text fontSize="14px" fontWeight="600" color={t.text}>{tx.cinema}</Text></KV>
                <KV t={t} label="Phòng chiếu"><Text fontSize="14px" fontWeight="600" color={t.text}>{tx.room}</Text></KV>
                <KV t={t} label="Suất chiếu"><Text fontSize="14px" fontWeight="600" color={t.text} sx={NUM}>{tx.showTime} · {tx.showDate}</Text></KV>
              </Grid>
            </DCard>
          </Flex>

          {/* Cột phải */}
          <Flex direction="column" gap="20px" order={{ base: 1, xl: 2 }}>
            <BookedTicket tx={tx} t={t} />

            <DCard t={t} title="Khách hàng">
              <Flex align="center" gap="12px" mb="10px">
                <Flex w="40px" h="40px" borderRadius="full" bg="#f9731620" color="#f97316" align="center" justify="center" fontWeight="800" fontSize="16px" flexShrink="0">
                  {tx.customer.charAt(0).toUpperCase()}
                </Flex>
                <Box minW="0">
                  <Text fontSize="14px" fontWeight="700" color={t.text} noOfLines={1}>{tx.customer}</Text>
                  <Text fontSize="12.5px" color={t.sub}>Người đặt vé</Text>
                </Box>
              </Flex>
              <KV t={t} label="Điện thoại"><Text fontSize="13px" fontWeight="600" color={t.text} sx={NUM}>{tx.phone}</Text></KV>
              <KV t={t} label="Email" last><Text fontSize="13px" fontWeight="600" color={t.text} noOfLines={1}>{tx.email}</Text></KV>
            </DCard>

            <DCard t={t} title="Mã tham chiếu">
              <KV t={t} label="Mã giao dịch">
                <Text fontSize="13px" fontFamily="mono" fontWeight="600" color={t.text}>{tx.id}</Text>
                <CopyButton value={tx.id} label="mã giao dịch" t={t} />
              </KV>
              <KV t={t} label="Mã đơn hàng" last>
                <Text fontSize="13px" fontFamily="mono" fontWeight="600" color={t.text}>{tx.orderId}</Text>
                <CopyButton value={tx.orderId} label="mã đơn hàng" t={t} />
              </KV>
            </DCard>
          </Flex>
        </Grid>
      </Box>
    </Box>
  );
}