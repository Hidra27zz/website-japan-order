import fs from 'fs';
import path from 'path';
import type { ChatRoom, Message } from '@/types';

interface ChatLocalStore {
  rooms: ChatRoom[];
  messages: Message[];
}

const CHAT_FILE_PATH = path.join(process.cwd(), 'data', 'chat.json');

function readChatStore(): ChatLocalStore {
  try {
    if (fs.existsSync(CHAT_FILE_PATH)) {
      const raw = fs.readFileSync(CHAT_FILE_PATH, 'utf-8');
      const parsed = JSON.parse(raw) as Partial<ChatLocalStore>;
      return {
        rooms: Array.isArray(parsed.rooms) ? parsed.rooms : [],
        messages: Array.isArray(parsed.messages) ? parsed.messages : [],
      };
    }
  } catch {
    // Ignore read errors
  }
  return { rooms: [], messages: [] };
}

function writeChatStore(store: ChatLocalStore): void {
  try {
    const dir = path.dirname(CHAT_FILE_PATH);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(CHAT_FILE_PATH, JSON.stringify(store, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error writing local chat store:', err);
  }
}

export function getLocalChatRooms(): ChatRoom[] {
  const store = readChatStore();
  return store.rooms
    .filter((r) => !r.is_archived)
    .sort((a, b) => new Date(b.last_message_at).getTime() - new Date(a.last_message_at).getTime());
}

export function getLocalChatHistory(params: { token?: string | null; roomId?: string | null }): {
  room_id: string | null;
  messages: Message[];
} {
  const store = readChatStore();
  let room: ChatRoom | undefined;

  if (params.roomId) {
    room = store.rooms.find((r) => r.id === params.roomId);
  } else if (params.token) {
    room = store.rooms.find((r) => r.guest_token === params.token);
  }

  if (!room) {
    return { room_id: null, messages: [] };
  }

  const messages = store.messages
    .filter((m) => m.room_id === room!.id)
    .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())
    .slice(-100);

  return { room_id: room.id, messages };
}

export function appendLocalChatMessage(params: {
  guest_token?: string;
  room_id?: string;
  sender_type: 'guest' | 'admin';
  sender_name?: string;
  content: string;
}): { room_id: string; message: Message } {
  const store = readChatStore();
  const now = new Date().toISOString();

  let room: ChatRoom | undefined;
  if (params.room_id) {
    room = store.rooms.find((r) => r.id === params.room_id);
  }
  if (!room && params.guest_token) {
    room = store.rooms.find((r) => r.guest_token === params.guest_token);
  }

  if (!room) {
    room = {
      id: params.room_id || `room-${crypto.randomUUID().slice(0, 8)}`,
      guest_token: params.guest_token || `guest-${crypto.randomUUID().slice(0, 8)}`,
      guest_name: params.sender_name || 'Khách vãng lai',
      customer_id: null,
      last_message_at: now,
      unread_for_admin: params.sender_type === 'guest' ? 1 : 0,
      unread_for_guest: params.sender_type === 'admin' ? 1 : 0,
      is_archived: false,
      created_at: now,
    };
    store.rooms.unshift(room);
  } else {
    room.last_message_at = now;
    room.is_archived = false;
    if (params.sender_type === 'guest') {
      room.unread_for_admin = (room.unread_for_admin || 0) + 1;
      if (params.sender_name) {
        room.guest_name = params.sender_name;
      }
    } else {
      room.unread_for_guest = (room.unread_for_guest || 0) + 1;
      room.unread_for_admin = 0;
    }
  }

  const message: Message = {
    id: crypto.randomUUID(),
    room_id: room.id,
    sender_type: params.sender_type,
    sender_name: params.sender_name || (params.sender_type === 'admin' ? 'Admin Shop' : room.guest_name),
    content: params.content,
    is_read: false,
    created_at: now,
  };

  store.messages.push(message);
  writeChatStore(store);

  return { room_id: room.id, message };
}

export function markLocalChatRoomRead(roomId: string): void {
  const store = readChatStore();
  const room = store.rooms.find((r) => r.id === roomId);
  if (room) {
    room.unread_for_admin = 0;
    store.messages.forEach((m) => {
      if (m.room_id === roomId && m.sender_type === 'guest') {
        m.is_read = true;
      }
    });
    writeChatStore(store);
  }
}

export function archiveLocalChatRoom(roomId: string): void {
  const store = readChatStore();
  const room = store.rooms.find((r) => r.id === roomId);
  if (room) {
    room.is_archived = true;
    writeChatStore(store);
  }
}
