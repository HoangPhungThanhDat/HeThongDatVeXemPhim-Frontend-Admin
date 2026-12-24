// src/views/admin/booking/quanlythanhtoan/index.jsx
import React, { useState, useMemo, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Box, Flex, Text, Button, Icon, Input, Select,
  SimpleGrid, useColorMode, useColorModeValue,
  Spinner, Center, useToast,
} from "@chakra-ui/react";
import {
  MdReceipt, MdSearch, MdFilterList, MdVisibility,
  MdDownload, MdRefresh, MdStore, MdClose, MdPending,
  MdDarkMode, MdLightMode, MdChevronRight,
} from "react-icons/md";
import {
  FaWallet, FaChartLine, FaExchangeAlt,
} from "react-icons/fa";
import axiosAdmin from "api/client/AxiosAdmin";

import {
  DARK, METHOD_CONFIG, STATUS_CONFIG, CINEMAS, PAGE_SIZE,
  fmt,
} from "./constants";
import { mapPayment } from "./utils/mapPayment";
import { fadeUp, fadeIn } from "./components/shared/animations";
import StatCard from "./components/shared/StatCard";
import TxRow from "./components/list/TxRow";
import PaymentDetailPage from "./components/detail/PaymentDetailPage";

// ─── MAIN COMPONENT ──────────────────────────────────────────────────────────
export default function LichSuThanhToan() {
  const { colorMode, toggleColorMode } = useColorMode();
  const isDark = colorMode === "dark";
  const toast = useToast();

  // Giao dịch đang xem được lưu trên URL (?payment=12) → F5 / nút Back vẫn đúng
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedId = searchParams.get("payment");

  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [filterMethod, setFilterMethod] = useState("Tất cả");
  const [filterStatus, setFilterStatus] = useState("Tất cả");
  const [filterCinema, setFilterCinema] = useState("Tất cả");
  const [filterDate, setFilterDate] = useState("");
  const [page, setPage] = useState(1);
  const [showFilter, setShowFilter] = useState(false);

  const ink = useColorModeValue("#0f172a", DARK.ink);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await axiosAdmin.get("/payments");
      const raw = res?.data?.data ?? res?.data ?? res;
      const data = Array.isArray(raw) ? raw : raw?.data ?? raw?.items ?? [];
      setTransactions(data.map(mapPayment));
    } catch (error) {
      console.error("Lỗi tải giao dịch:", error);
      toast({ title: "Lỗi khi tải dữ liệu", status: "error", duration: 3000 });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  // Mở chi tiết thì cuộn lên đầu trang
  useEffect(() => { if (selectedId) window.scrollTo({ top: 0 }); }, [selectedId]);

  const filtered = useMemo(() => {
    return transactions.filter((tx) => {
      const q = search.toLowerCase();
      const matchQ = !q || tx.id.toLowerCase().includes(q) || tx.orderId.toLowerCase().includes(q) || tx.customer.toLowerCase().includes(q) || tx.phone.includes(q) || tx.movie.toLowerCase().includes(q);
      const matchM = filterMethod === "Tất cả" || tx.method === filterMethod;
      const matchS = filterStatus === "Tất cả" || tx.status === filterStatus;
      const matchC = filterCinema === "Tất cả" || tx.cinema === filterCinema;
      const matchD = !filterDate  || tx.date === filterDate.split("-").reverse().join("/");
      return matchQ && matchM && matchS && matchC && matchD;
    });
  }, [transactions, search, filterMethod, filterStatus, filterCinema, filterDate]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const success = transactions.filter((t) => t.status === "Success");
  const pending = transactions.filter((t) => t.status === "Pending");
  const refunded = transactions.filter((t) => t.status === "Failed");
  const totalRev = success.reduce((s, t) => s + t.totalAmt, 0);

  const handleView = (tx) => setSearchParams({ payment: String(tx.paymentId) });
  const handleBack = () => setSearchParams({});
  const resetFilters = () => { setSearch(""); setFilterMethod("Tất cả"); setFilterStatus("Tất cả"); setFilterCinema("Tất cả"); setFilterDate(""); setPage(1); };
  const hasFilter = search || filterMethod !== "Tất cả" || filterStatus !== "Tất cả" || filterCinema !== "Tất cả" || filterDate;

  const inputSx = {
    bg: isDark ? DARK.ink6 : "#fafafa", border: isDark ? `1.5px solid ${DARK.ink5}` : "1.5px solid #e8edf3", borderRadius: "10px", color: isDark ? DARK.ink : "#1a202c", fontSize: "13px", fontWeight: "500", h: { base: "42px", md: "36px" },
    _focus: { border: "1.5px solid #f97316", boxShadow: "0 0 0 3px rgba(249,115,22,0.10)" },
  };

  if (loading) {
    return <Center h="100vh"><Spinner size="xl" color="#f97316" thickness="4px" /></Center>;
  }

  // ── Đang xem chi tiết → hiển thị trang chi tiết thay cho danh sách ──
  if (selectedId) {
    const tx = transactions.find((x) => String(x.paymentId) === String(selectedId));
    return (
      <Box pt={{ base: "100px", md: "80px" }}>
        <PaymentDetailPage tx={tx} onBack={handleBack} />
      </Box>
    );
  }

  return (
    <Box pt={{ base: "100px", md: "80px" }} px={{ base: "0", md: "0" }}>
      <Flex justify="space-between" align={{ base: "flex-start", md: "center" }} direction={{ base: "column", md: "row" }} mb="20px" gap="14px" sx={{ animation: `${fadeUp} 0.4s ease both` }}>
        <Box>
          <Text
            fontSize={{ base: "20px", md: "24px" }}
            fontWeight="800"
            color={ink}
            letterSpacing="-0.5px"
            lineHeight="1.2"
            mb="2px"
          >
            Lịch sử thanh toán
          </Text>
          <Text fontSize="12px" color={isDark ? DARK.ink4 : "#94a3b8"} lineHeight="1.4">
            Tra cứu &amp; quản lý giao dịch thanh toán
          </Text>
        </Box>
        <Flex gap="10px" w={{ base: "100%", md: "auto" }} sx={{ animation: `${fadeIn} 0.4s ease 0.1s both` }}>
          <Button h="40px" w="40px" p="0" borderRadius="10px" bg={isDark ? DARK.ink6 : "#f8fafc"} color={isDark ? DARK.ink2 : "#475569"} border={isDark ? `1.5px solid ${DARK.ink5}` : "1.5px solid #e2e8f0"} onClick={toggleColorMode} flexShrink="0">
            <Icon as={isDark ? MdLightMode : MdDarkMode} boxSize="18px" />
          </Button>
          <Button flex={{ base: "1", md: "none" }} h="40px" px="16px" borderRadius="10px" fontWeight="600" fontSize="13px" bg={isDark ? DARK.ink6 : "#f8fafc"} color={isDark ? DARK.ink2 : "#64748b"} border={isDark ? `1px solid ${DARK.ink5}` : "1px solid #e2e8f0"} leftIcon={<Icon as={MdDownload} />} _hover={{ bg: isDark ? DARK.ink6 : "#f1f5f9" }} transition="all 0.2s">Xuất Excel</Button>
          <Button flex={{ base: "1", md: "none" }} h="40px" px="16px" borderRadius="10px" fontWeight="600" fontSize="13px" bg="#fff7ed" color="#f97316" border="1px solid #fed7aa" leftIcon={<Icon as={MdRefresh} />} _hover={{ bg: "#ffedd5" }} transition="all 0.2s" onClick={() => { resetFilters(); fetchData(); }}>Làm mới</Button>
        </Flex>
      </Flex>

      <SimpleGrid columns={{ base: 2, md: 4 }} spacing="12px" mb="20px">
        <StatCard label="Tổng giao dịch" value={transactions.length} sub={`${success.length} thành công`} icon={FaExchangeAlt} accent="#f97316" delay={0} isDark={isDark} />
        <StatCard label="Doanh thu" value={totalRev >= 1e6 ? (totalRev / 1e6).toFixed(1) + "M₫" : fmt(totalRev)} sub="Giao dịch thành công" icon={FaChartLine} accent="#10b981" delay={0.05} isDark={isDark} />
        <StatCard label="Đang xử lý" value={pending.length} sub="Chờ xác nhận" icon={MdPending} accent="#f59e0b" delay={0.1} isDark={isDark} />
        <StatCard label="Thất bại / Hoàn" value={refunded.length} sub={`${fmt(refunded.reduce((s,t)=>s+t.totalAmt,0))}`} icon={FaWallet} accent="#6b7280" delay={0.15} isDark={isDark} />
      </SimpleGrid>

      <SimpleGrid columns={{ base: 2, md: 4 }} spacing="10px" mb="20px">
        {Object.entries(METHOD_CONFIG).map(([method, cfg], i) => {
          const count = transactions.filter((t) => t.method === method && t.status === "Success");
          const total = count.reduce((s, t) => s + t.totalAmt, 0);
          const bgCardLocal = isDark ? DARK.bgCard : "white";
          const border = isDark ? DARK.ink5 : "#f1f5f9";
          const inkLocal = isDark ? DARK.ink : "#0f172a";

          return (
            <Box key={method} p="12px 14px" borderRadius="12px" bg={bgCardLocal} border={`1px solid ${border}`} boxShadow={isDark ? "0 1px 4px rgba(0,0,0,.3)" : "0 1px 4px rgba(0,0,0,0.04)"} sx={{ animation: `${fadeUp} 0.4s ease ${0.05 * i}s both` }} cursor="pointer" transition="all 0.2s" _hover={{ border: `1px solid ${cfg.border}`, boxShadow: `0 4px 14px ${cfg.border}66` }} onClick={() => { setFilterMethod(method); setPage(1); }}>
              <Flex align="center" gap="9px" mb="6px">
                <Box w="30px" h="30px" borderRadius="9px" bg={cfg.bg} display="flex" alignItems="center" justifyContent="center" flexShrink="0">
                  <Icon as={cfg.icon} boxSize="14px" color={cfg.color} />
                </Box>
                <Text fontSize="11.5px" fontWeight="700" color={cfg.color}>{method}</Text>
              </Flex>
              <Text fontSize="14px" fontWeight="800" color={inkLocal}>{count.length} GD</Text>
              <Text fontSize="10.5px" color={isDark ? DARK.ink4 : "#94a3b8"} mt="1px">{fmt(total)}</Text>
            </Box>
          );
        })}
      </SimpleGrid>

      <Box bg={isDark ? DARK.bgCard : "white"} borderRadius="16px" border={isDark ? `1px solid ${DARK.ink5}` : "1px solid #f1f5f9"} boxShadow={isDark ? "0 1px 4px rgba(0,0,0,.3)" : "0 1px 4px rgba(0,0,0,0.04)"} sx={{ animation: `${fadeUp} 0.4s ease 0.12s both` }}>
        <Box p={{ base: "14px 16px", md: "18px 20px 14px" }} borderBottom={isDark ? `1px solid ${DARK.ink5}` : "1px solid #f8fafc"}>
          <Flex align="center" justify="space-between" mb="12px">
            <Flex align="center" gap="10px">
              <Text fontWeight="800" fontSize={{ base: "14px", md: "15px" }} color={ink}>Danh sách giao dịch</Text>
              <Box px="9px" py="3px" borderRadius="6px" bg="#fff7ed" border="1px solid #fed7aa"><Text fontSize="11px" fontWeight="700" color="#f97316">{filtered.length} GD</Text></Box>
              {hasFilter && (
                <Button size="xs" h="24px" px="8px" borderRadius="6px" bg="#fef2f2" color="#dc2626" border="1px solid #fca5a5" fontSize="10px" fontWeight="700" leftIcon={<Icon as={MdClose} boxSize="10px" />} onClick={resetFilters}>Xóa bộ lọc</Button>
              )}
            </Flex>
            <Button display={{ base: "flex", md: "none" }} size="sm" h="34px" px="12px" borderRadius="9px" bg={isDark ? DARK.ink6 : "#f8fafc"} color={isDark ? DARK.ink3 : "#64748b"} border={isDark ? `1px solid ${DARK.ink5}` : "1px solid #e2e8f0"} fontSize="12px" fontWeight="600" leftIcon={<Icon as={MdFilterList} boxSize="13px" />} onClick={() => setShowFilter((v) => !v)}>Lọc</Button>
          </Flex>

          <Box display={{ base: showFilter ? "block" : "none", md: "block" }}>
            <Flex gap="10px" wrap="wrap" align="center">
              <Box position="relative" flex={{ base: "1 1 100%", md: "1 1 220px" }} minW="180px">
                <Icon as={MdSearch} position="absolute" left="10px" top="50%" transform="translateY(-50%)" boxSize="14px" color={isDark ? DARK.ink4 : "#94a3b8"} zIndex="1" />
                <Input {...inputSx} pl="30px" placeholder="Mã GD, đơn hàng, tên khách..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
              </Box>
              <Select {...inputSx} w={{ base: "100%", md: "150px" }} flexShrink="0" value={filterMethod} onChange={(e) => { setFilterMethod(e.target.value); setPage(1); }}>
                <option value="Tất cả">Phương thức</option>
                {Object.keys(METHOD_CONFIG).map((m) => <option key={m}>{m}</option>)}
              </Select>
              <Select {...inputSx} w={{ base: "100%", md: "140px" }} flexShrink="0" value={filterStatus} onChange={(e) => { setFilterStatus(e.target.value); setPage(1); }}>
                <option value="Tất cả">Trạng thái</option>
                {Object.keys(STATUS_CONFIG).map((s) => <option key={s}>{s}</option>)}
              </Select>
              <Select {...inputSx} w={{ base: "100%", md: "160px" }} flexShrink="0" value={filterCinema} onChange={(e) => { setFilterCinema(e.target.value); setPage(1); }}>
                {CINEMAS.map((c) => <option key={c}>{c}</option>)}
              </Select>
              <Input {...inputSx} type="date" w={{ base: "100%", md: "160px" }} flexShrink="0" value={filterDate} onChange={(e) => { setFilterDate(e.target.value); setPage(1); }} />
            </Flex>
          </Box>
        </Box>

        <Flex px="18px" py="10px" bg={isDark ? DARK.ink6 : "#fafbfc"} borderBottom={isDark ? `1px solid ${DARK.ink5}` : "1px solid #f1f5f9"} display={{ base: "none", md: "flex" }} align="center">
          {[
            { label: "#",              w: "28px"  },
            { label: "Mã GD / Đơn",   w: "110px" },
            { label: "Khách hàng",    flex: "1.4" },
            { label: "Phim / Rạp",    flex: "1.8" },
            { label: "Thời gian",     w: "90px"  },
            { label: "Phương thức",   w: "130px" },
            { label: "Trạng thái",    w: "110px" },
            { label: "Số tiền",       w: "100px" },
            { label: "",              w: "58px"  },
          ].map(({ label, w, flex }) => (
            <Box key={label} w={w} flex={flex} pr={w ? "0" : "12px"} flexShrink={w ? "0" : undefined}>
              <Text fontSize="10px" fontWeight="800" color={isDark ? DARK.ink4 : "#94a3b8"} letterSpacing="1px" textTransform="uppercase" textAlign={label === "Số tiền" ? "right" : "left"}>{label}</Text>
            </Box>
          ))}
        </Flex>

        <Box p={{ base: "10px", md: "10px" }}>
          {paged.length === 0 ? (
            <Flex direction="column" align="center" py="48px" color={isDark ? DARK.ink4 : "#cbd5e1"}>
              <Icon as={MdReceipt} boxSize="36px" mb="8px" />
              <Text fontSize="13px" fontWeight="600" color={isDark ? DARK.ink3 : "#94a3b8"}>Không tìm thấy giao dịch nào</Text>
              <Button mt="12px" size="sm" variant="ghost" color="#f97316" fontWeight="700" onClick={resetFilters}>Xóa bộ lọc</Button>
            </Flex>
          ) : (
            <Flex direction="column" gap="8px">
              {paged.map((tx, i) => (
                <TxRow key={tx.id} tx={tx} index={(page - 1) * PAGE_SIZE + i} onView={handleView} isDark={isDark} />
              ))}
            </Flex>
          )}
        </Box>

        {totalPages > 1 && (
          <Flex p="14px 20px" borderTop={isDark ? `1px solid ${DARK.ink5}` : "1px solid #f8fafc"} align="center" justify="space-between" gap="12px" flexWrap="wrap">
            <Text fontSize="12px" color={isDark ? DARK.ink4 : "#94a3b8"} fontWeight="500">Hiển thị {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, filtered.length)} / {filtered.length} giao dịch</Text>
            <Flex gap="6px" flexWrap="wrap">
              <Button size="xs" h="30px" px="10px" borderRadius="8px" isDisabled={page === 1} bg={isDark ? DARK.ink6 : "#f8fafc"} color={isDark ? DARK.ink2 : "#64748b"} border={isDark ? `1px solid ${DARK.ink5}` : "1px solid #e2e8f0"} fontSize="12px" fontWeight="600" _hover={{ bg: isDark ? DARK.ink6 : "#f1f5f9" }} _disabled={{ opacity: 0.4 }} onClick={() => setPage((p) => Math.max(1, p - 1))}>← Trước</Button>
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                let pg;
                if (totalPages <= 5)   pg = i + 1;
                else if (page <= 3)    pg = i + 1;
                else if (page >= totalPages - 2) pg = totalPages - 4 + i;
                else                   pg = page - 2 + i;
                return (
                  <Button key={pg} size="xs" h="30px" w="30px" borderRadius="8px" bg={page === pg ? "linear-gradient(135deg,#f97316,#fb923c)" : (isDark ? DARK.ink6 : "#f8fafc")} color={page === pg ? "white" : (isDark ? DARK.ink2 : "#64748b")} border={page === pg ? "none" : (isDark ? `1px solid ${DARK.ink5}` : "1px solid #e2e8f0")} fontSize="12px" fontWeight="700" boxShadow={page === pg ? "0 2px 8px rgba(249,115,22,0.3)" : "none"} _hover={{ opacity: 0.88 }} onClick={() => setPage(pg)}>{pg}</Button>
                );
              })}
              <Button size="xs" h="30px" px="10px" borderRadius="8px" isDisabled={page === totalPages} bg={isDark ? DARK.ink6 : "#f8fafc"} color={isDark ? DARK.ink2 : "#64748b"} border={isDark ? `1px solid ${DARK.ink5}` : "1px solid #e2e8f0"} fontSize="12px" fontWeight="600" _hover={{ bg: isDark ? DARK.ink6 : "#f1f5f9" }} _disabled={{ opacity: 0.4 }} onClick={() => setPage((p) => Math.min(totalPages, p + 1))}>Sau →</Button>
            </Flex>
          </Flex>
        )}
      </Box>
    </Box>
  );
}