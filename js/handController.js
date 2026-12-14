/**
 * MediaPipe Hands Gesture Controller
 * Supports:
 * - fist    -> 聚拢成琉璃宫灯
 * - open    -> 散作孔明灯星海
 * - victory -> 幻化桂影明月
 * - pinch   -> 抓取正前方照片放大赏析
 * - palm X  -> 挥手拨动走马灯旋转
 * - palm Y  -> 上下轻微俯仰视差
 */

const HAND_CONNECTIONS = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16],
  [13, 17], [17, 18], [18, 19], [19, 20],
  [0, 17],
];

function dist2D(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

export class HandController {
  constructor(videoEl, canvasEl, callbacks = {}) {
    this.videoEl = videoEl;
    this.canvasEl = canvasEl;
    this.ctx = canvasEl.getContext('2d');
    this.callbacks = callbacks;

    this.active = false;
    this.hands = null;
    this.stream = null;
    this.rafId = null;
    this.processing = false;

    this.prevPalmX = null;
    this.gestureHistory = [];
    this.currentGesture = 'none';
    this.isPinching = false;

    this.devices = [];
    this.currentDeviceIndex = -1;
  }

  _isVirtualCamera(label = '') {
    return /virtual|obs|phone\s*link|cross[- ]?device|camo|iriun|droidcam|manycam|snap|mirror|screen|虚拟|互联|手机/i.test(label);
  }

  async _openStream(deviceId = null) {
    if (this.stream) {
      this.stream.getTracks().forEach((t) => t.stop());
      this.stream = null;
    }

    const videoConstraint = deviceId
      ? { deviceId: { exact: deviceId }, width: 320, height: 240 }
      : { width: 320, height: 240, facingMode: 'user' };

    this.stream = await navigator.mediaDevices.getUserMedia({
      video: videoConstraint,
      audio: false,
    });

    this.videoEl.srcObject = this.stream;
    await this.videoEl.play();

    this.canvasEl.width = this.videoEl.videoWidth || 320;
    this.canvasEl.height = this.videoEl.videoHeight || 240;
  }

  async start() {
    if (this.active) return;

    if (!window.Hands) {
      throw new Error('MediaPipe Hands 脚本未能加载，请检查网络连接。');
    }

    // Request initial permission so device labels become readable
    await this._openStream();

    // Enumerate all cameras and auto-switch away from virtual cameras if a real webcam exists
    const allDevices = await navigator.mediaDevices.enumerateDevices();
    this.devices = allDevices.filter((d) => d.kind === 'videoinput');

    const activeTrack = this.stream.getVideoTracks()[0];
    const activeId = activeTrack?.getSettings?.().deviceId;
    this.currentDeviceIndex = Math.max(
      0,
      this.devices.findIndex((d) => d.deviceId === activeId)
    );

    const currentDevice = this.devices[this.currentDeviceIndex];
    if (currentDevice && this._isVirtualCamera(currentDevice.label) && this.devices.length > 1) {
      const realIdx = this.devices.findIndex((d) => !this._isVirtualCamera(d.label));
      if (realIdx !== -1 && realIdx !== this.currentDeviceIndex) {
        this.currentDeviceIndex = realIdx;
        await this._openStream(this.devices[realIdx].deviceId);
      }
    }

    if (!this.hands) {
      this.hands = new window.Hands({
        locateFile: (file) =>
          `https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4.1675469240/${file}`,
      });
      this.hands.setOptions({
        maxNumHands: 1,
        modelComplexity: 1,
        minDetectionConfidence: 0.65,
        minTrackingConfidence: 0.6,
      });
      this.hands.onResults((results) => this._onResults(results));
    }

    this.active = true;
    this._loop();
    return this.devices[this.currentDeviceIndex]?.label || '默认摄像头';
  }

  async switchCamera() {
    if (!this.active) return null;
    const allDevices = await navigator.mediaDevices.enumerateDevices();
    this.devices = allDevices.filter((d) => d.kind === 'videoinput');
    if (this.devices.length <= 1) {
      return { switched: false, label: this.devices[0]?.label || '仅检测到 1 个摄像头' };
    }
    this.currentDeviceIndex = (this.currentDeviceIndex + 1) % this.devices.length;
    const next = this.devices[this.currentDeviceIndex];
    await this._openStream(next.deviceId);
    return { switched: true, label: next.label || `摄像头 ${this.currentDeviceIndex + 1}` };
  }

  stop() {
    this.active = false;
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (this.stream) {
      this.stream.getTracks().forEach((t) => t.stop());
      this.stream = null;
    }
    this.videoEl.srcObject = null;
    this.ctx.clearRect(0, 0, this.canvasEl.width, this.canvasEl.height);
    this.prevPalmX = null;
    this.gestureHistory = [];
    this.currentGesture = 'none';
    if (this.isPinching) {
      this.isPinching = false;
      this.callbacks.onPinchEnd?.();
    }
  }

  async _loop() {
    if (!this.active) return;
    if (!this.processing && this.videoEl.readyState >= 2) {
      this.processing = true;
      try {
        await this.hands.send({ image: this.videoEl });
      } catch (err) {
        console.warn('MediaPipe frame error:', err);
      } finally {
        this.processing = false;
      }
    }
    this.rafId = requestAnimationFrame(() => this._loop());
  }

  _onResults(results) {
    const w = this.canvasEl.width;
    const h = this.canvasEl.height;
    this.ctx.clearRect(0, 0, w, h);

    const landmarks = results.multiHandLandmarks?.[0];
    if (!landmarks) {
      this.prevPalmX = null;
      this.callbacks.onPalmLost?.();
      if (this.isPinching) {
        this.isPinching = false;
        this.callbacks.onPinchEnd?.();
      }
      this.callbacks.onStatus?.('等待伸手入镜...');
      return;
    }

    this._drawSkeleton(landmarks, w, h);

    // Palm center (landmark 9: middle finger MCP)
    const palm = landmarks[9];
    // Mirrored X in [0, 1]: 0 = user's left side of screen, 1 = user's right side of screen
    this.callbacks.onPalmPos?.(1.0 - palm.x, palm.y);

    if (this.prevPalmX !== null) {
      const dx = palm.x - this.prevPalmX;
      // Note: video is mirrored; moving real hand right decreases normalized x
      if (Math.abs(dx) > 0.004 && !this.isPinching) {
        this.callbacks.onSwipe?.(-dx * 0.65);
      }
    }
    this.prevPalmX = palm.x;

    // Subtle vertical tilt mapped to palm Y
    const tilt = (palm.y - 0.5) * 0.55;
    this.callbacks.onTilt?.(tilt);

    // Classify gesture
    const rawGesture = this._classifyGesture(landmarks);
    this.gestureHistory.push(rawGesture);
    if (this.gestureHistory.length > 5) this.gestureHistory.shift();

    // Debounce: require 3/5 recent frames to agree (snappier & more reliable)
    const counts = {};
    for (const g of this.gestureHistory) counts[g] = (counts[g] || 0) + 1;
    let stableGesture = this.currentGesture;
    for (const [g, c] of Object.entries(counts)) {
      if (c >= 3) {
        stableGesture = g;
        break;
      }
    }

    // Handle pinch start/end
    if (stableGesture === 'pinch' && !this.isPinching) {
      this.isPinching = true;
      this.callbacks.onPinchStart?.();
    } else if (stableGesture !== 'pinch' && this.isPinching) {
      this.isPinching = false;
      this.callbacks.onPinchEnd?.();
    }

    if (stableGesture !== this.currentGesture) {
      this.currentGesture = stableGesture;
      if (['fist', 'open', 'victory', 'point', 'three'].includes(stableGesture)) {
        this.callbacks.onGesture?.(stableGesture);
      }
    }

    const labels = {
      fist: '握拳(0) · 重檐宫灯',
      point: '比 1 · 步入祝福马车',
      victory: '比 2 · 桂影明月',
      three: '比 3 · 静赏画廊空间',
      open: '张手(5) · 孔明星海',
      pinch: '捏合 · 赏析记忆',
      none: '手势追踪中 · 挥手交互',
    };
    this.callbacks.onStatus?.(labels[stableGesture] || labels.none);
  }

  _classifyGesture(lm) {
    const wrist = lm[0];
    const palmSize = Math.max(0.05, dist2D(wrist, lm[9]));

    // Robust finger extension check (handles perspective tilt & foreshortening)
    const isExtended = (mcp, pip, tip, strictness = 1.04) => {
      const tipToWrist = dist2D(lm[tip], wrist);
      const pipToWrist = dist2D(lm[pip], wrist);
      const tipToMcp = dist2D(lm[tip], lm[mcp]);
      const pipToMcp = dist2D(lm[pip], lm[mcp]);
      return (
        tipToWrist > pipToWrist * strictness ||
        (tipToMcp > pipToMcp * 1.45 && tipToWrist > pipToWrist * 0.96)
      );
    };

    const indexUp = isExtended(5, 6, 8, 1.08);
    const middleUp = isExtended(9, 10, 12, 1.05);
    const ringUp = isExtended(13, 14, 16, 1.05);
    const pinkyUp = isExtended(17, 18, 20, 1.06);

    // Pinch (OK gesture): thumb tip (4) close to index tip (8) while other fingers are open
    const pinchDist = dist2D(lm[4], lm[8]) / palmSize;
    if (pinchDist < 0.34 && (middleUp || ringUp)) {
      return 'pinch';
    }

    // "1" gesture: index must be clearly extended AND pointing upright while other 3 fingers are clearly curled
    const indexPointingUp = lm[8].y < lm[6].y - 0.03;
    const othersCurled =
      dist2D(lm[12], wrist) < dist2D(lm[10], wrist) * 1.02 &&
      dist2D(lm[16], wrist) < dist2D(lm[14], wrist) * 1.02 &&
      dist2D(lm[20], wrist) < dist2D(lm[18], wrist) * 1.02;
    if (indexUp && indexPointingUp && othersCurled) {
      return 'point';
    }

    // "2" gesture (index + middle) -> Full Moon
    if (indexUp && middleUp && !ringUp && !pinkyUp) {
      return 'victory';
    }

    // "3" gesture (index + middle + ring) -> Enter Quiet Photo Gallery Space
    if (indexUp && middleUp && ringUp && !pinkyUp) {
      return 'three';
    }

    const extendedCount = [indexUp, middleUp, ringUp, pinkyUp].filter(Boolean).length;

    if (extendedCount === 0) return 'fist';
    if (extendedCount >= 4) return 'open';
    return 'none';
  }

  _drawSkeleton(lm, w, h) {
    const ctx = this.ctx;
    ctx.strokeStyle = 'rgba(255, 218, 136, 0.72)';
    ctx.lineWidth = 1.6;

    for (const [a, b] of HAND_CONNECTIONS) {
      ctx.beginPath();
      ctx.moveTo(lm[a].x * w, lm[a].y * h);
      ctx.lineTo(lm[b].x * w, lm[b].y * h);
      ctx.stroke();
    }

    for (let i = 0; i < lm.length; i++) {
      const p = lm[i];
      ctx.fillStyle = (i === 4 || i === 8) ? '#ff7b54' : '#fff0c4';
      ctx.beginPath();
      ctx.arc(p.x * w, p.y * h, (i === 4 || i === 8) ? 3.4 : 2.1, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
