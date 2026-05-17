import { useEffect, useRef, useCallback } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { io } from 'socket.io-client';
import { addAnnouncementFromSocket } from '../store/slices/announcementSlice';
import { addMessageFromSocket } from '../store/slices/messageSlice';
import { toast } from 'react-toastify';

let socket = null;

const useSocket = () => {
  const { user, token } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const connectedRef = useRef(false);

  useEffect(() => {
    if (!token || !user || connectedRef.current) return;

    socket = io({
      auth: { token },
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
      transports: ['websocket', 'polling']
    });

    socket.on('connect', () => {
      connectedRef.current = true;
      socket.emit('join_user_room', user._id);
      console.log('Socket connected');
    });

    socket.on('connect_error', (err) => {
      console.error('Socket connection error:', err.message);
    });

    socket.on('disconnect', () => {
      connectedRef.current = false;
      console.log('Socket disconnected');
    });

    socket.on('new_announcement', (announcement) => {
      dispatch(addAnnouncementFromSocket(announcement));
      toast.info(`New announcement: ${announcement.title}`);
    });

    socket.on('new_message', (message) => {
      dispatch(addMessageFromSocket(message));
      if (message.receiver === user._id) {
        toast.info(`New message from ${message.sender?.name || 'someone'}`);
      }
    });

    socket.on('notification', (data) => {
      toast.info(data.message);
    });

    return () => {
      if (socket) {
        socket.disconnect();
        socket = null;
        connectedRef.current = false;
      }
    };
  }, [token, user, dispatch]);

  const joinSection = useCallback((sectionId) => {
    if (socket?.connected) {
      socket.emit('join_section', sectionId);
    }
  }, []);

  return { socket, joinSection };
};

export default useSocket;