import { useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import { useGameStore } from '../store/gameStore';
import { useChatStore } from '../store/chatStore';
import { useBoardStore } from '../store/boardStore';
import { useInvestigationStore, InvestigationNote } from '../store/investigationStore';
import { useJournalStore } from '../store/journalStore';
import { useAuthStore } from '../store/authStore';
import { useWorldStore } from '../store/worldStore';
import { Investigator, ChatMessage, TokenData, JournalEntry, User } from '../types';
import { API_URL } from '../utils/api';

export function useSocketSync(options?: { onInvestigatorDeleted?: (id: string) => void }) {
  const onInvestigatorDeletedRef = useRef(options?.onInvestigatorDeleted);
  onInvestigatorDeletedRef.current = options?.onInvestigatorDeleted;

  const { setSocket, setConnected, setInvestigators, upsertInvestigator } = useGameStore();
  const { addMessage, setMessages } = useChatStore();
  const { setTokens, updateTokenPosition } = useBoardStore();
  const { setNotes, addNote, removeNote } = useInvestigationStore();

  useEffect(() => {
    const newSocket = io(API_URL);

    newSocket.on('connect', () => setConnected(true));
    newSocket.on('disconnect', () => setConnected(false));

    newSocket.on(
      'state:init',
      (data: {
        investigators?: Investigator[];
        messages?: ChatMessage[];
        tokens?: TokenData[];
        notes?: InvestigationNote[];
        journalEntries?: JournalEntry[];
        users?: User[];
        scenes?: any[];
        activeSceneId?: string;
        worlds?: any[];
        activeWorld?: any;
      }) => {
        if (data.investigators) setInvestigators(data.investigators);
        if (data.messages) setMessages(data.messages);
        if (data.tokens) setTokens(data.tokens);
        if (data.notes) setNotes(data.notes);
        if (data.journalEntries) useJournalStore.getState().setEntries(data.journalEntries);
        if (data.users) useAuthStore.getState().setUsers(data.users);
        if (data.scenes?.length) useBoardStore.getState().setScenes(data.scenes);
        if (data.activeSceneId) useBoardStore.getState().setActiveSceneId(data.activeSceneId);
        if (data.worlds) useWorldStore.getState().setWorlds(data.worlds, data.activeWorld);
      }
    );

    newSocket.on('worlds:updated', (data: { worlds: any[]; activeWorld: any }) => {
      useWorldStore.getState().setWorlds(data.worlds, data.activeWorld);
    });

    newSocket.on('users:updated', (users: User[]) => {
      useAuthStore.getState().setUsers(users);
    });

    newSocket.on('chat:message', (msg: ChatMessage) => addMessage(msg));

    newSocket.on('user:registered', (u: User) => {
      useAuthStore.getState().handleUserRegistered(u);
    });

    newSocket.on('user:assigned', (data: { userId: string; investigatorId: string | null }) => {
      useAuthStore.getState().handleUserAssigned(data);
    });

    newSocket.on('journal:upserted', (entry: JournalEntry) => {
      useJournalStore.getState().handleRemoteUpsert(entry);
    });

    newSocket.on('journal:deleted', (id: string) => {
      useJournalStore.getState().handleRemoteDelete(id);
    });

    newSocket.on('journal:visibilityToggled', (data: { id: string; visibleToPlayers: boolean }) => {
      useJournalStore.getState().handleRemoteVisibilityToggled(data);
    });

    newSocket.on('journal:reordered', (orderedIds: string[]) => {
      useJournalStore.getState().handleRemoteReordered(orderedIds);
    });

    newSocket.on('board:tokenMoved', (data: { id: string; investigatorId?: string; x: number; y: number; sceneId?: string }) => {
      updateTokenPosition(data.id, data.x, data.y, data.investigatorId, data.sceneId);
    });

    newSocket.on('board:tokenRemoved', (tokenId: string) => {
      useBoardStore.getState().removeToken(tokenId);
    });

    newSocket.on('scene:selected', (sceneId: string) => {
      useBoardStore.getState().setActiveSceneId(sceneId);
    });

    newSocket.on('scene:upserted', (scene: any) => {
      useBoardStore.getState().upsertScene(scene);
    });

    newSocket.on('scene:visibilityToggled', (data: { id: string; visibleToPlayers: boolean }) => {
      useBoardStore.getState().toggleSceneVisibility(data.id, data.visibleToPlayers);
    });

    newSocket.on('scene:deleted', (sceneId: string) => {
      useBoardStore.getState().deleteScene(sceneId);
    });

    newSocket.on('scenes:reordered', (orderedIds: string[]) => {
      useBoardStore.getState().reorderScenes(orderedIds);
    });

    newSocket.on('investigators:reordered', (orderedIds: string[]) => {
      useGameStore.getState().reorderInvestigators(orderedIds);
    });

    newSocket.on('investigator:updated', (inv: Investigator) => {
      upsertInvestigator(inv);
    });

    newSocket.on('investigator:deleted', (invId: string) => {
      useGameStore.getState().removeInvestigator(invId);
      onInvestigatorDeletedRef.current?.(invId);
    });

    newSocket.on('note:upserted', (note: InvestigationNote) => {
      addNote(note);
    });

    newSocket.on('note:deleted', (noteId: string) => {
      removeNote(noteId);
    });

    setSocket(newSocket);
    return () => {
      newSocket.close();
    };
  }, [
    setSocket,
    setConnected,
    setInvestigators,
    upsertInvestigator,
    addMessage,
    setMessages,
    setTokens,
    updateTokenPosition,
    setNotes,
    addNote,
    removeNote,
  ]);
}
