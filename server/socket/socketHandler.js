module.exports = (io) => {
  io.on('connection', (socket) => {
    console.log('New client connected:', socket.id);

    socket.on('join_section', (sectionId) => {
      socket.join(sectionId);
      console.log(`Socket ${socket.id} joined section ${sectionId}`);
    });

    socket.on('join_user_room', (userId) => {
      socket.join(userId);
    });

    socket.on('send_notification', (data) => {
      io.to(data.receiverId).emit('notification', data);
    });

    socket.on('disconnect', () => {
      console.log('Client disconnected:', socket.id);
    });
  });
};