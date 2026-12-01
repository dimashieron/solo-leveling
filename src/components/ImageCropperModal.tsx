import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, ZoomIn, ZoomOut, RotateCw, Check } from 'lucide-react';

interface ImageCropperModalProps {
  imageSrc: string | null;
  onClose: () => void;
  onCropComplete: (croppedDataUrl: string) => void;
}

export const ImageCropperModal: React.FC<ImageCropperModalProps> = ({
  imageSrc,
  onClose,
  onCropComplete,
}) => {
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  const containerRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);

  const clampPosition = (x: number, y: number, currentZoom: number) => {
    // Keep image within crop bounds so it never pans into empty space
    const maxBoundary = Math.max(30, 45 * currentZoom);
    return {
      x: Math.max(-maxBoundary, Math.min(maxBoundary, x)),
      y: Math.max(-maxBoundary, Math.min(maxBoundary, y)),
    };
  };

  // Reset controls when new image is loaded
  useEffect(() => {
    setZoom(1);
    setRotation(0);
    setPosition({ x: 0, y: 0 });
  }, [imageSrc]);

  // Clamp position when zoom changes
  useEffect(() => {
    setPosition((prev) => clampPosition(prev.x, prev.y, zoom));
  }, [zoom]);

  if (!imageSrc) return null;

  // Mouse / Touch handlers for panning
  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(true);
    setDragStart({ x: e.clientX - position.x, y: e.clientY - position.y });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    const rawX = e.clientX - dragStart.x;
    const rawY = e.clientY - dragStart.y;
    setPosition(clampPosition(rawX, rawY, zoom));
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 1) {
      setIsDragging(true);
      setDragStart({
        x: e.touches[0].clientX - position.x,
        y: e.touches[0].clientY - position.y,
      });
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging || e.touches.length !== 1) return;
    const rawX = e.touches[0].clientX - dragStart.x;
    const rawY = e.touches[0].clientY - dragStart.y;
    setPosition(clampPosition(rawX, rawY, zoom));
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
  };

  const handleRotate = () => {
    setRotation((prev) => (prev + 90) % 360);
  };

  const handleSaveCrop = () => {
    if (!imageSrc) return;

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (!img.naturalWidth || !img.naturalHeight) return;

      const outputSize = 350; // Output avatar dimension in px
      const cropSizeUI = 240; // Fixed UI container size in px
      const scaleFactor = outputSize / cropSizeUI;

      const canvas = document.createElement('canvas');
      canvas.width = outputSize;
      canvas.height = outputSize;
      const ctx = canvas.getContext('2d');

      if (!ctx) return;

      // Dark theme background fill
      ctx.fillStyle = '#0C0D14';
      ctx.fillRect(0, 0, outputSize, outputSize);

      // Match CSS object-fit: contain inside the 240x240 box
      const imgAspect = img.naturalWidth / img.naturalHeight;
      let baseWidth = cropSizeUI;
      let baseHeight = cropSizeUI;

      if (imgAspect >= 1) {
        // Landscape image: width fills box, height shrinks proportional to aspect ratio
        baseWidth = cropSizeUI;
        baseHeight = cropSizeUI / imgAspect;
      } else {
        // Portrait image: height fills box, width shrinks proportional to aspect ratio
        baseHeight = cropSizeUI;
        baseWidth = cropSizeUI * imgAspect;
      }

      ctx.save();
      // Center of output canvas
      ctx.translate(outputSize / 2, outputSize / 2);

      // User rotation
      ctx.rotate((rotation * Math.PI) / 180);

      // User drag panning
      ctx.translate(position.x * scaleFactor, position.y * scaleFactor);

      // Scaled dimensions matching DOM preview
      const drawWidth = baseWidth * scaleFactor * zoom;
      const drawHeight = baseHeight * scaleFactor * zoom;

      ctx.drawImage(img, -drawWidth / 2, -drawHeight / 2, drawWidth, drawHeight);
      ctx.restore();

      // Circle crop mask
      const resultCanvas = document.createElement('canvas');
      resultCanvas.width = outputSize;
      resultCanvas.height = outputSize;
      const resultCtx = resultCanvas.getContext('2d');

      if (resultCtx) {
        resultCtx.beginPath();
        resultCtx.arc(outputSize / 2, outputSize / 2, outputSize / 2, 0, Math.PI * 2);
        resultCtx.closePath();
        resultCtx.clip();
        resultCtx.drawImage(canvas, 0, 0);

        const croppedDataUrl = resultCanvas.toDataURL('image/png');
        onCropComplete(croppedDataUrl);
      } else {
        const croppedDataUrl = canvas.toDataURL('image/png');
        onCropComplete(croppedDataUrl);
      }
    };
    img.src = imageSrc;
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 10 }}
          className="system-card w-full max-w-sm rounded-2xl border border-purple-500/40 bg-[#0C0D14] p-5 shadow-[0_0_35px_rgba(168,85,247,0.3)] space-y-4"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-purple-500/20 pb-3">
            <h3 className="font-extrabold text-sm uppercase tracking-wider text-purple-200">
              Crop Foto Profil
            </h3>
            <button
              onClick={onClose}
              className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Interactive Crop Viewport Area */}
          <div className="relative flex flex-col items-center justify-center">
            <div
              ref={containerRef}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
              onTouchStart={handleTouchStart}
              onTouchMove={handleTouchMove}
              onTouchEnd={handleTouchEnd}
              className="relative w-[240px] h-[240px] rounded-2xl bg-slate-950 overflow-hidden cursor-grab active:cursor-grabbing border border-purple-500/30 select-none flex items-center justify-center"
            >
              {/* Circular Overlay Mask */}
              <div className="absolute inset-0 pointer-events-none z-10 border-[30px] border-black/60 rounded-2xl flex items-center justify-center">
                <div className="w-[180px] h-[180px] rounded-full border-2 border-dashed border-purple-400/80 shadow-[0_0_15px_rgba(168,85,247,0.5)]" />
              </div>

              {/* Image element being transformed */}
              <img
                ref={imageRef}
                src={imageSrc}
                alt="Crop preview"
                style={{
                  transform: `translate(${position.x}px, ${position.y}px) scale(${zoom}) rotate(${rotation}deg)`,
                  transition: isDragging ? 'none' : 'transform 0.1s ease-out',
                  maxHeight: '100%',
                  maxWidth: '100%',
                  objectFit: 'contain',
                }}
                className="pointer-events-none"
                draggable={false}
              />
            </div>
            <p className="text-[11px] text-slate-400 mt-2">
              Geser & perbesar foto sesuai lingkaran
            </p>
          </div>

          {/* Controls Bar */}
          <div className="space-y-3 bg-slate-900/60 p-3 rounded-xl border border-slate-800">
            {/* Zoom Slider */}
            <div className="flex items-center gap-3">
              <ZoomOut className="w-4 h-4 text-slate-400 shrink-0" />
              <input
                type="range"
                min="1"
                max="3"
                step="0.05"
                value={zoom}
                onChange={(e) => setZoom(parseFloat(e.target.value))}
                className="w-full accent-purple-500 h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer"
              />
              <ZoomIn className="w-4 h-4 text-slate-400 shrink-0" />
            </div>

            {/* Rotation & Reset */}
            <div className="flex items-center justify-between pt-1">
              <button
                onClick={handleRotate}
                className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-purple-300 text-xs font-semibold flex items-center gap-1.5 transition-colors"
              >
                <RotateCw className="w-3.5 h-3.5" />
                <span>Putar 90°</span>
              </button>

              <button
                onClick={() => {
                  setZoom(1);
                  setRotation(0);
                  setPosition({ x: 0, y: 0 });
                }}
                className="text-[11px] text-slate-400 hover:text-slate-200 underline"
              >
                Reset Posisi
              </button>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2 pt-2">
            <button
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl border border-slate-800 bg-slate-900 hover:bg-slate-800 text-slate-300 font-bold text-xs transition-all"
            >
              Batal
            </button>

            <button
              onClick={handleSaveCrop}
              className="flex-1 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-black text-xs tracking-wider uppercase flex items-center justify-center gap-1.5 shadow-[0_0_15px_rgba(168,85,247,0.4)] transition-all"
            >
              <Check className="w-4 h-4" />
              <span>Simpan Foto</span>
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
