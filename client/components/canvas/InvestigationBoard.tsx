import React, { useState, useRef, useEffect } from 'react';
import { useInvestigationStore, InvestigationNote } from '../../store/investigationStore';
import { useGameStore } from '../../store/gameStore';

const InvestigationBoard: React.FC = () => {
  const { notes, addNote, updatePosition, updateContent, removeNote } = useInvestigationStore();
  const socket = useGameStore((state) => state.socket);

  // Estado da Câmera (Pan & Zoom)
  const [scale, setScale] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  // Estado de Arraste de Itens
  const [draggingId, setDraggingId] = useState<string | null>(null);

  // --- Lógica de Zoom (Wheel) ---
  useEffect(() => {
    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      if (!wrapperRef.current) return;

      const rect = wrapperRef.current.getBoundingClientRect();
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;

      const zoomFactor = 1.1;
      const isZoomIn = e.deltaY < 0;

      setScale((prev) => {
        let newScale = isZoomIn ? prev * zoomFactor : prev / zoomFactor;
        newScale = Math.max(0.3, Math.min(newScale, 3)); // Limites de zoom

        setPan((prevPan) => {
          const localX = (mouseX - prevPan.x) / prev;
          const localY = (mouseY - prevPan.y) / prev;
          return {
            x: mouseX - localX * newScale,
            y: mouseY - localY * newScale,
          };
        });
        return newScale;
      });
    };

    const wrapper = wrapperRef.current;
    if (wrapper) wrapper.addEventListener('wheel', handleWheel, { passive: false });
    return () => {
      if (wrapper) wrapper.removeEventListener('wheel', handleWheel);
    };
  }, []);

  // --- Lógica de Movimento Geral (Mouse) ---
  const handlePointerMove = (e: React.PointerEvent) => {
    if (isPanning) {
      setPan((prev) => ({ x: prev.x + e.movementX, y: prev.y + e.movementY }));
    } else if (draggingId) {
      // Divide o movementX pelo scale para o item não "escapar" do mouse ao dar zoom
      const note = notes[draggingId];
      if (note) {
        updatePosition(draggingId, note.x + e.movementX / scale, note.y + e.movementY / scale);
      }
    }
  };

  const handlePointerUp = () => {
    if (draggingId && notes[draggingId]) {
      socket?.emit('note:upsert', notes[draggingId]);
    }
    setIsPanning(false);
    setDraggingId(null);
  };

  // Cria um novo post-it no centro da tela
  const handleAddPostIt = () => {
    const id = crypto.randomUUID();
    const width = wrapperRef.current?.clientWidth ?? 800;
    const height = wrapperRef.current?.clientHeight ?? 600;
    const startX = Math.round((-pan.x + width / 2) / scale);
    const startY = Math.round((-pan.y + height / 2) / scale);

    const newNote: InvestigationNote = {
      id,
      type: 'post-it',
      x: startX,
      y: startY,
      content: '',
      color: '#16201a',
    };

    addNote(newNote);
    socket?.emit('note:upsert', newNote);
  };

  const handleContentChange = (id: string, content: string) => {
    updateContent(id, content);
    const current = notes[id];
    if (current) {
      socket?.emit('note:upsert', { ...current, content });
    }
  };

  const handleDeleteNote = (id: string) => {
    removeNote(id);
    socket?.emit('note:delete', id);
  };

  return (
    <div
      ref={wrapperRef}
      className="w-full h-full bg-[#0a0c0a] overflow-hidden relative"
      onPointerDown={(e) => {
        // Se clicou no fundo (não num post-it), inicia o pan
        if (e.target === e.currentTarget) setIsPanning(true);
      }}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
      // Padrão de textura de "cortiça" sombria via CSS dots
      style={{
        backgroundImage: 'radial-gradient(#1a201e 1px, transparent 1px)',
        backgroundSize: `${40 * scale}px ${40 * scale}px`,
        backgroundPosition: `${pan.x}px ${pan.y}px`,
      }}
    >
      {/* Contêiner Escalável e Móvel que guarda os itens */}
      <div
        className="absolute origin-top-left"
        style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${scale})` }}
      >
        {Object.values(notes).map((note) => (
          <div
            key={note.id}
            className="absolute rounded shadow-lg border border-[#25362a] flex flex-col overflow-hidden group"
            style={{
              left: note.x,
              top: note.y,
              width: 250,
              minHeight: 150,
              backgroundColor: note.color,
              zIndex: draggingId === note.id ? 50 : 10,
            }}
            onPointerDown={(e) => {
              e.stopPropagation(); // Previne o Pan do fundo
              setDraggingId(note.id);
            }}
          >
            {/* Barra superior de arraste (Drag Handle) */}
            <div className="h-5 bg-black/20 w-full cursor-grab active:cursor-grabbing flex items-center justify-between px-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <div className="w-4" />
              <div className="w-8 h-1 bg-white/10 rounded-full" />
              <button
                type="button"
                title="Remove note"
                onClick={(e) => {
                  e.stopPropagation();
                  handleDeleteNote(note.id);
                }}
                onPointerDown={(e) => e.stopPropagation()}
                className="text-[11px] text-[#5a6b61] hover:text-red-400 leading-none"
              >
                ×
              </button>
            </div>

            {/* Área de Texto Editável */}
            <textarea
              className="flex-1 w-full bg-transparent text-sm text-[#d0d8d2] p-3 resize-none focus:outline-none custom-scrollbar cursor-text"
              value={note.content}
              onChange={(e) => handleContentChange(note.id, e.target.value)}
              placeholder="Write a clue..."
              onPointerDown={(e) => e.stopPropagation()} // Permite clicar para focar sem arrastar
            />
          </div>
        ))}
      </div>

      {/* Controles Flutuantes da UI */}
      <div className="absolute top-4 left-4 flex gap-2 z-50">
        <button
          onClick={handleAddPostIt}
          className="bg-[#121615] border border-[#25362a] text-[#a6b1a8] px-3 py-1.5 rounded text-xs hover:bg-[#16201a] hover:text-[#d0d8d2] shadow-xl flex items-center gap-2"
        >
          <span>📝</span> Add Note
        </button>
        <button className="bg-[#121615] border border-[#25362a] text-[#a6b1a8] px-3 py-1.5 rounded text-xs hover:bg-[#16201a] hover:text-[#d0d8d2] shadow-xl flex items-center gap-2">
          <span>🖼️</span> Upload Evidence
        </button>
      </div>
    </div>
  );
};

export default InvestigationBoard;
