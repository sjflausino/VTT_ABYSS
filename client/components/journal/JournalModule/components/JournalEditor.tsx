import React from 'react';
import { JournalCategory, JournalEntry } from '../../../../types/journal';
import { Scene } from '../../../../types';
import { JournalFormState } from '../hooks/useJournalForm';
import NpcFields from '../fields/NpcFields';
import ItemClueFields from '../fields/ItemClueFields';

interface JournalEditorProps {
  form: JournalFormState;
  scenes: Scene[];
  isCreating: boolean;
  selectedEntry: JournalEntry | null;
  onCancel: () => void;
}

const JournalEditor: React.FC<JournalEditorProps> = ({ form, scenes, isCreating, selectedEntry, onCancel }) => {
  const {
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
    handleFileUpload,
    handleSaveForm,
  } = form;

  return (
    <form onSubmit={handleSaveForm} className="max-w-3xl w-full mx-auto flex flex-col gap-5">
      <div className="flex items-center justify-between border-b border-[#1e2723] pb-3">
        <div className="flex items-center gap-2">
          <span className="text-xl">
            {formCategory === 'npc' ? '👤' : formCategory === 'item' || formCategory === 'clue' ? '🔍' : '📜'}
          </span>
          <h2 className="text-lg font-serif text-[#d0d8d2]">
            {isCreating
              ? formCategory === 'npc'
                ? 'Criar Novo NPC Associado à Cena'
                : formCategory === 'item' || formCategory === 'clue'
                ? 'Criar Novo Item / Clue Associado à Cena'
                : 'Novo Arquivo / Handout'
              : `Editar: ${selectedEntry?.title}`}
          </h2>
        </div>
        <button
          type="button"
          onClick={onCancel}
          className="text-xs text-[#8a9990] hover:text-[#d0d8d2]"
        >
          Cancelar
        </button>
      </div>

      {/* Linha 1: Tipo de Registro e Cena Associada */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="flex flex-col gap-1.5">
          <label className="text-xs uppercase tracking-wider text-[#8a9990] font-semibold">
            Tipo de Registro *
          </label>
          <select
            value={formCategory}
            onChange={(e) => setFormCategory(e.target.value as JournalCategory)}
            className="bg-[#121615] border border-[#202924] rounded-lg p-2.5 text-sm text-[#d0d8d2] focus:outline-none focus:border-[#86a68f]"
          >
            <option value="npc">👤 NPC / Personagem Não-Jogador</option>
            <option value="clue">🔍 Pista / Evidência (Clue)</option>
            <option value="item">🗝️ Item / Objeto / Artefato</option>
            <option value="handout">📜 Handout / Documento</option>
            <option value="letter">✉️ Carta / Correspondência</option>
            <option value="newspaper">📰 Artigo de Jornal</option>
            <option value="photo">📷 Fotografia / Imagem</option>
            <option value="book">📖 Livro / Tomo Oculto</option>
            <option value="report">📋 Relatório Oficial</option>
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-xs uppercase tracking-wider text-[#86a68f] font-semibold">
            🗺️ Cena Associada (Scene)
          </label>
          <select
            value={formSceneId}
            onChange={(e) => setFormSceneId(e.target.value)}
            className="bg-[#121615] border border-[#2b4234] rounded-lg p-2.5 text-sm text-[#d0d8d2] focus:outline-none focus:border-[#86a68f]"
          >
            <option value="">🌐 Geral (Todas as Cenas)</option>
            {scenes.map((sc) => (
              <option key={sc.id} value={sc.id}>
                {sc.type === 'grid' ? '📐' : '🖼️'} {sc.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Nome / Título */}
      <div className="flex flex-col gap-1.5">
        <label className="text-xs uppercase tracking-wider text-[#8a9990] font-semibold">
          {formCategory === 'npc'
            ? 'Nome do NPC *'
            : formCategory === 'item' || formCategory === 'clue'
            ? 'Nome do Item / Pista *'
            : 'Título do Documento *'}
        </label>
        <input
          type="text"
          required
          value={formTitle}
          onChange={(e) => setFormTitle(e.target.value)}
          placeholder={
            formCategory === 'npc'
              ? 'Ex: Walter Corbitt, Inspetor Legrasse, Sr. Dooley...'
              : formCategory === 'item' || formCategory === 'clue'
              ? 'Ex: Diário em Latim de Corbitt, Chave Enferrujada do Porão...'
              : 'Ex: Recorte do Boston Globe (1918)'
          }
          className="bg-[#121615] border border-[#202924] rounded-lg p-2.5 text-sm text-[#d0d8d2] focus:outline-none focus:border-[#86a68f]"
        />
      </div>

      {/* CAMPOS ESPECÍFICOS DE NPC */}
      {formCategory === 'npc' && <NpcFields form={form} />}

      {/* CAMPOS ESPECÍFICOS DE ITEM / CLUE */}
      {(formCategory === 'item' || formCategory === 'clue') && <ItemClueFields form={form} />}

      {/* Linha com Autor/Origem e Data (para documentos gerais ou complemento) */}
      {!['npc', 'item', 'clue'].includes(formCategory) && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs uppercase tracking-wider text-[#8a9990] font-semibold">
              Autor / Origem
            </label>
            <input
              type="text"
              value={formAuthor}
              onChange={(e) => setFormAuthor(e.target.value)}
              placeholder="Ex: Dr. Henry Armitage"
              className="bg-[#121615] border border-[#202924] rounded-lg p-2.5 text-sm text-[#d0d8d2]"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs uppercase tracking-wider text-[#8a9990] font-semibold">
              Data no Jogo
            </label>
            <input
              type="text"
              value={formDate}
              onChange={(e) => setFormDate(e.target.value)}
              placeholder="Ex: 14 de Outubro de 1925"
              className="bg-[#121615] border border-[#202924] rounded-lg p-2.5 text-sm text-[#d0d8d2]"
            />
          </div>
        </div>
      )}

      {/* Anexo de Retrato / Imagem */}
      <div className="flex flex-col gap-2 p-3.5 bg-[#121615] border border-[#202924] rounded-lg">
        <label className="text-xs uppercase tracking-wider text-[#8a9990] font-semibold flex items-center justify-between">
          <span>
            {formCategory === 'npc'
              ? 'Retrato / Foto do NPC'
              : formCategory === 'item' || formCategory === 'clue'
              ? 'Ilustração / Foto do Item ou Pista'
              : 'Anexo de Imagem ou Arquivo'}
          </span>
          {formImageUrl && (
            <button
              type="button"
              onClick={() => setFormImageUrl('')}
              className="text-[11px] text-red-400 hover:text-red-300"
            >
              Remover Imagem
            </button>
          )}
        </label>

        <div className="flex flex-col sm:flex-row gap-3 items-center">
          <input
            type="file"
            accept="image/*,.pdf,.txt"
            onChange={handleFileUpload}
            className="text-xs text-[#8a9990] file:mr-3 file:py-1.5 file:px-3 file:rounded file:border-0 file:text-xs file:font-semibold file:bg-[#25362a] file:text-[#d0d8d2] hover:file:bg-[#324939] cursor-pointer"
          />
          <span className="text-[11px] text-[#5a6b61]">ou URL:</span>
          <input
            type="text"
            value={formImageUrl}
            onChange={(e) => setFormImageUrl(e.target.value)}
            placeholder="https://... ou caminho de imagem"
            className="flex-1 bg-[#0a0d0c] border border-[#202924] rounded p-2 text-xs text-[#d0d8d2]"
          />
        </div>

        {formImageUrl && (
          <div className="mt-2 p-2 bg-[#0a0d0c] border border-[#1e2723] rounded flex items-center gap-3">
            <img src={formImageUrl} alt="Preview" className="w-16 h-16 object-cover rounded border border-[#2a362f]" />
            <span className="text-xs text-[#86a68f]">Imagem carregada pronta para exibição.</span>
          </div>
        )}
      </div>

      {/* Conteúdo / Descrição */}
      <div className="flex flex-col gap-1.5">
        <label className="text-xs uppercase tracking-wider text-[#8a9990] font-semibold">
          {formCategory === 'npc'
            ? 'Descrição, Personalidade, Segredos e Falas do NPC'
            : formCategory === 'item' || formCategory === 'clue'
            ? 'Descrição da Pista / Informações Reveladas'
            : 'Conteúdo / Transcrição do Documento'}
        </label>
        <textarea
          rows={6}
          value={formContent}
          onChange={(e) => setFormContent(e.target.value)}
          placeholder="Descreva os detalhes, pistas conectadas ou transcrição..."
          className="bg-[#121615] border border-[#202924] rounded-lg p-3 text-sm text-[#d0d8d2] focus:outline-none focus:border-[#86a68f] leading-relaxed font-serif"
        />
      </div>

      {/* Visibilidade Inicial */}
      <div className="p-3.5 bg-[#121615] border border-[#202924] rounded-lg flex items-center justify-between">
        <div>
          <h4 className="text-sm text-[#d0d8d2] font-medium">Disponibilidade para os Jogadores</h4>
          <p className="text-xs text-[#5a6b61]">
            {formVisible
              ? 'Visível aos jogadores no Diário imediatamente.'
              : 'Mantido oculto (apenas Guardião) até ser descoberto na cena.'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setFormVisible(!formVisible)}
          className={`px-3 py-1.5 rounded-full border text-xs font-medium transition-all flex items-center gap-1.5 ${
            formVisible
              ? 'bg-[#1b3323] border-[#3fa35e] text-[#6ee7b7]'
              : 'bg-[#1f1a18] border-[#382a24] text-[#a87a68]'
          }`}
        >
          <span>{formVisible ? '👁️' : '🔒'}</span>
          <span>{formVisible ? 'Revelado aos Jogadores' : 'Oculto (Segredo do Guardião)'}</span>
        </button>
      </div>

      {/* Botões de Ação */}
      <div className="flex justify-end gap-3 pt-2">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 rounded border border-[#202924] text-xs text-[#8a9990] hover:text-[#d0d8d2] hover:bg-[#121615]"
        >
          Cancelar
        </button>
        <button
          type="submit"
          className="px-5 py-2 rounded bg-[#25362a] hover:bg-[#324939] border border-[#3b5443] text-xs font-semibold text-white shadow-md transition-all"
        >
          Salvar no Diário
        </button>
      </div>
    </form>
  );
};

export default JournalEditor;
