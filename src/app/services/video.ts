export const generateRoomId = () => {
  return `room-${Math.random().toString(36).substring(2, 10)}-${Date.now()}`;
};
