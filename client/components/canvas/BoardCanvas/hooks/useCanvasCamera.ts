import React, { useCallback, useEffect, useRef, useState } from 'react';

export function useCanvasCamera(mapDimensions: { width: number; height: number } | null) {
  const [scale, setScale] = useState(1);
  const [position, setPosition] = useState({ x: 100, y: 100 });
  const [isPanning, setIsPanning] = useState(false);
  const [startPan, setStartPan] = useState({ x: 0, y: 0 });
  const [stageSize, setStageSize] = useState(() => ({
    width: window.innerWidth,
    height: window.innerHeight - 64 - 32,
  }));
  const wrapperRef = useRef<HTMLDivElement>(null);

  // Resize listener
  useEffect(() => {
    const handleResize = () => {
      setStageSize({
        width: window.innerWidth,
        height: window.innerHeight - 64 - 32,
      });
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Centraliza a visão na cena enquadrando a imagem perfeitamente
  const handleResetCamera = useCallback(() => {
    if (mapDimensions) {
      const padX = stageSize.width * 0.85;
      const padY = stageSize.height * 0.85;
      const fitScale = Math.min(padX / mapDimensions.width, padY / mapDimensions.height, 1.5);
      const finalScale = Math.max(0.15, fitScale);
      setScale(finalScale);
      setPosition({
        x: Math.round((stageSize.width - mapDimensions.width * finalScale) / 2),
        y: Math.round((stageSize.height - mapDimensions.height * finalScale) / 2),
      });
    } else {
      setScale(1);
      setPosition({ x: 50, y: 50 });
    }
  }, [mapDimensions, stageSize]);

  // Zoom via Scroll Wheel
  useEffect(() => {
    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      if (!wrapperRef.current) return;
      const rect = wrapperRef.current.getBoundingClientRect();
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;
      const zoomFactor = 1.1;
      const isZoomIn = e.deltaY < 0;

      setScale((prevScale) => {
        let newScale = isZoomIn ? prevScale * zoomFactor : prevScale / zoomFactor;
        newScale = Math.max(0.15, Math.min(newScale, 3.5));
        setPosition((prevPos) => {
          const localX = (mouseX - prevPos.x) / prevScale;
          const localY = (mouseY - prevPos.y) / prevScale;
          return { x: mouseX - localX * newScale, y: mouseY - localY * newScale };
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

  // Início do Pan (Botão do meio ou direito)
  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button === 1 || e.button === 2) {
      setIsPanning(true);
      setStartPan({ x: e.clientX - position.x, y: e.clientY - position.y });
    }
  };

  // Movimento de Pan
  const handlePanMove = (e: React.MouseEvent) => {
    if (isPanning) {
      setPosition({ x: e.clientX - startPan.x, y: e.clientY - startPan.y });
    }
  };

  return {
    scale,
    setScale,
    position,
    setPosition,
    isPanning,
    setIsPanning,
    startPan,
    setStartPan,
    stageSize,
    wrapperRef,
    handleResetCamera,
    handleMouseDown,
    handlePanMove,
  };
}
