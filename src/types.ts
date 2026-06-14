export interface Card {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  content: string;
  color: string; // e.g., 'slate', 'yellow', 'blue', 'green', 'purple', 'pink'
  zIndex: number;
  isPinned?: boolean;
}

export interface CanvasState {
  panX: number;
  panY: number;
  zoom: number;
  cards: Card[];
}
