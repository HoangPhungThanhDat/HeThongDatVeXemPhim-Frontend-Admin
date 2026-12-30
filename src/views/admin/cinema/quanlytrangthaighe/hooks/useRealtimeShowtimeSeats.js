
import { useEffect, useState, useCallback, useRef } from 'react';
import { socket, connectSocket } from 'api/client/socketClient';

/**
 * Lắng nghe realtime trạng thái ghế của 1 suất chiếu.
 * @param {string|number|null} showtimeId
 * @param {function} onSeatEvent (eventName, payload) => void
 */
export function useRealtimeShowtimeSeats(showtimeId, onSeatEvent) {
  const [isConnected, setIsConnected] = useState(false);
  const onSeatEventRef = useRef(onSeatEvent);

  // Giữ ref luôn mới nhất để không phải re-subscribe khi callback đổi
  useEffect(() => {
    onSeatEventRef.current = onSeatEvent;
  }, [onSeatEvent]);

  const getToken = useCallback(() => {
    return (
      localStorage.getItem('access_token') ||
      localStorage.getItem('token') ||
      null
    );
  }, []);

  useEffect(() => {
    if (!showtimeId) return;

    const token = getToken();
    if (!token) {
      console.warn('⚠️ [Realtime Seats] Không có token');
      return;
    }

    connectSocket(token);

    const room = `showtime:${showtimeId}`;

    const onConnect = () => {
      console.log(`✅ [Realtime Seats] Connected, join ${room}`);
      setIsConnected(true);
      socket.emit('join:showtime', showtimeId);
    };

    const onDisconnect = () => {
      console.log('❌ [Realtime Seats] Disconnected');
      setIsConnected(false);
    };

    const onConnectError = (err) => {
      console.error('❌ [Realtime Seats] Socket error:', err.message);
    };

    const handleSeatLocked = (payload) => {
      console.log('🔒 [Realtime Seats] seat:locked', payload);
      onSeatEventRef.current?.('seat:locked', payload);
    };

    const handleSeatUnlocked = (payload) => {
      console.log('🔓 [Realtime Seats] seat:unlocked', payload);
      onSeatEventRef.current?.('seat:unlocked', payload);
    };

    const handleSeatBooked = (payload) => {
      console.log('🎟️ [Realtime Seats] seat:booked', payload);
      onSeatEventRef.current?.('seat:booked', payload);
    };

    const handleOrderPaid = (payload) => {
      console.log('💰 [Realtime Seats] order:paid', payload);
      onSeatEventRef.current?.('order:paid', payload);
    };

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('connect_error', onConnectError);
    socket.on('seat:locked', handleSeatLocked);
    socket.on('seat:unlocked', handleSeatUnlocked);
    socket.on('seat:booked', handleSeatBooked);
    socket.on('order:paid', handleOrderPaid);

    if (socket.connected) onConnect();

    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('connect_error', onConnectError);
      socket.off('seat:locked', handleSeatLocked);
      socket.off('seat:unlocked', handleSeatUnlocked);
      socket.off('seat:booked', handleSeatBooked);
      socket.off('order:paid', handleOrderPaid);
      socket.emit('leave:showtime', showtimeId);
      console.log(`👋 [Realtime Seats] Left ${room}`);
    };
  }, [showtimeId, getToken]);

  return { isConnected };
}