
import { useEffect, useState, useCallback } from 'react';
import { socket, connectSocket } from '../api/client/socketClient';

export function useRealtimeAdminOrders(onNewOrder) {
  const [newOrders, setNewOrders] = useState([]);
  const [isConnected, setIsConnected] = useState(false);

  const getToken = useCallback(() => {
    return (
      localStorage.getItem('access_token') ||
      localStorage.getItem('token') ||
      null
    );
  }, []);

  useEffect(() => {
    const token = getToken();
    if (!token) {
      console.warn('⚠️ [Admin Orders] Không có token');
      return;
    }

    connectSocket(token);

    const onConnect = () => {
      console.log('✅ [Admin Orders] Socket connected');
      setIsConnected(true);
      socket.emit('join:admin-orders');
    };

    const onDisconnect = () => {
      console.log('❌ [Admin Orders] Socket disconnected');
      setIsConnected(false);
    };

    const onConnectError = (err) => {
      console.error('❌ [Admin Orders] Socket error:', err.message);
    };

    const onOrderCreated = (payload) => {
      console.log('💰 [Admin Orders] New order:', payload);
      setNewOrders((prev) => [payload, ...prev]);
      if (typeof onNewOrder === 'function') {
        onNewOrder(payload);
      }
    };

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('connect_error', onConnectError);
    socket.on('order:created', onOrderCreated);

    if (socket.connected) onConnect();

    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('connect_error', onConnectError);
      socket.off('order:created', onOrderCreated);
      socket.emit('leave:admin-orders');
    };
  }, [getToken, onNewOrder]);

  return { isConnected, newOrders };
}