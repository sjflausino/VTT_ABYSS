import * as PIXI from 'pixi.js';

export interface GridDrawOptions {
  showGrid: boolean;
  cell: number;
  gridOpacity: number;
  offsetX: number;
  offsetY: number;
  boundWidth: number;
  boundHeight: number;
  mapDimensions: { width: number; height: number } | null;
}

// Desenho da Grade Tática (A grade NUNCA ultrapassa a imagem upada)
export function drawGridGraphic(g: PIXI.Graphics, options: GridDrawOptions) {
  const { showGrid, cell, gridOpacity, offsetX, offsetY, boundWidth, boundHeight, mapDimensions } = options;
  g.clear();
  if (!showGrid) return;

  const w = boundWidth;
  const h = boundHeight;

  g.lineStyle(1, 0x1f2b23, gridOpacity);

  // Linhas Verticais: estritamente limitadas de Y=0 até Y=h
  const startX = ((offsetX % cell) + cell) % cell;
  for (let x = startX; x <= w; x += cell) {
    g.moveTo(x, 0);
    g.lineTo(x, h);
  }

  // Linhas Horizontais: estritamente limitadas de X=0 até X=w
  const startY = ((offsetY % cell) + cell) % cell;
  for (let y = startY; y <= h; y += cell) {
    g.moveTo(0, y);
    g.lineTo(w, y);
  }

  // Moldura que delimita os limites exatos da imagem
  if (mapDimensions) {
    g.lineStyle(2, 0x3b5242, Math.min(1, gridOpacity + 0.3));
    g.drawRect(0, 0, w, h);
  }
}

export interface TokenDrawOptions {
  isDragging: boolean;
  isMyToken: boolean;
  invColor: string;
  radius: number;
  isHovered: boolean;
  isKeeper: boolean;
}

// Desenho do Token (Medalhão de Investigador CoC com cor única e destaque de posse)
export function drawTokenMedallion(g: PIXI.Graphics, options: TokenDrawOptions) {
  const { isDragging, isMyToken, invColor, radius, isHovered, isKeeper } = options;
  g.clear();

  const hexNum = parseInt(invColor.replace('#', ''), 16) || 0xd4af37;
  const borderThick = Math.max(2, Math.min(5, Math.round(radius * 0.13)));
  const innerOffset = Math.max(2.5, Math.round(radius * 0.13));

  // Halo/Sombra se estiver arrastando ou sob hover do mouse
  if (isDragging) {
    g.lineStyle(4, 0x86a68f, 0.9);
    g.beginFill(0x86a68f, 0.25);
    g.drawCircle(0, 0, radius + Math.max(3, Math.round(radius * 0.18)));
    g.endFill();
  } else if (isHovered) {
    g.lineStyle(borderThick, hexNum, 0.6);
    g.beginFill(hexNum, 0.2);
    g.drawCircle(0, 0, radius + Math.max(2.5, Math.round(radius * 0.14)));
    g.endFill();
  } else if (isMyToken && !isKeeper) {
    // Indicador luminoso pulsante para o token que pertence ao jogador logado
    g.lineStyle(2.5, 0x4ade80, 0.7);
    g.drawCircle(0, 0, radius + 3.5);
  }

  // Fundo escuro do medalhão
  g.beginFill(0x111613, 0.95);
  g.drawCircle(0, 0, radius);
  g.endFill();

  // Borda Externa Marcante com a Cor Única do Investigador (proporcional ao raio)
  g.lineStyle(borderThick, hexNum, 1);
  g.drawCircle(0, 0, radius);

  // Aro Interno Fino Metálico (proporcional ao raio)
  g.lineStyle(1.2, 0x223026, 0.9);
  g.drawCircle(0, 0, radius - innerOffset);
}

// Estilo do Texto da Letra Única do Token (acompanha a cor da borda do investigador, preenchendo ~60% do diâmetro)
export function getTokenLetterStyle(radius: number, invColor: string) {
  return new PIXI.TextStyle({
    fontFamily: 'Georgia, serif',
    fontSize: Math.max(12, Math.round(radius * 1.15)),
    fontWeight: 'bold',
    fill: invColor,
    dropShadow: true,
    dropShadowColor: '#000000',
    dropShadowDistance: Math.max(1, Math.round(radius * 0.07)),
    dropShadowBlur: Math.max(2, Math.round(radius * 0.1)),
    align: 'center',
  });
}

// Estilo do Texto do Nome do Investigador (legenda exibida no hover)
export function getTokenNameStyle(radius: number) {
  return new PIXI.TextStyle({
    fontFamily: 'system-ui, -apple-system, sans-serif',
    fontSize: Math.max(10, Math.round(radius * 0.45)),
    fontWeight: 'bold',
    fill: '#ffffff',
    stroke: '#0c120e',
    strokeThickness: Math.max(2.5, Math.round(radius * 0.12)),
    align: 'center',
    dropShadow: true,
    dropShadowColor: '#000000',
    dropShadowDistance: 1,
    dropShadowBlur: 4,
  });
}
