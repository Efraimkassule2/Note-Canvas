import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, 
  Maximize2, 
  Sun, 
  Moon, 
  Trash2, 
  HelpCircle, 
  X, 
  Pin, 
  CornerRightDown, 
  Info, 
  Menu, 
  Check, 
  Trash, 
  MousePointer, 
  Sparkles, 
  Calculator, 
  PlusCircle
} from 'lucide-react';
import { Card, CanvasState } from './types';
import { extractAndEvaluate } from './mathParser';

const COLOR_SCHEMES: Record<string, {
  cardClass: string;
  headerClass: string;
  dotClass: string;
  tabLabel: string;
  textClass: string;
}> = {
  slate: {
    cardClass: "bg-white/95 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100 shadow-xl shadow-slate-100/40 dark:shadow-none",
    headerClass: "bg-slate-50/80 dark:bg-slate-800/80 border-slate-200 dark:border-slate-800/60",
    dotClass: "bg-slate-400 dark:bg-slate-500",
    tabLabel: "Cinza",
    textClass: "text-slate-800 dark:text-slate-100"
  },
  yellow: {
    cardClass: "bg-amber-50/95 dark:bg-amber-950/20 border-amber-200 dark:border-amber-900/40 text-amber-950 dark:text-amber-100 shadow-xl shadow-amber-100/10 dark:shadow-none",
    headerClass: "bg-amber-100/40 dark:bg-amber-900/30 border-amber-200/50 dark:border-amber-900/30",
    dotClass: "bg-amber-500",
    tabLabel: "Amarelo",
    textClass: "text-amber-900 dark:text-amber-100"
  },
  blue: {
    cardClass: "bg-blue-50/95 dark:bg-blue-950/20 border-blue-200 dark:border-blue-900/40 text-blue-950 dark:text-blue-100 shadow-xl shadow-blue-100/10 dark:shadow-none",
    headerClass: "bg-blue-100/40 dark:bg-blue-900/30 border-blue-200/50 dark:border-blue-900/30",
    dotClass: "bg-blue-500",
    tabLabel: "Azul",
    textClass: "text-blue-950 dark:text-blue-100"
  },
  green: {
    cardClass: "bg-emerald-50/95 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-900/40 text-emerald-950 dark:text-emerald-100 shadow-xl shadow-emerald-100/10 dark:shadow-none",
    headerClass: "bg-emerald-100/40 dark:bg-emerald-900/30 border-emerald-200/50 dark:border-emerald-900/30",
    dotClass: "bg-emerald-500",
    tabLabel: "Verde",
    textClass: "text-emerald-950 dark:text-emerald-100"
  },
  purple: {
    cardClass: "bg-purple-50/95 dark:bg-purple-950/20 border-purple-200 dark:border-purple-900/40 text-purple-950 dark:text-purple-100 shadow-xl shadow-purple-100/10 dark:shadow-none",
    headerClass: "bg-purple-100/40 dark:bg-purple-900/30 border-purple-200/50 dark:border-purple-900/30",
    dotClass: "bg-purple-500",
    tabLabel: "Roxo",
    textClass: "text-purple-900 dark:text-purple-100"
  },
  pink: {
    cardClass: "bg-rose-50/95 dark:bg-rose-950/20 border-rose-200 dark:border-rose-900/40 text-rose-950 dark:text-rose-100 shadow-xl shadow-rose-100/10 dark:shadow-none",
    headerClass: "bg-rose-100/40 dark:bg-rose-900/30 border-rose-200/50 dark:border-rose-900/30",
    dotClass: "bg-rose-500",
    tabLabel: "Rosa",
    textClass: "text-rose-900 dark:text-rose-100"
  }
};

const DEFAULT_CARDS: Card[] = [
  {
    id: "welcome",
    x: 100,
    y: 100,
    width: 320,
    height: 240,
    content: "# Bem-vindo ao Canvas Note! 🚀\n\nEste é um bloco de notas com tela infinita.\n\n• Dê dois cliques em qualquer área vazia para adicionar uma nota.\n• Clique e arraste o fundo para navegar pela tela.\n• Use a roda do mouse para dar zoom.\n• Pressione e segure o topo de qualquer nota para arrastá-la.",
    color: "slate",
    zIndex: 1
  },
  {
    id: "calc-demo",
    x: 460,
    y: 100,
    width: 320,
    height: 380,
    content: "# Cálculo Inteligente ⚡\n\nQualquer conta matemática que você digitar será resolvida automaticamente ao colocar '=' no final.\n\nExperimente digitar isso:\n\nCompras do mês:\n• Café: 14 + 18 =\n• Queijo: 24.50 + 19.30 =\n• Frutas: 35.80\n\nTotal estimado:\n32 + 43.8 + 35.80 = 111.6\n\nDesconto especial de 10%:\n111.6 * 0.10 = 11.16",
    color: "yellow",
    zIndex: 2
  },
  {
    id: "formulas-demo",
    x: 820,
    y: 100,
    width: 330,
    height: 340,
    content: "# Operadores e Constantes 📐\n\nNossas notas suportam matemática avançada:\n\n• Operadores: +, -, *, /, % (resto), ^ (potência)\n• Parênteses: (2 + 3) * 5\n• Constantes: pi, e\n• Funções: sqrt(x), abs(x), log(x), ln(x), sin(x), cos(x), tan(x)\n\nAlguns exemplos:\nRaiz de 144: sqrt(144) = 12\n\nÁrea do círculo (raio 5):\npi * 5^2 = 78.5398163397\n\nEquação: abs(-15) * 2 = 30",
    color: "blue",
    zIndex: 3
  }
];

export default function App() {
  const [panX, setPanX] = useState<number>(() => {
    const saved = localStorage.getItem('canvas_pan_x');
    if (saved) return parseFloat(saved);
    if (typeof window !== 'undefined') {
      return window.innerWidth < 768 ? 16 : window.innerWidth / 12;
    }
    return 100;
  });
  const [panY, setPanY] = useState<number>(() => {
    const saved = localStorage.getItem('canvas_pan_y');
    if (saved) return parseFloat(saved);
    if (typeof window !== 'undefined') {
      return window.innerWidth < 768 ? 80 : window.innerHeight / 8;
    }
    return 100;
  });
  const [zoom, setZoom] = useState<number>(() => {
    const saved = localStorage.getItem('canvas_zoom');
    if (saved) return parseFloat(saved);
    if (typeof window !== 'undefined') {
      return window.innerWidth < 768 ? 0.75 : 1.0;
    }
    return 1.0;
  });
  const [cards, setCards] = useState<Card[]>(() => {
    const saved = localStorage.getItem('canvas_cards');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return DEFAULT_CARDS;
      }
    }
    return DEFAULT_CARDS;
  });

  const [activeCardId, setActiveCardId] = useState<string | null>(null);
  const [maxZIndex, setMaxZIndex] = useState<number>(() => {
    if (cards.length === 0) return 10;
    return Math.max(...cards.map(c => c.zIndex), 10);
  });
  const [showShortcuts, setShowShortcuts] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return window.innerWidth > 768;
    }
    return true;
  });
  const [showClearModal, setShowClearModal] = useState<boolean>(false);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('canvas_theme');
    if (saved === 'dark' || saved === 'light') return saved;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  const viewportRef = useRef<HTMLDivElement>(null);
  const isPanningRef = useRef<boolean>(false);
  const startPanXRef = useRef<number>(0);
  const startPanYRef = useRef<number>(0);

  // Touch Zoom Pinch refs
  const touchStartDistRef = useRef<number | null>(null);
  const touchStartZoomRef = useRef<number>(1.0);
  const touchStartPanXRef = useRef<number>(0);
  const touchStartPanYRef = useRef<number>(0);
  const lastTapRef = useRef<number>(0);

  // Card movement refs
  const dragStartMouseXRef = useRef<number>(0);
  const dragStartMouseYRef = useRef<number>(0);
  const dragStartCardXRef = useRef<number>(0);
  const dragStartCardYRef = useRef<number>(0);
  const draggedCardIdRef = useRef<string | null>(null);

  // Card resizing refs
  const resizeStartMouseXRef = useRef<number>(0);
  const resizeStartMouseYRef = useRef<number>(0);
  const resizeStartWidthRef = useRef<number>(0);
  const resizeStartHeightRef = useRef<number>(0);
  const resizedCardIdRef = useRef<string | null>(null);

  // Set Theme in HTML document class list
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('canvas_theme', theme);
  }, [theme]);

  // Persist State Change
  useEffect(() => {
    localStorage.setItem('canvas_cards', JSON.stringify(cards));
  }, [cards]);

  useEffect(() => {
    localStorage.setItem('canvas_pan_x', panX.toString());
    localStorage.setItem('canvas_pan_y', panY.toString());
    localStorage.setItem('canvas_zoom', zoom.toString());
  }, [panX, panY, zoom]);

  // Toggle Theme helper
  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  // Bring clicked card to operational top
  const bringToFront = useCallback((cardId: string) => {
    setCards(prev => {
      const targetCard = prev.find(c => c.id === cardId);
      if (!targetCard) return prev;
      
      const newMax = maxZIndex + 1;
      setMaxZIndex(newMax);

      return prev.map(c => c.id === cardId ? { ...c, zIndex: newMax } : c);
    });
  }, [maxZIndex]);

  // Handle addition of a brand new card
  const addNewNote = useCallback((xOffset = 250, yOffset = 180, customContent = "", customColor = "slate") => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    // Place note in center of screen translated to canvas-space coordinates
    const rect = viewport.getBoundingClientRect();
    const centerXSc = rect.width / 2;
    const centerYSc = rect.height / 2;

    const canvasX = (centerXSc - panX) / zoom - xOffset / 2;
    const canvasY = (centerYSc - panY) / zoom - yOffset / 2;

    const newZ = maxZIndex + 1;
    setMaxZIndex(newZ);

    const newId = `card-${Date.now()}`;
    const newCard: Card = {
      id: newId,
      x: canvasX,
      y: canvasY,
      width: 290,
      height: 200,
      content: customContent,
      color: customColor,
      zIndex: newZ
    };

    setCards(prev => [...prev, newCard]);

    // Fast autofocus to textarea
    setTimeout(() => {
      const textarea = document.getElementById(`textarea-${newId}`) as HTMLTextAreaElement | null;
      if (textarea) {
        textarea.focus();
      }
    }, 100);
  }, [panX, panY, zoom, maxZIndex]);

  // Unified Canvas Interaction Handlers (Mouse & Touch)
  const handleCanvasInteractionMove = useCallback((clientX: number, clientY: number) => {
    // 1. Handle background canvas panning
    if (isPanningRef.current) {
      setPanX(clientX - startPanXRef.current);
      setPanY(clientY - startPanYRef.current);
      return;
    }

    // 2. Handle card translation (dragging)
    if (draggedCardIdRef.current) {
      const dx = (clientX - dragStartMouseXRef.current) / zoom;
      const dy = (clientY - dragStartMouseYRef.current) / zoom;
      const targetId = draggedCardIdRef.current;

      setCards(prev => prev.map(c => {
        if (c.id === targetId) {
          return {
            ...c,
            x: dragStartCardXRef.current + dx,
            y: dragStartCardYRef.current + dy
          };
        }
        return c;
      }));
      return;
    }

    // 3. Handle card resizing
    if (resizedCardIdRef.current) {
      const dx = (clientX - resizeStartMouseXRef.current) / zoom;
      const dy = (clientY - resizeStartMouseYRef.current) / zoom;
      const targetId = resizedCardIdRef.current;

      setCards(prev => prev.map(c => {
        if (c.id === targetId) {
          return {
            ...c,
            width: Math.max(200, resizeStartWidthRef.current + dx),
            height: Math.max(120, resizeStartHeightRef.current + dy)
          };
        }
        return c;
      }));
    }
  }, [zoom]);

  const handleCanvasInteractionEnd = useCallback(() => {
    if (isPanningRef.current) {
      isPanningRef.current = false;
      if (viewportRef.current) {
        viewportRef.current.style.cursor = 'grab';
      }
    }
    draggedCardIdRef.current = null;
    resizedCardIdRef.current = null;
    setActiveCardId(null);
  }, []);

  // Panning Viewport Logic (Mouse)
  const handleViewportMouseDown = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement;
    if (target.closest('.hud-element') || target.closest('.card-element')) return;

    isPanningRef.current = true;
    startPanXRef.current = e.clientX - panX;
    startPanYRef.current = e.clientY - panY;
    
    if (viewportRef.current) {
      viewportRef.current.style.cursor = 'grabbing';
    }
  };

  // Viewport Touch Handlers (Single finger pan & Two fingers pinch zoom)
  const handleViewportTouchStart = (e: React.TouchEvent) => {
    const target = e.target as HTMLElement;
    if (target.closest('.hud-element') || target.closest('.card-element')) return;

    if (e.touches.length === 1) {
      isPanningRef.current = true;
      const touch = e.touches[0];
      startPanXRef.current = touch.clientX - panX;
      startPanYRef.current = touch.clientY - panY;

      // Double tap to add node on touch screens
      const now = Date.now();
      const DOUBLE_TAP_DELAY = 300;
      if (now - lastTapRef.current < DOUBLE_TAP_DELAY) {
        const viewport = viewportRef.current;
        if (viewport) {
          const rect = viewport.getBoundingClientRect();
          const canvasX = (touch.clientX - rect.left - panX) / zoom;
          const canvasY = (touch.clientY - rect.top - panY) / zoom;

          const newZ = maxZIndex + 1;
          setMaxZIndex(newZ);

          const newId = `card-${Date.now()}`;
          const newCard: Card = {
            id: newId,
            x: canvasX - 100, // centered on touch roughly
            y: canvasY - 40,
            width: 260,
            height: 180,
            content: "",
            color: "slate",
            zIndex: newZ
          };

          setCards(prev => [...prev, newCard]);

          // Fast autofocus to textarea
          setTimeout(() => {
            const textarea = document.getElementById(`textarea-${newId}`) as HTMLTextAreaElement | null;
            if (textarea) {
              textarea.focus();
            }
          }, 100);
        }
      }
      lastTapRef.current = now;
    } else if (e.touches.length === 2) {
      isPanningRef.current = false;
      const t1 = e.touches[0];
      const t2 = e.touches[1];
      const dist = Math.hypot(t1.clientX - t2.clientX, t1.clientY - t2.clientY);
      touchStartDistRef.current = dist;
      touchStartZoomRef.current = zoom;
      touchStartPanXRef.current = panX;
      touchStartPanYRef.current = panY;
    }
  };

  const handleViewportTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length === 1 && isPanningRef.current) {
      const touch = e.touches[0];
      setPanX(touch.clientX - startPanXRef.current);
      setPanY(touch.clientY - startPanYRef.current);
    } else if (e.touches.length === 2 && touchStartDistRef.current !== null) {
      const t1 = e.touches[0];
      const t2 = e.touches[1];
      const currentDist = Math.hypot(t1.clientX - t2.clientX, t1.clientY - t2.clientY);
      
      const zoomFactor = currentDist / touchStartDistRef.current;
      const targetZoom = Math.min(Math.max(touchStartZoomRef.current * zoomFactor, 0.15), 4.0);

      const viewport = viewportRef.current;
      if (viewport) {
        const rect = viewport.getBoundingClientRect();
        const midX = (t1.clientX + t2.clientX) / 2 - rect.left;
        const midY = (t1.clientY + t2.clientY) / 2 - rect.top;

        const canvasX = (midX - touchStartPanXRef.current) / touchStartZoomRef.current;
        const canvasY = (midY - touchStartPanYRef.current) / touchStartZoomRef.current;

        setPanX(midX - canvasX * targetZoom);
        setPanY(midY - canvasY * targetZoom);
        setZoom(targetZoom);
      }
    }
  };

  const handleViewportTouchEnd = () => {
    isPanningRef.current = false;
    touchStartDistRef.current = null;
  };

  // Set-up global mouse and touch interaction handlers
  useEffect(() => {
    const onMouseMove = (e: MouseEvent) => {
      handleCanvasInteractionMove(e.clientX, e.clientY);
    };

    const onMouseUp = () => {
      handleCanvasInteractionEnd();
    };

    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length === 1) {
        const touch = e.touches[0];
        // Only prevent natural browser scrolling if moving an actual card or resizing
        if (draggedCardIdRef.current || resizedCardIdRef.current) {
          e.preventDefault();
        }
        handleCanvasInteractionMove(touch.clientX, touch.clientY);
      }
    };

    const onTouchEnd = () => {
      handleCanvasInteractionEnd();
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    window.addEventListener('touchmove', onTouchMove, { passive: false });
    window.addEventListener('touchend', onTouchEnd);
    
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
    };
  }, [handleCanvasInteractionMove, handleCanvasInteractionEnd]);

  // Zoom or Pan Handler (Wheel events)
  const handleScrollWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const viewport = viewportRef.current;
    if (!viewport) return;

    // Se a tecla Ctrl estiver pressionada (ou for gesto de pinça no trackpad), faz zoom
    if (e.ctrlKey) {
      const rect = viewport.getBoundingClientRect();
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;

      const canvasX = (mouseX - panX) / zoom;
      const canvasY = (mouseY - panY) / zoom;

      const zoomIntensity = 0.08;
      const zoomFactor = e.deltaY < 0 ? (1 + zoomIntensity) : (1 - zoomIntensity);
      const targetZoom = Math.min(Math.max(zoom * zoomFactor, 0.15), 4.0);

      setPanX(mouseX - canvasX * targetZoom);
      setPanY(mouseY - canvasY * targetZoom);
      setZoom(targetZoom);
    } else {
      // Caso contrário, usa o scroll/deslize natural do trackpad ou mouse para navegar (Mover tela / Pan)
      setPanX(prev => prev - e.deltaX);
      setPanY(prev => prev - e.deltaY);
    }
  };

  // Convert double tap to note creator
  const handleViewportDoubleClick = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement;
    if (target.closest('.hud-element') || target.closest('.card-element')) return;

    const viewport = viewportRef.current;
    if (!viewport) return;

    const rect = viewport.getBoundingClientRect();
    const canvasX = (e.clientX - rect.left - panX) / zoom;
    const canvasY = (e.clientY - rect.top - panY) / zoom;

    const newZ = maxZIndex + 1;
    setMaxZIndex(newZ);

    const newId = `card-${Date.now()}`;
    const newCard: Card = {
      id: newId,
      x: canvasX - 100, // offset half card width roughly
      y: canvasY - 40,
      width: 260,
      height: 180,
      content: "",
      color: "slate",
      zIndex: newZ
    };

    setCards(prev => [...prev, newCard]);

    // focus textarea instantly
    setTimeout(() => {
      const textarea = document.getElementById(`textarea-${newId}`) as HTMLTextAreaElement | null;
      if (textarea) {
        textarea.focus();
      }
    }, 100);
  };

  // Card manipulation helpers
  const deleteCard = (id: string) => {
    setCards(prev => prev.filter(c => c.id !== id));
  };

  const changeCardColor = (id: string, color: string) => {
    setCards(prev => prev.map(c => c.id === id ? { ...c, color } : c));
  };

  const togglePinCard = (id: string) => {
    setCards(prev => prev.map(c => c.id === id ? { ...c, isPinned: !c.isPinned } : c));
  };

  const updateCardContent = (id: string, content: string) => {
    setCards(prev => prev.map(c => c.id === id ? { ...c, content } : c));
  };

  // Textarea input monitoring for "=" symbol
  const handleTextareaInput = (cardId: string, e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const textarea = e.target;
    const value = textarea.value;
    const cursorPos = textarea.selectionStart;

    // Check if user has typed "="
    const insertedChar = value[cursorPos - 1];
    if (insertedChar === '=') {
      const textBeforeEqual = value.substring(0, cursorPos - 1);
      
      // Perform math resolution backward scan
      const mathResult = extractAndEvaluate(textBeforeEqual);
      
      if (mathResult) {
        const { result } = mathResult;
        const textAfterEqual = value.substring(cursorPos);
        const autoInsertion = ` ${result}`;
        const updatedVal = textBeforeEqual + "=" + autoInsertion + textAfterEqual;

        updateCardContent(cardId, updatedVal);

        // Shift cursor nicely past insertion point
        const targetCursorOffset = textBeforeEqual.length + 1 + autoInsertion.length;
        setTimeout(() => {
          textarea.focus();
          textarea.setSelectionRange(targetCursorOffset, targetCursorOffset);
        }, 30);
        return;
      }
    }

    updateCardContent(cardId, value);
  };

  // Manual Drag Initiator
  const handleCardHeaderMouseDown = (card: Card, e: React.MouseEvent) => {
    if (card.isPinned) return;
    e.preventDefault();
    e.stopPropagation();

    bringToFront(card.id);
    setActiveCardId(card.id);

    draggedCardIdRef.current = card.id;
    dragStartMouseXRef.current = e.clientX;
    dragStartMouseYRef.current = e.clientY;
    dragStartCardXRef.current = card.x;
    dragStartCardYRef.current = card.y;
  };

  // Touch Drag Initiator
  const handleCardHeaderTouchStart = (card: Card, e: React.TouchEvent) => {
    if (card.isPinned) return;
    e.stopPropagation();

    bringToFront(card.id);
    setActiveCardId(card.id);

    if (e.touches.length === 1) {
      const touch = e.touches[0];
      draggedCardIdRef.current = card.id;
      dragStartMouseXRef.current = touch.clientX;
      dragStartMouseYRef.current = touch.clientY;
      dragStartCardXRef.current = card.x;
      dragStartCardYRef.current = card.y;
    }
  };

  // Custom Resize Grip Initiator
  const handleResizeHandleMouseDown = (card: Card, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    bringToFront(card.id);
    setActiveCardId(card.id);

    resizedCardIdRef.current = card.id;
    resizeStartMouseXRef.current = e.clientX;
    resizeStartMouseYRef.current = e.clientY;
    resizeStartWidthRef.current = card.width;
    resizeStartHeightRef.current = card.height;
  };

  // Custom Touch Resize Grip Initiator
  const handleResizeHandleTouchStart = (card: Card, e: React.TouchEvent) => {
    e.stopPropagation();

    bringToFront(card.id);
    setActiveCardId(card.id);

    if (e.touches.length === 1) {
      const touch = e.touches[0];
      resizedCardIdRef.current = card.id;
      resizeStartMouseXRef.current = touch.clientX;
      resizeStartMouseYRef.current = touch.clientY;
      resizeStartWidthRef.current = card.width;
      resizeStartHeightRef.current = card.height;
    }
  };

  // Reset viewport representation
  const resetView = () => {
    setPanX(window.innerWidth / 12);
    setPanY(window.innerHeight / 8);
    setZoom(1.0);
  };

  // Wipe canvas workspace
  const clearWorkspace = () => {
    setCards([]);
    setShowClearModal(false);
  };

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 transition-colors duration-300 select-none">
      
      {/* 🚀 Top Premium Floating Menu */}
      <header className="hud-element fixed top-4 left-1/2 -translate-x-1/2 z-40 flex items-center justify-between md:justify-start gap-1 md:gap-3 w-[calc(100%-1.5rem)] md:w-auto px-2 md:px-5 py-1.5 md:py-2.5 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border border-slate-200/80 dark:border-slate-800/80 rounded-2xl shadow-xl shadow-slate-200/30 dark:shadow-none transition-all">
        <div className="flex items-center gap-1.5 xs:gap-2 pr-1.5 xs:pr-3 border-r border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-center w-7 h-7 xs:w-8 xs:h-8 rounded-xl bg-indigo-600 dark:bg-indigo-500 text-white shadow-sm shrink-0">
            <Calculator className="w-3.5 h-3.5 xs:w-4 xs:h-4 animate-pulse" />
          </div>
          <div className="flex flex-col">
            <span className="font-bold text-xs xs:text-sm tracking-tight leading-none text-slate-800 dark:text-slate-100">Canvas Note</span>
            <span className="text-[9px] xs:text-[10px] text-slate-500 font-medium hidden xs:inline">Tela Infinita</span>
          </div>
        </div>

        {/* Action Controls */}
        <button 
          onClick={() => addNewNote()}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 hover:shadow-lg hover:shadow-indigo-500/20 text-white rounded-xl text-xs font-semibold transition-all duration-200 active:scale-95"
          title="Nova nota (ou clique duplo na tela)"
        >
          <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
          <span className="hidden sm:inline">Criar Nota</span>
        </button>

        <button 
          onClick={resetView}
          className="p-2 text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-all active:scale-95 duration-200"
          title="Centralizar Visualização"
        >
          <Maximize2 className="w-4 h-4" />
        </button>

        <button 
          onClick={toggleTheme}
          className="p-2 text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-all active:scale-95 duration-200"
          title={theme === 'dark' ? "Modo Claro" : "Modo Escuro"}
        >
          {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        <div className="text-xs font-mono font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50/50 dark:bg-indigo-950/30 px-2.5 py-1.5 rounded-lg border border-indigo-100/50 dark:border-indigo-900/30">
          {Math.round(zoom * 100)}%
        </div>

        <button 
          onClick={() => setShowClearModal(true)}
          className="p-2 text-red-500 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-xl transition-all active:scale-95 duration-200"
          title="Limpar Área de Trabalho"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </header>

      {/* 🔮 Quick Command Guides Panel (Bottom Left) */}
      <div className="hud-element fixed bottom-4 left-4 right-4 sm:right-auto z-40 sm:max-w-sm">
        <AnimatePresence>
          {showShortcuts && (
            <motion.div 
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              className="mb-2 p-4 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl text-xs text-slate-600 dark:text-slate-300"
            >
              <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-100 dark:border-slate-800">
                <span className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
                  Guia de Interação
                </span>
                <button 
                  onClick={() => setShowShortcuts(false)}
                  className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              <ul className="space-y-2 text-[11px] font-medium text-slate-600 dark:text-slate-400">
                <li className="flex items-center gap-2">
                  <span className="bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded text-[10px] font-mono text-slate-800 dark:text-slate-200 border border-slate-200/50 dark:border-slate-700/50">Mover Tela</span>
                  <span>Arraste com mouse ou deslize com 2 dedos</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded text-[10px] font-mono text-slate-800 dark:text-slate-200 border border-slate-200/50 dark:border-slate-700/50">Dar Zoom</span>
                  <span>Segure Ctrl + Scroll ou pinça no touch</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded text-[10px] font-mono text-slate-800 dark:text-slate-200 border border-slate-200/50 dark:border-slate-700/50">Criar Notas</span>
                  <span>Clique duplo no fundo vazio</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="bg-slate-100 dark:bg-indigo-950/50 px-1.5 py-0.5 rounded text-[10px] font-mono text-indigo-600 dark:text-indigo-400 border border-indigo-200/50 dark:border-indigo-900/30">Cálculos</span>
                  <span>Escreva contas + <code className="font-bold">=</code> (Ex: <code className="font-bold">120 * 4 =</code>)</span>
                </li>
              </ul>
            </motion.div>
          )}
        </AnimatePresence>

        {!showShortcuts && (
          <button 
            onClick={() => setShowShortcuts(true)}
            className="flex items-center gap-1.5 px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 rounded-xl shadow-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <HelpCircle className="w-4 h-4 text-indigo-500" />
            <span className="text-xs font-semibold">Como usar</span>
          </button>
        )}
      </div>

      {/* 🔮 Infinite Viewport */}
      <div 
        ref={viewportRef}
        className="relative w-full h-full cursor-grab active:cursor-grabbing outline-none"
        onMouseDown={handleViewportMouseDown}
        onWheel={handleScrollWheel}
        onDoubleClick={handleViewportDoubleClick}
        onTouchStart={handleViewportTouchStart}
        onTouchMove={handleViewportTouchMove}
        onTouchEnd={handleViewportTouchEnd}
      >
        {/* Infinite Canvas */}
        <div 
          className="absolute origin-none pointer-events-none"
          style={{
            transform: `translate(${panX}px, ${panY}px) scale(${zoom})`,
            width: '1px',
            height: '1px'
          }}
        >
          
          {/* Subtle scaled grid pattern background */}
          <div 
            className="absolute bg-[radial-gradient(#cbd5e1_1.5px,transparent_1.5px)] dark:bg-[radial-gradient(#334155_1.5px,transparent_1.5px)] bg-[size:30px_30px]"
            style={{
              width: '100000px',
              height: '100000px',
              left: '-50000px',
              top: '-50000px',
              zIndex: -1
            }}
          />
 
          {/* Render container for Cards */}
          <div className="relative pointer-events-auto" style={{ zIndex: 1 }}>
            <AnimatePresence>
              {cards.map(card => {
                const colorDef = COLOR_SCHEMES[card.color] || COLOR_SCHEMES.slate;
                const isSelected = activeCardId === card.id;
 
                return (
                  <motion.div
                    key={card.id}
                    id={`card-${card.id}`}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ type: "spring", stiffness: 300, damping: 25 }}
                    className={`card-element absolute border rounded-2xl flex flex-col transition-shadow duration-300 ${colorDef.cardClass} ${
                      isSelected ? 'ring-2 ring-indigo-500/50 shadow-2xl scale-[1.01]' : 'shadow-md hover:shadow-lg'
                    }`}
                    style={{
                      left: card.x,
                      top: card.y,
                      width: card.width,
                      height: card.height,
                      zIndex: card.zIndex
                    }}
                    onMouseDown={() => bringToFront(card.id)}
                    onTouchStart={() => bringToFront(card.id)}
                  >
                    
                    {/* Header bar of Card (Drag Handle) */}
                    <div 
                      className={`flex items-center justify-between px-3.5 py-2 border-b rounded-t-2xl cursor-grab active:cursor-grabbing select-none ${colorDef.headerClass}`}
                      onMouseDown={(e) => handleCardHeaderMouseDown(card, e)}
                      onTouchStart={(e) => handleCardHeaderTouchStart(card, e)}
                    >
                      {/* Left: Swatch Color Selectors */}
                      <div className="flex items-center gap-1.5">
                        {Object.keys(COLOR_SCHEMES).map(cKey => (
                          <button
                            key={cKey}
                            onClick={(e) => {
                              e.stopPropagation();
                              changeCardColor(card.id, cKey);
                            }}
                            className={`w-3 h-3 rounded-full border border-black/10 dark:border-white/10 hover:scale-130 transition-all ${COLOR_SCHEMES[cKey].dotClass} ${
                              card.color === cKey ? 'ring-2 ring-indigo-500 border-transparent dark:ring-indigo-400' : ''
                            }`}
                            title={COLOR_SCHEMES[cKey].tabLabel}
                          />
                        ))}
                      </div>

                      {/* Right: Controls Pin & Delete */}
                      <div className="flex items-center gap-1 transition-opacity">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            togglePinCard(card.id);
                          }}
                          className={`p-1 rounded-md transition-all ${
                            card.isPinned 
                              ? 'text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/40 opacity-100' 
                              : 'text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-black/5 dark:hover:bg-white/5 opacity-40 hover:opacity-100'
                          }`}
                          title={card.isPinned ? "Desafixar nota" : "Fixar nota"}
                        >
                          <Pin className={`w-3.5 h-3.5 ${card.isPinned ? 'stroke-[2.5]' : 'stroke-[1.8]'}`} />
                        </button>
                        
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteCard(card.id);
                          }}
                          className="p-1 text-slate-400 dark:text-slate-500 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-md transition-all opacity-40 hover:opacity-100"
                          title="Excluir Nota"
                        >
                          <Trash className="w-3.5 h-3.5 stroke-[1.8]" />
                        </button>
                      </div>
                    </div>

                    {/* Card Content Textarea */}
                    <div className="flex-1 min-h-0 relative">
                      <textarea
                        id={`textarea-${card.id}`}
                        className={`w-full h-full bg-transparent border-none resize-none outline-none p-4 text-xs tracking-wide leading-relaxed font-mono ${colorDef.textClass}`}
                        placeholder="Escreva algo ou faça contas... Exemplo: 50 * 5 ="
                        value={card.content}
                        onChange={(e) => handleTextareaInput(card.id, e)}
                        onFocus={() => bringToFront(card.id)}
                        onMouseDown={(e) => {
                          e.stopPropagation(); // Avoid triggering card or viewport pan/drags
                        }}
                        onTouchStart={(e) => {
                          e.stopPropagation(); // Avoid triggering card or viewport pan/drags on touch screens
                        }}
                      />
                    </div>

                    {/* Custom Corner Resize Grip */}
                    <div 
                      className="absolute bottom-1 right-1 w-4 h-4 cursor-se-resize flex items-end justify-end p-0.5 text-slate-400 dark:text-slate-600 hover:text-indigo-500 dark:hover:text-indigo-400 transition-colors"
                      onMouseDown={(e) => handleResizeHandleMouseDown(card, e)}
                      onTouchStart={(e) => handleResizeHandleTouchStart(card, e)}
                    >
                      <svg width="8" height="8" viewBox="0 0 8 8" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round">
                        <line x1="6" y1="1" x2="1" y2="6" />
                        <line x1="6" y1="4" x2="4" y2="6" />
                      </svg>
                    </div>

                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>

        </div>
      </div>

      {/* 🔮 Clear Workspace Confirmation Modal */}
      <AnimatePresence>
        {showClearModal && (
          <div className="hud-element fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="w-full max-w-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-2xl shadow-slate-950/20"
            >
              <div className="flex items-center gap-3 text-red-500 mb-4">
                <div className="w-10 h-10 rounded-full bg-red-100 dark:bg-red-950/30 flex items-center justify-center">
                  <Trash2 className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-base text-slate-900 dark:text-slate-100">Limpar tudo?</h3>
              </div>
              
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-6 leading-relaxed">
                Tem certeza que deseja apagar todas as notas da sua tela? Esta ação limpa tudo de forma irreversível e esvazia seu progresso local.
              </p>

              <div className="flex items-center gap-2.5 justify-end">
                <button 
                  onClick={() => setShowClearModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-semibold rounded-xl transition-colors"
                >
                  Cancelar
                </button>
                <button 
                  onClick={clearWorkspace}
                  className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white text-xs font-semibold rounded-xl transition-colors shadow-sm"
                >
                  Sim, apagar tudo
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
