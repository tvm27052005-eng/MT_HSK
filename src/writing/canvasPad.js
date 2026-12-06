// Vùng vẽ nét mực tự do đè lên chữ Hán in mờ (căn khớp tọa độ chuột theo DPR & bounding rect)

export function createCanvasPad(
  canvas,
  {
    strokeColor = '#1e1714',
    lineWidth = 11,
    onDrawStateChange = null,
  } = {}
) {
  const ctx = canvas.getContext('2d');
  let isDrawing = false;
  let activePointerId = null;
  let lastPoint = null;
  let lastMidpoint = null;
  let hasDrawn = false;
  let logicalWidth = 300;
  let logicalHeight = 300;

  function configureCanvas() {
    const rect = canvas.getBoundingClientRect();
    logicalWidth = Math.round(rect.width) || canvas.clientWidth || 300;
    logicalHeight = Math.round(rect.height) || canvas.clientHeight || 300;

    const dpr = Math.max(window.devicePixelRatio || 1, 1);
    canvas.width = Math.round(logicalWidth * dpr);
    canvas.height = Math.round(logicalHeight * dpr);

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.strokeStyle = strokeColor;
    ctx.fillStyle = strokeColor;
    ctx.lineWidth = lineWidth;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
  }

  function getPoint(event) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = rect.width > 0 ? logicalWidth / rect.width : 1;
    const scaleY = rect.height > 0 ? logicalHeight / rect.height : 1;
    return {
      x: (event.clientX - rect.left) * scaleX,
      y: (event.clientY - rect.top) * scaleY,
    };
  }

  function markDrawn() {
    if (!hasDrawn) {
      hasDrawn = true;
      onDrawStateChange?.(true);
    }
  }

  function handlePointerDown(event) {
    if (event.pointerType === 'mouse' && event.button !== 0) {
      return;
    }

    event.preventDefault();
    isDrawing = true;
    activePointerId = event.pointerId;

    try {
      canvas.setPointerCapture(event.pointerId);
    } catch {
      // Bỏ qua nếu trình duyệt không hỗ trợ setPointerCapture
    }

    const pt = getPoint(event);
    lastPoint = pt;
    lastMidpoint = pt;

    // Vẽ chấm mực đầu nét để bấm chấm ngắn vẫn hiện nét rõ
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, lineWidth / 2, 0, Math.PI * 2);
    ctx.fill();
    markDrawn();
  }

  function handlePointerMove(event) {
    if (!isDrawing || event.pointerId !== activePointerId) {
      return;
    }

    event.preventDefault();
    const pt = getPoint(event);
    const mid = {
      x: (lastPoint.x + pt.x) / 2,
      y: (lastPoint.y + pt.y) / 2,
    };

    ctx.beginPath();
    ctx.moveTo(lastMidpoint.x, lastMidpoint.y);
    ctx.quadraticCurveTo(lastPoint.x, lastPoint.y, mid.x, mid.y);
    ctx.stroke();

    lastPoint = pt;
    lastMidpoint = mid;
  }

  function finishStroke(event) {
    if (!isDrawing || (activePointerId !== null && event.pointerId !== activePointerId)) {
      return;
    }

    if (lastPoint && lastMidpoint) {
      ctx.beginPath();
      ctx.moveTo(lastMidpoint.x, lastMidpoint.y);
      ctx.lineTo(lastPoint.x, lastPoint.y);
      ctx.stroke();
    }

    try {
      if (canvas.hasPointerCapture?.(event.pointerId)) {
        canvas.releasePointerCapture(event.pointerId);
      }
    } catch {
      // Bỏ qua nếu pointer capture đã tự nhả
    }

    isDrawing = false;
    activePointerId = null;
    lastPoint = null;
    lastMidpoint = null;
  }

  configureCanvas();

  canvas.addEventListener('pointerdown', handlePointerDown);
  canvas.addEventListener('pointermove', handlePointerMove);
  canvas.addEventListener('pointerup', finishStroke);
  canvas.addEventListener('pointercancel', finishStroke);

  return {
    clear() {
      ctx.clearRect(0, 0, logicalWidth, logicalHeight);
      if (hasDrawn) {
        hasDrawn = false;
        onDrawStateChange?.(false);
      }
    },
    hasStrokes() {
      return hasDrawn;
    },
    destroy() {
      canvas.removeEventListener('pointerdown', handlePointerDown);
      canvas.removeEventListener('pointermove', handlePointerMove);
      canvas.removeEventListener('pointerup', finishStroke);
      canvas.removeEventListener('pointercancel', finishStroke);
    },
  };
}
