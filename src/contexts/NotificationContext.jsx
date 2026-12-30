
import React, {
  createContext, useContext, useCallback, useState, useRef,
} from 'react';
import {
  useToast, Button, Box, useDisclosure,
  Modal, ModalOverlay, ModalContent, ModalBody, ModalCloseButton,
} from '@chakra-ui/react';
import { useRealtimeAdminOrders } from '../hooks/useRealtimeAdminOrders';

const NotificationContext = createContext(null);

export function NotificationProvider({ children }) {
  const toast = useToast();
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifications, setNotifications] = useState([]);
  const [soundEnabled, setSoundEnabled] = useState(true);   // bật/tắt âm thanh
  const [soundUnlocked, setSoundUnlocked] = useState(false); // đã mở khóa AudioContext chưa
  const audioCtxRef = useRef(null);
  const { isOpen, onOpen, onClose } = useDisclosure();

  const getAudioContext = useCallback(() => {
    if (!audioCtxRef.current) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) {
        console.warn('🔇 Trình duyệt không hỗ trợ Web Audio API');
        return null;
      }
      audioCtxRef.current = new Ctx();
    }
    return audioCtxRef.current;
  }, []);

  // Phát một nốt êm tai: sine + triangle hòa âm, đường bao mượt
  const playTone = useCallback((frequency, startAt, duration, peak = 0.35) => {
    const ctx = getAudioContext();
    if (!ctx) return;

    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();

    oscillator.type = 'sine';
    oscillator.frequency.value = frequency;

    const t0 = ctx.currentTime + startAt;
    // Đường bao mềm: tăng chậm, giữ, giảm chậm — tránh chói và tiếng tách
    gainNode.gain.setValueAtTime(0.0001, t0);
    gainNode.gain.exponentialRampToValueAtTime(peak, t0 + 0.03);
    gainNode.gain.setValueAtTime(peak, t0 + duration - 0.08);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);

    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);

    oscillator.start(t0);
    oscillator.stop(t0 + duration + 0.05);
  }, [getAudioContext]);

  // Tiếng "ding-dong" nhẹ nhàng: hai nốt cách nhau một quãng, âm lượng vừa phải
  const playNotificationSound = useCallback(() => {
    if (!soundUnlocked || !soundEnabled) return;

    const ctx = getAudioContext();
    if (!ctx) return;

    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    const now = ctx.currentTime;

    const playNote = (freq, offset, dur, peak = 0.3) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;

      const t0 = now + offset;
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(peak, t0 + 0.04);
      gain.gain.setValueAtTime(peak, t0 + dur - 0.1);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + dur + 0.05);
    };

    // Nốt 1: 660 Hz (mi), nốt 2: 880 Hz (la) — quãng 4, nghe dịu
    playNote(660, 0, 0.35, 0.28);
    playNote(880, 0.22, 0.45, 0.25);
  }, [getAudioContext, soundUnlocked, soundEnabled]);

  // Mở khóa AudioContext (phải gọi trong onClick)
  const unlockSound = useCallback(() => {
    const ctx = getAudioContext();
    if (!ctx) {
      toast({
        title: 'Không hỗ trợ âm thanh',
        description: 'Trình duyệt không hỗ trợ Web Audio API.',
        status: 'error',
        duration: 5000,
        isClosable: true,
        position: 'top-right',
      });
      return;
    }

    const resumePromise = ctx.resume();
    if (resumePromise !== undefined) {
      resumePromise
        .then(() => {
          setSoundUnlocked(true);
          setSoundEnabled(true);
          onClose();
          // Phát thử nhẹ để xác nhận
          playNotificationSound();
          toast({
            title: '🔔 Đã bật âm thanh',
            description: 'Bạn sẽ nghe tiếng báo khi có đơn hàng mới.',
            status: 'success',
            duration: 3000,
            isClosable: true,
            position: 'top-right',
          });
        })
        .catch((e) => {
          console.warn('🔇 Không thể mở khóa âm thanh:', e.name, e.message);
          toast({
            title: 'Không thể bật âm thanh',
            description: `${e.name}: ${e.message}`,
            status: 'error',
            duration: 6000,
            isClosable: true,
            position: 'top-right',
          });
        });
    } else {
      setSoundUnlocked(true);
      setSoundEnabled(true);
      onClose();
    }
  }, [getAudioContext, onClose, toast, playNotificationSound]);

  // Bật/tắt âm thanh (dùng cho nút trên navbar)
  const toggleSound = useCallback(() => {
    // Nếu chưa mở khóa thì mở khóa trước (cần user gesture)
    if (!soundUnlocked) {
      unlockSound();
      return;
    }
    setSoundEnabled((prev) => {
      const next = !prev;
      toast({
        title: next ? '🔊 Đã bật âm thanh' : '🔇 Đã tắt âm thanh',
        status: next ? 'success' : 'info',
        duration: 2000,
        isClosable: false,
        position: 'top-right',
      });
      return next;
    });
  }, [soundUnlocked, unlockSound, toast]);

  const handleNewOrder = useCallback((order) => {
    setUnreadCount((c) => c + 1);
    setNotifications((prev) => [
      { ...order, receivedAt: new Date().toISOString(), isRead: false },
      ...prev,
    ].slice(0, 20));

    playNotificationSound();

    toast({
      title: '🔔 Có đơn hàng mới!',
      description: `Đơn #${order.OrderId} · ${Number(order.TotalAmount || 0).toLocaleString('vi-VN')}đ${order.SeatCount ? ` · ${order.SeatCount} vé` : ''}`,
      status: 'info',
      duration: 10000,
      isClosable: true,
      position: 'top-right',
    });
  }, [toast, playNotificationSound]);

  const { isConnected, newOrders } = useRealtimeAdminOrders(handleNewOrder);

  const clearUnread = useCallback(() => {
    setUnreadCount(0);
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  }, []);

  return (
    <NotificationContext.Provider
      value={{
        isConnected,
        unreadCount,
        notifications,
        newOrders,
        clearUnread,
        soundEnabled,
        soundUnlocked,
        toggleSound,
        unlockSound,
      }}
    >
      {children}

      {/* Nút nổi khi chưa mở khóa âm thanh */}
      {!soundUnlocked && (
        <Box position="fixed" bottom="24px" right="24px" zIndex={9999}>
          <Button
            colorScheme="orange"
            size="md"
            borderRadius="full"
            boxShadow="lg"
            onClick={onOpen}
          >
            🔔 Bật thông báo âm thanh
          </Button>
        </Box>
      )}

      <Modal isOpen={isOpen} onClose={onClose} isCentered size="sm">
        <ModalOverlay />
        <ModalContent borderRadius="xl">
          <ModalCloseButton />
          <ModalBody py={8} textAlign="center">
            <Box fontSize="4xl" mb={3}>🔔</Box>
            <Box fontWeight="bold" fontSize="lg" mb={2}>
              Bật thông báo âm thanh
            </Box>
            <Box color="gray.600" fontSize="sm" mb={5}>
              Trình duyệt chặn âm thanh tự động cho đến khi bạn tương tác.
              Nhấp nút bên dưới để bật tiếng báo khi có đơn hàng mới.
            </Box>
            <Button colorScheme="orange" width="full" onClick={unlockSound}>
              Bật âm thanh ngay
            </Button>
          </ModalBody>
        </ModalContent>
      </Modal>
    </NotificationContext.Provider>
  );
}

export const useNotification = () => {
  const ctx = useContext(NotificationContext);
  if (!ctx) {
    throw new Error('useNotification phải dùng trong NotificationProvider');
  }
  return ctx;
};