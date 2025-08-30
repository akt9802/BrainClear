import { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { roomsAPI } from '../services/api';

const RoomContext = createContext();

export const useRoom = () => {
  const context = useContext(RoomContext);
  if (!context) {
    throw new Error('useRoom must be used within a RoomProvider');
  }
  return context;
};

export const RoomProvider = ({ children }) => {
  const { user, isAuthenticated } = useAuth();
  const [rooms, setRooms] = useState([]);
  const [currentRoom, setCurrentRoom] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Load user's rooms when authenticated
  useEffect(() => {
    if (isAuthenticated) {
      loadUserRooms();
    }
  }, [isAuthenticated]);

  const loadUserRooms = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await roomsAPI.getUserRooms();
      setRooms(response.data.data.rooms);
    } catch (error) {
      console.error('Error loading rooms:', error);
      setError('Failed to load rooms');
    } finally {
      setLoading(false);
    }
  };

  const createRoom = async (roomData) => {
    try {
      setLoading(true);
      setError(null);
      const response = await roomsAPI.createRoom(roomData);
      const newRoom = response.data.data.room;
      setRooms(prev => [newRoom, ...prev]);
      return { success: true, room: newRoom };
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to create room';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  const joinRoom = async (inviteCode) => {
    try {
      setLoading(true);
      setError(null);
      const response = await roomsAPI.joinRoom(inviteCode);
      const joinedRoom = response.data.data.room;
      
      // Check if room already exists in user's rooms
      const existingRoomIndex = rooms.findIndex(room => room._id === joinedRoom._id);
      if (existingRoomIndex === -1) {
        setRooms(prev => [joinedRoom, ...prev]);
      }
      
      return { success: true, room: joinedRoom };
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to join room';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  const leaveRoom = async (roomId) => {
    try {
      setLoading(true);
      setError(null);
      await roomsAPI.leaveRoom(roomId);
      
      // Remove room from user's rooms
      setRooms(prev => prev.filter(room => room._id !== roomId));
      
      // If current room is the one being left, clear it
      if (currentRoom && currentRoom._id === roomId) {
        setCurrentRoom(null);
      }
      
      return { success: true };
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to leave room';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  const deleteRoom = async (roomId) => {
    try {
      setLoading(true);
      setError(null);
      await roomsAPI.deleteRoom(roomId);
      
      // Remove room from user's rooms
      setRooms(prev => prev.filter(room => room._id !== roomId));
      
      // If current room is the one being deleted, clear it
      if (currentRoom && currentRoom._id === roomId) {
        setCurrentRoom(null);
      }
      
      return { success: true };
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to delete room';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  const updateRoom = async (roomId, updates) => {
    try {
      setLoading(true);
      setError(null);
      const response = await roomsAPI.updateRoom(roomId, updates);
      const updatedRoom = response.data.data.room;
      
      // Update room in the list
      setRooms(prev => prev.map(room => 
        room._id === roomId ? updatedRoom : room
      ));
      
      // Update current room if it's the one being updated
      if (currentRoom && currentRoom._id === roomId) {
        setCurrentRoom(updatedRoom);
      }
      
      return { success: true, room: updatedRoom };
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to update room';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  const getRoomInvite = async (roomId) => {
    try {
      setError(null);
      const response = await roomsAPI.getRoomInvite(roomId);
      return { success: true, data: response.data.data };
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to get invite link';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    }
  };

  const regenerateInvite = async (roomId) => {
    try {
      setError(null);
      const response = await roomsAPI.regenerateInvite(roomId);
      return { success: true, data: response.data.data };
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to regenerate invite';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    }
  };

  const removeMember = async (roomId, userId) => {
    try {
      setLoading(true);
      setError(null);
      await roomsAPI.removeMember(roomId, userId);
      
      // Reload the current room to get updated member list
      if (currentRoom && currentRoom._id === roomId) {
        const response = await roomsAPI.getRoom(roomId);
        setCurrentRoom(response.data.data.room);
      }
      
      return { success: true };
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to remove member';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  const promoteMember = async (roomId, userId) => {
    try {
      setLoading(true);
      setError(null);
      await roomsAPI.promoteMember(roomId, userId);
      
      // Reload the current room to get updated member list
      if (currentRoom && currentRoom._id === roomId) {
        const response = await roomsAPI.getRoom(roomId);
        setCurrentRoom(response.data.data.room);
      }
      
      return { success: true };
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to promote member';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  const selectRoom = async (roomId) => {
    try {
      setLoading(true);
      setError(null);
      const response = await roomsAPI.getRoom(roomId);
      const roomData = response.data.data;
      setCurrentRoom(roomData.room);
      return { success: true, room: roomData.room, userRole: roomData.userRole };
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to load room';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  const clearError = () => {
    setError(null);
  };

  const value = {
    rooms,
    currentRoom,
    loading,
    error,
    createRoom,
    joinRoom,
    leaveRoom,
    deleteRoom,
    updateRoom,
    getRoomInvite,
    regenerateInvite,
    removeMember,
    promoteMember,
    selectRoom,
    loadUserRooms,
    clearError
  };

  return (
    <RoomContext.Provider value={value}>
      {children}
    </RoomContext.Provider>
  );
};
