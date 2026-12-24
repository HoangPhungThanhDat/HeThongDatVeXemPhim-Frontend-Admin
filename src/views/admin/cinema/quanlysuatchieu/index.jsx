import React, { useMemo, useState } from "react";
import {
  Box, Flex, Text, Button, Icon, Input, Select, SimpleGrid, IconButton, Tooltip,
  Menu, MenuButton, MenuList, MenuItem, ButtonGroup,
} from "@chakra-ui/react";
import {
  MdAdd, MdSearch, MdRefresh, MdContentCopy, MdAttachMoney, MdClear,
  MdTune, MdTimeline, MdViewList, MdExpandMore,
} from "react-icons/md";

import { useShowtime } from "./hooks/useShowtime";
import { AddModal } from "./components/AddModal";
import { EditModal } from "./components/EditModal";
import { CloneWeekModal } from "./components/CloneWeekModal";
import { BulkEditPriceModal } from "./components/BulkEditPriceModal";
import { DayStrip } from "./components/DayStrip";
import { TimelineView } from "./components/TimelineView";
import { ShowtimeTable } from "./components/ShowtimeTable";
import { DetailDrawer } from "./components/DetailDrawer";
import { Pagination } from "./components/Pagination";
import { getStatusKey } from "./components/status";
import { useT, ACCENT } from "./components/theme";
import { parseDT, toDateKey, toInputDT, addDays, findConflicts } from "./utils/time";
import Loader from "layouts/Loader";
import { useColorModeValue } from "@chakra-ui/react";

// ═══════════════════════════════════════════════════════════════
// 🔍 DEBUG: Kiểm tra import ngay khi module load
// ═══════════════════════════════════════════════════════════════
const IMPORT_CHECKS = {
  useShowtime, AddModal, EditModal, CloneWeekModal, BulkEditPriceModal,
  DayStrip, TimelineView, ShowtimeTable, DetailDrawer, Pagination,
  getStatusKey, useT, ACCENT, parseDT, toDateKey, toInputDT, addDays,
  findConflicts, Loader, useColorModeValue,
};

const badImports = Object.entries(IMPORT_CHECKS).filter(
  ([, v]) => v === undefined || v === null
);
const objectImports = Object.entries(IMPORT_CHECKS).filter(
  ([, v]) => v !== undefined && v !== null && typeof v !== "function" && typeof v !== "string"
);

if (badImports.length || objectImports.length) {
  console.error("🚨 IMPORT LỖI (undefined):", badImports.map(([k]) => k));
  console.error("🚨 IMPORT LỖI (object/khác):", objectImports.map(([k, v]) => [k, typeof v, v]));
} else {
  console.log("✅ Tất cả import OK:", Object.keys(IMPORT_CHECKS).length, "item");
}

// Kiểm tra riêng từng export của utils/time và status
console.log("🔍 utils/time:", {
  parseDT: typeof parseDT,
  toDateKey: typeof toDateKey,
  toInputDT: typeof toInputDT,
  addDays: typeof addDays,
  findConflicts: typeof findConflicts,
});
console.log("🔍 status:", { getStatusKey: typeof getStatusKey });
console.log("🔍 theme:", { useT: typeof useT, ACCENT });
console.log("🔍 components:", {
  DayStrip: typeof DayStrip,
  TimelineView: typeof TimelineView,
  ShowtimeTable: typeof ShowtimeTable,
  DetailDrawer: typeof DetailDrawer,
  Pagination: typeof Pagination,
});
console.log("🔍 modals:", {
  AddModal: typeof AddModal,
  EditModal: typeof EditModal,
  CloneWeekModal: typeof CloneWeekModal,
  BulkEditPriceModal: typeof BulkEditPriceModal,
});
console.log("🔍 Loader:", typeof Loader);

// ═══════════════════════════════════════════════════════════════
// HÀM PHỤ
// ═══════════════════════════════════════════════════════════════
const EMPTY_FORM = { movieId: "", roomId: "", startTime: "", endTime: "", price: "", status: "Scheduled" };

const Kpi = ({ label, value, color, t }) => (
  <Box px="16px" py="12px" borderRadius="12px" bg={t.card} border="1px solid" borderColor={t.border}>
    <Text fontSize="12px" color={t.sub} fontWeight="600">{label}</Text>
    <Text fontSize="24px" fontWeight="800" lineHeight="1.2" color={color || t.text}>{value}</Text>
  </Box>
);

// ═══════════════════════════════════════════════════════════════
// MAIN
// ═══════════════════════════════════════════════════════════════
export default function Quanlysuatchieu() {
  console.log("🟢 [Quanlysuatchieu] render start");

  const t = useT();
  const isDark = useColorModeValue(false, true);

  // ── Hook ──
  const hookResult = useShowtime();
  console.log("🔍 [useShowtime] keys:", Object.keys(hookResult));

  const {
    showtimes, movies, rooms, loading, total, totalPages, page, goToPage,
    searchInput, setSearchInput, filterStatus, setFilterStatus,
    selected, setSelected, editing, setEditing,
    handleAdd, handleUpdate, handleDelete, reload, getMovieTitle, getRoomName,
  } = hookResult;

  // ── Kiểm tra hook ──
  const hookChecks = {
    showtimes, movies, rooms, loading, total, totalPages, page, goToPage,
    searchInput, setSearchInput, filterStatus, setFilterStatus,
    selected, setSelected, editing, setEditing,
    handleAdd, handleUpdate, handleDelete, reload, getMovieTitle, getRoomName,
  };
  Object.entries(hookChecks).forEach(([k, v]) => {
    if (v === undefined) console.error(`🚨 Hook thiếu field: ${k}`);
  });
  if (!Array.isArray(showtimes)) console.error("🚨 showtimes không phải array:", typeof showtimes, showtimes);
  if (!Array.isArray(movies)) console.error("🚨 movies không phải array:", typeof movies, movies);
  if (!Array.isArray(rooms)) console.error("🚨 rooms không phải array:", typeof rooms, rooms);

  // ── State ──
  const [view, setView] = useState("timeline");
  const [dateKey, setDateKey] = useState(() => {
    try {
      const k = toDateKey(new Date());
      console.log("🔍 toDateKey(new Date()) =", k);
      return k;
    } catch (e) {
      console.error("🚨 toDateKey lỗi:", e);
      return "";
    }
  });
  const [movieId, setMovieId] = useState("");
  const [roomId, setRoomId] = useState("");

  const [addOpen, setAddOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [cloneOpen, setCloneOpen] = useState(false);
  const [bulkOpen, setBulkOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [newShowtime, setNewShowtime] = useState(EMPTY_FORM);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // ── Lọc dữ liệu ──
  const baseList = useMemo(() => {
    if (!Array.isArray(showtimes)) {
      console.error("🚨 baseList: showtimes không phải array");
      return [];
    }
    return showtimes.filter((s) =>
      (!movieId || String(s.MovieId) === movieId) && (!roomId || String(s.RoomId) === roomId)
    );
  }, [showtimes, movieId, roomId]);

  const counts = useMemo(() => {
    const m = {};
    baseList.forEach((s) => {
      const d = parseDT(s.StartTime);
      if (d) m[toDateKey(d)] = (m[toDateKey(d)] || 0) + 1;
    });
    return m;
  }, [baseList]);

  const dayList = useMemo(() => !dateKey ? baseList : baseList.filter((s) => {
    const d = parseDT(s.StartTime);
    return d && toDateKey(d) === dateKey;
  }), [baseList, dateKey]);

  const conflicts = useMemo(() => {
    if (!Array.isArray(showtimes)) return new Set();
    return findConflicts(showtimes);
  }, [showtimes]);

  const kpi = useMemo(() => {
    const k = { live: 0, upcoming: 0, cancelled: 0, clash: 0 };
    dayList.forEach((s) => {
      const key = getStatusKey(s);
      if (k[key] !== undefined) k[key]++;
      if (conflicts.has(s.ShowtimeId)) k.clash++;
    });
    return k;
  }, [dayList, conflicts]);

  console.log("🔍 [render]", {
    showtimesCount: showtimes?.length,
    dayListCount: dayList?.length,
    roomsCount: rooms?.length,
    moviesCount: movies?.length,
    loading,
    dateKey,
    conflictsSize: conflicts?.size,
  });

  const visibleRooms = roomId ? rooms.filter((r) => String(r.RoomId) === roomId) : rooms;
  const hasFilter = searchInput || filterStatus || movieId || roomId;
  const localFiltering = Boolean(dateKey || movieId || roomId);

  // ── Handlers ──
  const openAdd = (preset = {}) => { setNewShowtime({ ...EMPTY_FORM, ...preset }); setAddOpen(true); };

  const openAddAt = (rid, date) => {
    try {
      openAdd({
        roomId: String(rid),
        startTime: toInputDT(date),
        endTime: toInputDT(new Date(date.getTime() + 2 * 3600000)),
      });
    } catch (e) {
      console.error("🚨 openAddAt lỗi:", e);
    }
  };

  const openEdit = (s) => {
    setEditing({
      showtimeId: s.ShowtimeId, movieId: s.MovieId, roomId: s.RoomId,
      startTime: s.StartTime, endTime: s.EndTime, price: s.Price, status: s.Status,
    });
    setEditOpen(true);
  };

  const duplicate = (s) => {
    const a = parseDT(s.StartTime), b = parseDT(s.EndTime);
    openAdd({
      movieId: String(s.MovieId), roomId: String(s.RoomId), price: s.Price, status: "Scheduled",
      startTime: a ? toInputDT(addDays(a, 1)) : "", endTime: b ? toInputDT(addDays(b, 1)) : "",
    });
  };

  const select = (s) => { setSelected(s); setDrawerOpen(true); };
  const closeDrawer = () => { setDrawerOpen(false); setSelected(null); };

  const onAdd = async () => {
    setIsSubmitting(true);
    try { await handleAdd(newShowtime, () => setAddOpen(false)); }
    catch (e) { console.error("🚨 onAdd:", e); }
    finally { setIsSubmitting(false); }
  };
  const onUpdate = async () => {
    setIsSubmitting(true);
    try { await handleUpdate(editing, () => setEditOpen(false)); }
    catch (e) { console.error("🚨 onUpdate:", e); }
    finally { setIsSubmitting(false); }
  };
  const onDelete = async (id) => {
    try { await handleDelete(id); closeDrawer(); }
    catch (e) { console.error("🚨 onDelete:", e); }
  };
  const onRefresh = async () => {
    setIsRefreshing(true);
    try { await reload(); } catch (e) { console.error("🚨 onRefresh:", e); }
    finally { setIsRefreshing(false); }
  };

  const clearFilters = () => { setSearchInput(""); setFilterStatus(""); setMovieId(""); setRoomId(""); };

  // ── Loading guard ──
  if (loading && showtimes.length === 0) {
    console.log("⏳ [render] Loading lần đầu → render <Loader />");
    return <Loader />;
  }

  const field = {
    h: "38px", fontSize: "14px", borderRadius: "10px", bg: t.input, color: t.text,
    borderColor: t.border, _focus: { borderColor: ACCENT, boxShadow: `0 0 0 3px ${ACCENT}22` },
  };

  console.log("🟢 [render] render main layout");

  return (
    <Box pt={{ base: "100px", md: "80px" }} pb="40px" px={{ base: "12px", md: "24px" }} bg={t.page} minH="100vh">
      {/* Header */}
      <Flex justify="space-between" align={{ base: "flex-start", md: "center" }}
        direction={{ base: "column", md: "row" }} gap="12px" mb="18px">
        <Box>
          <Text fontSize={{ base: "22px", md: "26px" }} fontWeight="800" color={t.text} letterSpacing="-0.4px">
            Quản lý suất chiếu
          </Text>
          <Text fontSize="13px" color={t.sub}>{total} suất chiếu trong hệ thống</Text>
        </Box>
        <Flex gap="8px" wrap="wrap">
          <Tooltip label="Làm mới dữ liệu" hasArrow>
            <IconButton aria-label="Làm mới" h="38px" w="38px" borderRadius="10px" bg={t.card}
              border="1px solid" borderColor={t.border} color={t.text} isLoading={isRefreshing}
              icon={<Icon as={MdRefresh} boxSize="18px" />} onClick={onRefresh} />
          </Tooltip>
          <Menu>
            <MenuButton as={Button} h="38px" borderRadius="10px" bg={t.card} color={t.text}
              border="1px solid" borderColor={t.border} leftIcon={<Icon as={MdTune} />}
              rightIcon={<Icon as={MdExpandMore} />} fontWeight="600" fontSize="13px">
              Công cụ
            </MenuButton>
            <MenuList bg={t.card} borderColor={t.border}>
              <MenuItem bg="transparent" _hover={{ bg: t.hover }} icon={<Icon as={MdContentCopy} />} onClick={() => setCloneOpen(true)}>
                Nhân bản lịch tuần
              </MenuItem>
              <MenuItem bg="transparent" _hover={{ bg: t.hover }} icon={<Icon as={MdAttachMoney} />} onClick={() => setBulkOpen(true)}>
                Chỉnh sửa giá hàng loạt
              </MenuItem>
            </MenuList>
          </Menu>
          <Button h="38px" borderRadius="10px" bg={ACCENT} color="white" fontWeight="700" fontSize="13px"
            _hover={{ bg: "#ea580c" }} leftIcon={<Icon as={MdAdd} />}
            onClick={() => openAdd(dateKey ? { startTime: `${dateKey}T09:00`, endTime: `${dateKey}T11:00` } : {})}>
            Thêm suất chiếu
          </Button>
        </Flex>
      </Flex>

      {/* Chọn ngày + bộ lọc */}
      <Box bg={t.card} border="1px solid" borderColor={t.border} borderRadius="16px" p="14px" mb="14px">
        {typeof DayStrip === "function" ? (
          <DayStrip date={dateKey} onChange={setDateKey} counts={counts} allowAll={view === "table"} />
        ) : (
          <Text color="#ef4444" fontWeight="700">🚨 DayStrip import lỗi (không phải function)</Text>
        )}

        <Flex gap="10px" wrap="wrap" align="center" mt="14px" pt="14px" borderTop="1px solid" borderColor={t.border}>
          <Box position="relative" flex="1 1 220px" minW="200px">
            <Icon as={MdSearch} position="absolute" left="12px" top="50%" transform="translateY(-50%)" color={t.sub} />
            <Input {...field} pl="36px" placeholder="Tìm theo tên phim hoặc phòng"
              value={searchInput} onChange={(e) => setSearchInput(e.target.value)} />
          </Box>
          <Select {...field} w={{ base: "100%", sm: "190px" }} value={movieId} onChange={(e) => setMovieId(e.target.value)}>
            <option value="">Tất cả phim</option>
            {movies.map((m) => <option key={m.MovieId} value={m.MovieId}>{m.Title}</option>)}
          </Select>
          <Select {...field} w={{ base: "100%", sm: "160px" }} value={roomId} onChange={(e) => setRoomId(e.target.value)}>
            <option value="">Tất cả phòng</option>
            {rooms.map((r) => <option key={r.RoomId} value={r.RoomId}>{r.Name}</option>)}
          </Select>
          <Select {...field} w={{ base: "100%", sm: "160px" }} value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
            <option value="">Mọi trạng thái</option>
            <option value="Scheduled">Đã lên lịch</option>
            <option value="Cancelled">Đã hủy</option>
            <option value="Finished">Đã kết thúc</option>
          </Select>
          {hasFilter && (
            <Button size="sm" variant="ghost" color="#ef4444" leftIcon={<Icon as={MdClear} />} onClick={clearFilters}>
              Xóa lọc
            </Button>
          )}
          <ButtonGroup isAttached size="sm" ml="auto">
            <Button leftIcon={<Icon as={MdTimeline} />} variant={view === "timeline" ? "solid" : "outline"}
              bg={view === "timeline" ? ACCENT : "transparent"} color={view === "timeline" ? "white" : t.text}
              borderColor={t.border} _hover={{ bg: view === "timeline" ? ACCENT : t.hover }}
              onClick={() => { setView("timeline"); if (!dateKey) setDateKey(toDateKey(new Date())); }}>
              Lịch phòng
            </Button>
            <Button leftIcon={<Icon as={MdViewList} />} variant={view === "table" ? "solid" : "outline"}
              bg={view === "table" ? ACCENT : "transparent"} color={view === "table" ? "white" : t.text}
              borderColor={t.border} _hover={{ bg: view === "table" ? ACCENT : t.hover }}
              onClick={() => setView("table")}>
              Danh sách
            </Button>
          </ButtonGroup>
        </Flex>
      </Box>

      {/* Tóm tắt nhanh */}
      <SimpleGrid columns={{ base: 2, md: 5 }} spacing="10px" mb="14px">
        <Kpi t={t} label={dateKey ? "Suất trong ngày" : "Suất khớp bộ lọc"} value={dayList.length} />
        <Kpi t={t} label="Đang chiếu" value={kpi.live} color="#f97316" />
        <Kpi t={t} label="Sắp chiếu" value={kpi.upcoming} color="#3b82f6" />
        <Kpi t={t} label="Đã hủy" value={kpi.cancelled} color="#ef4444" />
        <Kpi t={t} label="Trùng giờ" value={kpi.clash} color={kpi.clash ? "#ef4444" : t.sub} />
      </SimpleGrid>

      {/* Nội dung chính */}
      <Box bg={t.card} border="1px solid" borderColor={t.border} borderRadius="16px" overflow="hidden">
        {view === "timeline" && dateKey ? (
          typeof TimelineView === "function" ? (
            <TimelineView
              rooms={visibleRooms} showtimes={dayList} dateKey={dateKey} conflicts={conflicts}
              getMovieTitle={getMovieTitle} selectedId={selected?.ShowtimeId}
              onSelect={select} onCreateAt={openAddAt}
            />
          ) : (
            <Text p="40px" color="#ef4444" fontWeight="700">🚨 TimelineView import lỗi</Text>
          )
        ) : (
          <>
            {typeof ShowtimeTable === "function" ? (
              <ShowtimeTable
                rows={dayList} conflicts={conflicts} getMovieTitle={getMovieTitle} getRoomName={getRoomName}
                selectedId={selected?.ShowtimeId} onSelect={select} onEdit={openEdit} onDelete={onDelete}
              />
            ) : (
              <Text p="40px" color="#ef4444" fontWeight="700">🚨 ShowtimeTable import lỗi</Text>
            )}
            {!localFiltering && typeof Pagination === "function" && (
              <Pagination page={page} totalPages={totalPages} goToPage={goToPage} shown={showtimes.length} total={total} />
            )}
          </>
        )}
      </Box>

      {typeof DetailDrawer === "function" ? (
        <DetailDrawer
          isOpen={drawerOpen && !!selected} onClose={closeDrawer} s={selected}
          conflict={selected ? conflicts.has(selected.ShowtimeId) : false}
          getMovieTitle={getMovieTitle} getRoomName={getRoomName}
          onEdit={(s) => { openEdit(s); }} onDuplicate={(s) => { closeDrawer(); duplicate(s); }} onDelete={onDelete}
        />
      ) : (
        <Text color="#ef4444">🚨 DetailDrawer import lỗi</Text>
      )}

      {typeof AddModal === "function" && (
        <AddModal isOpen={addOpen} onClose={() => setAddOpen(false)} value={newShowtime} onChange={setNewShowtime}
          onAdd={onAdd} isDark={isDark} movies={movies} rooms={rooms} isSubmitting={isSubmitting} />
      )}
      {typeof EditModal === "function" && (
        <EditModal isOpen={editOpen} onClose={() => setEditOpen(false)} value={editing} onChange={setEditing}
          onSave={onUpdate} isDark={isDark} movies={movies} rooms={rooms} isSubmitting={isSubmitting} />
      )}
      {typeof CloneWeekModal === "function" && (
        <CloneWeekModal isOpen={cloneOpen} onClose={() => setCloneOpen(false)} onClone={() => {}} isDark={isDark} />
      )}
      {typeof BulkEditPriceModal === "function" && (
        <BulkEditPriceModal isOpen={bulkOpen} onClose={() => setBulkOpen(false)} onApply={() => {}} isDark={isDark} />
      )}
    </Box>
  );
}