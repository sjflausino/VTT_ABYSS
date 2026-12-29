import React, { useEffect, useState } from 'react';
import { Socket } from 'socket.io-client';
import { JournalCategory, JournalEntry, JournalEntryMetadata } from '../../../../types/journal';
import { uploadImage } from '../../../../utils/upload';

interface UseJournalFormParams {
  isCreating: boolean;
  createPresetCategory: JournalCategory;
  createPresetSceneId: string;
  activeSceneId: string;
  resolvedSceneFilterId: string;
  entryList: JournalEntry[];
  selectedEntry: JournalEntry | null;
  socket: Socket | null;
  upsertEntry: (entry: JournalEntry, socket?: Socket | null) => void;
  setIsCreating: (isCreating: boolean, presetCategory?: JournalCategory, presetSceneId?: string) => void;
  setIsEditing: (isEditing: boolean) => void;
}

export function useJournalForm({
  isCreating,
  createPresetCategory,
  createPresetSceneId,
  activeSceneId,
  resolvedSceneFilterId,
  entryList,
  selectedEntry,
  socket,
  upsertEntry,
  setIsCreating,
  setIsEditing,
}: UseJournalFormParams) {
  // Estados do formulário principal
  const [formTitle, setFormTitle] = useState('');
  const [formCategory, setFormCategory] = useState<JournalCategory>('handout');
  const [formSceneId, setFormSceneId] = useState<string>('');
  const [formContent, setFormContent] = useState('');
  const [formImageUrl, setFormImageUrl] = useState('');
  const [formDate, setFormDate] = useState('');
  const [formAuthor, setFormAuthor] = useState('');
  const [formVisible, setFormVisible] = useState(false);

  // Estados de metadados de NPC
  const [formNpcRole, setFormNpcRole] = useState('');
  const [formNpcHp, setFormNpcHp] = useState<number>(10);
  const [formNpcHpMax, setFormNpcHpMax] = useState<number>(10);
  const [formNpcSanLoss, setFormNpcSanLoss] = useState('0 / 0');
  const [formNpcCombat, setFormNpcCombat] = useState('');
  const [formNpcSkills, setFormNpcSkills] = useState('');
  const [formNpcAttitude, setFormNpcAttitude] = useState<'friendly' | 'neutral' | 'hostile' | 'unknown'>('neutral');

  // Estados de metadados de Item / Clue
  const [formItemType, setFormItemType] = useState<'clue' | 'artifact' | 'weapon' | 'key_item' | 'document'>('clue');
  const [formFoundLocation, setFormFoundLocation] = useState('');
  const [formMechanicalEffect, setFormMechanicalEffect] = useState('');

  // Quando `isCreating` é acionado externamente (ex.: botão da LeftSidebar), sincroniza os presets no formulário
  useEffect(() => {
    if (isCreating) {
      setFormTitle('');
      setFormCategory(createPresetCategory || 'handout');
      setFormSceneId(createPresetSceneId || activeSceneId || '');
      setFormContent('');
      setFormImageUrl('');
      setFormDate('1925');
      setFormAuthor('');
      setFormVisible(false);
      setFormNpcRole('');
      setFormNpcHp(10);
      setFormNpcHpMax(10);
      setFormNpcSanLoss('0 / 0');
      setFormNpcCombat('Briga 35% (1D3)');
      setFormNpcSkills('Escutar 40%, Psicologia 35%');
      setFormNpcAttitude('neutral');
      setFormItemType(createPresetCategory === 'item' ? 'key_item' : 'clue');
      setFormFoundLocation('');
      setFormMechanicalEffect('');
    }
  }, [isCreating, createPresetCategory, createPresetSceneId, activeSceneId]);

  // Inicia formulário de criação com categoria específica
  const handleStartCreate = (presetCat: JournalCategory = 'handout') => {
    const defaultScene =
      resolvedSceneFilterId !== 'all' ? resolvedSceneFilterId : activeSceneId || '';
    setIsCreating(true, presetCat, defaultScene);
  };

  // Inicia formulário de edição
  const handleStartEdit = (entry: JournalEntry) => {
    setFormTitle(entry.title);
    setFormCategory(entry.category);
    setFormSceneId(entry.sceneId || '');
    setFormContent(entry.content);
    setFormImageUrl(entry.imageUrl ?? '');
    setFormDate(entry.date ?? '');
    setFormAuthor(entry.author ?? '');
    setFormVisible(entry.visibleToPlayers);

    const meta = entry.metadata || {};
    setFormNpcRole(meta.role || entry.author || '');
    setFormNpcHp(meta.hp ?? 10);
    setFormNpcHpMax(meta.hpMax ?? meta.hp ?? 10);
    setFormNpcSanLoss(meta.sanityLoss || '0 / 0');
    setFormNpcCombat(meta.combatStats || '');
    setFormNpcSkills(meta.skills || '');
    setFormNpcAttitude(meta.attitude || 'neutral');

    setFormItemType(meta.itemType || 'clue');
    setFormFoundLocation(meta.foundLocation || entry.author || '');
    setFormMechanicalEffect(meta.mechanicalEffect || '');

    setIsEditing(true);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const url = await uploadImage(file);
      setFormImageUrl(url);
    } catch (err) {
      console.error('[JOURNAL UPLOAD] Erro:', err);
    }
  };

  const handleSaveForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim()) return;

    let finalImageUrl = formImageUrl.trim() || undefined;
    if (finalImageUrl && finalImageUrl.startsWith('data:')) {
      finalImageUrl = await uploadImage(finalImageUrl);
    }

    const metadata: JournalEntryMetadata = {};
    let derivedAuthor = formAuthor.trim();

    if (formCategory === 'npc') {
      metadata.role = formNpcRole.trim() || 'Habitante Local';
      metadata.hp = formNpcHp;
      metadata.hpMax = formNpcHpMax;
      metadata.sanityLoss = formNpcSanLoss.trim() || '0 / 0';
      metadata.combatStats = formNpcCombat.trim();
      metadata.skills = formNpcSkills.trim();
      metadata.attitude = formNpcAttitude;
      if (!derivedAuthor) derivedAuthor = metadata.role;
    } else if (formCategory === 'item' || formCategory === 'clue') {
      metadata.itemType = formItemType;
      metadata.foundLocation = formFoundLocation.trim();
      metadata.mechanicalEffect = formMechanicalEffect.trim();
      if (!derivedAuthor && metadata.foundLocation) derivedAuthor = metadata.foundLocation;
    }

    const entryToSave: JournalEntry = {
      id: isCreating ? `journal-${crypto.randomUUID().slice(0, 8)}` : (selectedEntry?.id ?? `journal-${Date.now()}`),
      sceneId: formSceneId,
      title: formTitle.trim(),
      category: formCategory,
      content: formContent.trim(),
      imageUrl: finalImageUrl,
      visibleToPlayers: formVisible,
      date: formDate.trim() || undefined,
      author: derivedAuthor || undefined,
      metadata,
      sortOrder: isCreating ? entryList.length : selectedEntry?.sortOrder,
      createdAt: isCreating ? Date.now() : (selectedEntry?.createdAt ?? Date.now()),
      updatedAt: Date.now(),
    };

    upsertEntry(entryToSave, socket);
    setIsCreating(false);
    setIsEditing(false);
  };

  return {
    formTitle,
    setFormTitle,
    formCategory,
    setFormCategory,
    formSceneId,
    setFormSceneId,
    formContent,
    setFormContent,
    formImageUrl,
    setFormImageUrl,
    formDate,
    setFormDate,
    formAuthor,
    setFormAuthor,
    formVisible,
    setFormVisible,
    formNpcRole,
    setFormNpcRole,
    formNpcHp,
    setFormNpcHp,
    formNpcHpMax,
    setFormNpcHpMax,
    formNpcSanLoss,
    setFormNpcSanLoss,
    formNpcCombat,
    setFormNpcCombat,
    formNpcSkills,
    setFormNpcSkills,
    formNpcAttitude,
    setFormNpcAttitude,
    formItemType,
    setFormItemType,
    formFoundLocation,
    setFormFoundLocation,
    formMechanicalEffect,
    setFormMechanicalEffect,
    handleStartCreate,
    handleStartEdit,
    handleFileUpload,
    handleSaveForm,
  };
}

export type JournalFormState = ReturnType<typeof useJournalForm>;
