import { LanternScene, DEFAULT_MEMORIES } from './lanternScene.js';
import { HandController } from './handController.js';
import { AudioEngine } from './audioEngine.js';

// =========================================================================
// IndexedDB Persistence for Free Photo Album Management
// =========================================================================
const DB_NAME = 'ZoumadengMemoryDB_v2';
const STORE_NAME = 'album';

function openDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains(STORE_NAME)) {
        req.result.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function saveAlbumToDB(items) {
  try {
    const db = await openDB();
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    store.clear();
    items.forEach((item, order) => {
      store.put({
        id: item.id,
        order,
        title: item.title,
        desc: item.desc,
        fortune: item.fortune,
        dataUrl: item.dataUrl || null,
        palette: item.palette || null,
      });
    });
  } catch (e) {
    console.warn('Album DB save skipped:', e);
  }
}

async function loadAlbumFromDB() {
  try {
    const db = await openDB();
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).getAll();
      req.onsuccess = () => {
        const rows = (req.result || []).sort((a, b) => a.order - b.order);
        resolve(rows);
      };
      req.onerror = () => resolve([]);
    });
  } catch {
    return [];
  }
}

function loadImageFromDataUrl(dataUrl) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = dataUrl;
  });
}

/**
 * Compress large phone/DSLR images to crisp 960px JPEG so 60+ photos load fast & never lag WebGL
 */
function compressImageFile(file, maxDim = 960) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        let w = img.width;
        let h = img.height;
        if (w > maxDim || h > maxDim) {
          const ratio = Math.min(maxDim / w, maxDim / h);
          w = Math.round(w * ratio);
          h = Math.round(h * ratio);
        }
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        const compressedUrl = canvas.toDataURL('image/jpeg', 0.86);
        resolve(compressedUrl);
      };
      img.onerror = reject;
      img.src = reader.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// =========================================================================
// DOM Elements
// =========================================================================
const container = document.getElementById('canvas-container');
const heroHeader = document.getElementById('hero-header');
const controlDock = document.getElementById('control-dock');
const modeButtons = document.querySelectorAll('.mode-btn[data-mode]');
const btnEnterGallery = document.getElementById('btn-enter-gallery');
const btnExitGallery = document.getElementById('btn-exit-gallery');
const btnGalleryAdd = document.getElementById('btn-gallery-add');
const galleryHud = document.getElementById('gallery-hud');
const galleryCounter = document.getElementById('gallery-counter');
const galTitle = document.getElementById('gal-title');
const galDesc = document.getElementById('gal-desc');
const btnGalPrev = document.getElementById('btn-gal-prev');
const btnGalNext = document.getElementById('btn-gal-next');

const btnEnterCarriage = document.getElementById('btn-enter-carriage');
const btnExitCarriage = document.getElementById('btn-exit-carriage');
const carriageBadge = document.getElementById('carriage-badge');
const carriageBadgeSub = document.getElementById('carriage-badge-sub');
const carriageInterior = document.getElementById('carriage-interior');
const countdownText = document.getElementById('countdown-text');
const shareUrlInput = document.getElementById('share-url-input');
const btnCopyLink = document.getElementById('btn-copy-link');
const envelopesGrid = document.getElementById('envelopes-grid');

const letterModal = document.getElementById('letter-modal');
const letterSeal = document.getElementById('letter-seal');
const letterFrom = document.getElementById('letter-from');
const letterBody = document.getElementById('letter-body');
const letterTime = document.getElementById('letter-time');
const btnCloseLetter = document.getElementById('btn-close-letter');

const btnAlbum = document.getElementById('btn-album');
const albumDrawer = document.getElementById('album-drawer');
const btnCloseAlbum = document.getElementById('btn-close-album');
const uploadDropzone = document.getElementById('upload-dropzone');
const albumListEl = document.getElementById('album-list');
const albumCountEl = document.getElementById('album-count');
const btnResetAlbum = document.getElementById('btn-reset-album');

const btnCamera = document.getElementById('btn-camera');
const btnBgm = document.getElementById('btn-bgm');
const bgmLabel = document.getElementById('bgm-label');
const btnFullscreen = document.getElementById('btn-fullscreen');
const inputPhotos = document.getElementById('input-photos');
const inputBgm = document.getElementById('input-bgm');
const bgmAudio = document.getElementById('bgm-audio');

const pipCamera = document.getElementById('pip-camera');
const webcamVideo = document.getElementById('webcam-video');
const handCanvas = document.getElementById('hand-canvas');
const btnSwitchCam = document.getElementById('btn-switch-cam');
const pipLabel = document.getElementById('pip-label');
const statusPill = document.getElementById('gesture-status');
const statusText = document.getElementById('gesture-text');

const memoryCaption = document.getElementById('memory-caption');
const captionFortune = document.getElementById('caption-fortune');
const captionTitle = document.getElementById('caption-title');
const captionDesc = document.getElementById('caption-desc');
const toastEl = document.getElementById('toast');

let toastTimer = null;
function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2800);
}

const audio = new AudioEngine(bgmAudio);

// =========================================================================
// 3D Scene Initialization
// =========================================================================
const scene = new LanternScene(container, {
  onModeChange(mode) {
    modeButtons.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.mode === mode);
    });
    audio.playChime(mode);
  },
  onFocusChange(memory) {
    if (memory) {
      captionFortune.textContent = memory.fortune || '上上签 · 岁岁常安';
      captionTitle.textContent = memory.title || '记忆留痕';
      captionDesc.textContent = memory.desc || '';
      memoryCaption.classList.add('visible');
      audio.playChime('focus');
    } else {
      memoryCaption.classList.remove('visible');
    }
  },
  onViewChange(view) {
    const inCarriage = view === 'carriage';
    const inGallery = view === 'gallery';
    const isSpecial = inCarriage || inGallery;

    heroHeader.classList.toggle('hidden', isSpecial);
    controlDock.classList.toggle('hidden', isSpecial);

    carriageInterior.classList.toggle('visible', inCarriage);
    carriageInterior.setAttribute('aria-hidden', String(!inCarriage));

    galleryHud.classList.toggle('visible', inGallery);
    galleryHud.setAttribute('aria-hidden', String(!inGallery));

    if (inCarriage) {
      albumDrawer.classList.remove('visible');
      audio.playChime('moon');
      refreshWishes();
    } else if (inGallery) {
      audio.playChime('focus');
    } else {
      audio.playChime('lantern');
    }
  },
  onGalleryChange(memory, index, total) {
    galleryCounter.textContent = `第 ${index + 1} / ${total} 张 · 手移向左右两侧翻页（回中不回弹）`;
    galTitle.textContent = memory?.title || `记忆 · ${index + 1}`;
    galDesc.textContent = memory?.desc || '';
    audio.playChime('focus');
  },
  onCarriageProject({ x, y, visible, hovered }) {
    carriageBadge.style.left = `${x}px`;
    carriageBadge.style.top = `${y}px`;
    carriageBadge.classList.toggle('visible', visible);
    carriageBadge.classList.toggle('hovered', hovered);
  },
  onEnvelopeClick(wish, idx) {
    if (wish.isSample) {
      openLetterModal(
        '岁末鎏金马车 · 示例信笺',
        '欢迎登车！\n\n这封是供你提前预览拆信效果的示例信。\n所有好友通过朋友圈链接投递的真实祝福，都会变成一封封悬浮在车厢里的 3D 火漆信封，并由服务端 AES-256 加密锁死——直到 2027 年 1 月 1 日 00:00 才能拆开阅读。',
        '提示：点上方「复制朋友圈投递链接」即可邀请好友写祝福',
        '礼'
      );
      return;
    }
    if (wish.locked) {
      scene.shakeEnvelope(idx);
      showToast('火漆时间锁生效中：1 月 1 日 00:00 前不可提前拆阅哦');
    } else {
      const d = new Date(wish.createdAt);
      const dateStr = `${d.getMonth() + 1}月${d.getDate()}日 ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')} 封存`;
      openLetterModal(wish.sender, wish.content || '（空信笺）', dateStr, '启');
    }
  },
});

// Allow dragging & dropping local image files directly ANYWHERE on the 3D scene!
window.addEventListener('dragover', (e) => e.preventDefault());
window.addEventListener('drop', (e) => {
  if (e.target.closest('#upload-dropzone')) return;
  e.preventDefault();
  if (e.dataTransfer?.files?.length) {
    appendPhotoFiles(e.dataTransfer.files);
  }
});

// =========================================================================
// Free Photo Album Manager (Add / Edit / Delete / Persist)
// =========================================================================
let albumItems = DEFAULT_MEMORIES.map((m) => ({ ...m }));

function syncAlbumToScene() {
  scene.setMemories(albumItems);
  renderAlbumDrawer();
  saveAlbumToDB(albumItems);
}

function renderAlbumDrawer() {
  albumCountEl.textContent = `共 ${albumItems.length} 张`;
  albumListEl.innerHTML = '';

  albumItems.forEach((item, idx) => {
    const row = document.createElement('div');
    row.className = 'album-item';

    if (item.dataUrl) {
      const img = document.createElement('img');
      img.className = 'album-thumb';
      img.src = item.dataUrl;
      row.appendChild(img);
    } else {
      const stub = document.createElement('div');
      stub.className = 'album-thumb';
      stub.textContent = '默认画';
      row.appendChild(stub);
    }

    const fields = document.createElement('div');
    fields.className = 'album-fields';

    const titleIn = document.createElement('input');
    titleIn.value = item.title || '';
    titleIn.placeholder = '照片标题';
    titleIn.addEventListener('change', () => {
      item.title = titleIn.value.trim() || `记忆 · ${idx + 1}`;
      syncAlbumToScene();
    });

    const descIn = document.createElement('input');
    descIn.value = item.desc || '';
    descIn.placeholder = '寄语 / 日期';
    descIn.addEventListener('change', () => {
      item.desc = descIn.value.trim();
      syncAlbumToScene();
    });

    fields.appendChild(titleIn);
    fields.appendChild(descIn);
    row.appendChild(fields);

    const delBtn = document.createElement('button');
    delBtn.className = 'album-del-btn';
    delBtn.title = '移除这张照片';
    delBtn.textContent = '🗑';
    delBtn.addEventListener('click', () => {
      if (albumItems.length <= 1) {
        showToast('走马灯至少需要保留 1 张画面哦');
        return;
      }
      albumItems.splice(idx, 1);
      syncAlbumToScene();
      showToast('已从走马灯移除该照片');
    });
    row.appendChild(delBtn);

    albumListEl.appendChild(row);
  });
}

async function appendPhotoFiles(fileList) {
  const files = Array.from(fileList || []).filter((f) => f.type.startsWith('image/'));
  if (!files.length) return;

  const fortunes = [
    '上上签 · 岁岁常安',
    '上吉签 · 万事胜意',
    '上上签 · 好运连连',
    '大吉签 · 得偿所愿',
    '上吉签 · 喜乐无忧',
    '上上签 · 岁岁团圆',
  ];

  // If currently only holding default placeholders, let user know we append (or keep clean)
  const onlyDefaults = albumItems.every((it) => !it.dataUrl);
  if (onlyDefaults) {
    albumItems = [];
  }

  let addedCount = 0;
  for (const file of files) {
    if (albumItems.length >= 60) {
      showToast('最多支持 60 张照片环绕走马灯');
      break;
    }
    const dataUrl = await compressImageFile(file, 960);
    const customImage = await loadImageFromDataUrl(dataUrl);
    const cleanName = file.name.replace(/\.[^.]+$/, '');
    albumItems.push({
      id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      title: cleanName,
      fortune: fortunes[albumItems.length % fortunes.length],
      desc: '把这一刻的微光，藏进新年的走马灯。',
      dataUrl,
      customImage,
    });
    addedCount++;
  }

  syncAlbumToScene();
  if (addedCount > 0) showToast(`已添加 ${addedCount} 张照片到走马灯（当前共 ${albumItems.length} 张）`);
}

btnAlbum.addEventListener('click', () => {
  albumDrawer.classList.toggle('visible');
});
btnCloseAlbum.addEventListener('click', () => {
  albumDrawer.classList.remove('visible');
});

uploadDropzone.addEventListener('click', () => inputPhotos.click());
uploadDropzone.addEventListener('dragover', (e) => {
  e.preventDefault();
  uploadDropzone.classList.add('dragover');
});
uploadDropzone.addEventListener('dragleave', () => {
  uploadDropzone.classList.remove('dragover');
});
uploadDropzone.addEventListener('drop', (e) => {
  e.preventDefault();
  uploadDropzone.classList.remove('dragover');
  appendPhotoFiles(e.dataTransfer.files);
});

inputPhotos.addEventListener('change', (e) => {
  appendPhotoFiles(e.target.files);
  inputPhotos.value = '';
});

btnResetAlbum.addEventListener('click', () => {
  albumItems = DEFAULT_MEMORIES.map((m) => ({ ...m }));
  syncAlbumToScene();
  showToast('已恢复默认国风画作');
});

// =========================================================================
// Carriage Wishes, Multi-Room Isolation (?room=xxx) & Strict Jan 1 Lock
// =========================================================================
function getOrCreateRoomId() {
  const params = new URLSearchParams(window.location.search);
  let room = (params.get('room') || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 32);
  if (!room) {
    room = localStorage.getItem('zoumadeng_room_id') || '';
  }
  if (!room) {
    room = 'm' + Math.random().toString(36).slice(2, 10);
  }
  localStorage.setItem('zoumadeng_room_id', room);
  // Keep room ID in URL so bookmarking/refreshing always returns to the user's own carriage
  if (params.get('room') !== room) {
    params.set('room', room);
    const nextUrl = `${window.location.pathname}?${params.toString()}`;
    window.history.replaceState({}, '', nextUrl);
  }
  return room;
}

const currentRoomId = getOrCreateRoomId();
let unlockTimestamp = new Date('2027-01-01T00:00:00+08:00').getTime();
let isServerUnlocked = false;

const blessUrl = `${window.location.origin}/bless?room=${encodeURIComponent(currentRoomId)}`;
shareUrlInput.value = blessUrl;

btnCopyLink.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(shareUrlInput.value);
    showToast('已复制朋友圈祝福投递链接！');
  } catch {
    shareUrlInput.select();
    document.execCommand('copy');
    showToast('已复制链接');
  }
});

function updateCountdown() {
  const diff = unlockTimestamp - Date.now();
  if (diff <= 0) {
    countdownText.textContent = '🎉 已到 1 月 1 日启封时刻！点击下方火漆信封即可亲启好友祝福';
    return;
  }
  const days = Math.floor(diff / 86400000);
  const hours = Math.floor((diff % 86400000) / 3600000);
  const mins = Math.floor((diff % 3600000) / 60000);
  const secs = Math.floor((diff % 60000) / 1000);
  countdownText.textContent = `🔒 距离 2027 年 1 月 1 日 00:00 启封还剩：${days} 天 ${hours} 时 ${mins} 分 ${secs} 秒`;
}
setInterval(updateCountdown, 1000);
updateCountdown();

function openLetterModal(sender, content, dateStr, sealChar = '启') {
  letterSeal.textContent = sealChar;
  letterFrom.textContent = `来自：${sender}`;
  letterBody.textContent = content;
  letterTime.textContent = dateStr;
  letterModal.classList.add('visible');
  audio.playChime('focus');
}

btnCloseLetter.addEventListener('click', () => {
  letterModal.classList.remove('visible');
});
letterModal.addEventListener('click', (e) => {
  if (e.target === letterModal) letterModal.classList.remove('visible');
});

function renderEnvelopes(wishes) {
  // Build 3D floating wax-sealed envelopes directly inside the 3D Carriage Cabin!
  const listFor3D = [
    ...wishes,
    {
      id: 'sample-envelope',
      sender: '马车车夫（示例信）',
      sealStyle: 'gold',
      locked: false,
      isSample: true,
    },
  ];
  scene.setCarriageEnvelopes(listFor3D);
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

async function refreshWishes() {
  try {
    const res = await fetch(`/api/wishes?room=${encodeURIComponent(currentRoomId)}`, { cache: 'no-store' });
    if (!res.ok) return;
    const data = await res.json();
    unlockTimestamp = data.unlockAt || unlockTimestamp;
    isServerUnlocked = Boolean(data.isUnlocked);

    carriageBadgeSub.textContent = isServerUnlocked
      ? `已收到 ${data.count} 封祝福 · 现已启封`
      : `已封存 ${data.count} 封好友祝福 · 1月1日启封`;

    renderEnvelopes(data.wishes || []);
  } catch (e) {
    console.warn('Fetch wishes failed:', e);
  }
}

refreshWishes();
setInterval(refreshWishes, 15000);

carriageBadge.addEventListener('click', () => scene.enterCarriage());
btnEnterCarriage.addEventListener('click', () => scene.enterCarriage());
btnExitCarriage.addEventListener('click', () => scene.exitSpecialView());

btnEnterGallery.addEventListener('click', () => scene.enterGallery());
btnExitGallery.addEventListener('click', () => scene.exitSpecialView());
btnGalleryAdd.addEventListener('click', () => albumDrawer.classList.toggle('visible'));
btnGalPrev.addEventListener('click', () => scene.stepGallery(-1));
btnGalNext.addEventListener('click', () => scene.stepGallery(1));

// Mouse wheel flips photos one-by-one when inside the Quiet Gallery Space
let lastWheelTime = 0;
window.addEventListener('wheel', (e) => {
  if (scene.view !== 'gallery') return;
  if (albumDrawer.classList.contains('visible')) return;
  const now = Date.now();
  if (now - lastWheelTime < 260) return;
  lastWheelTime = now;
  scene.stepGallery(e.deltaY > 0 ? 1 : -1);
}, { passive: true });

// =========================================================================
// Mouse / Touch / Keyboard Controls
// =========================================================================
let isDragging = false;
let dragMoved = false;
let lastX = 0;
let lastY = 0;

container.addEventListener('pointerdown', (e) => {
  isDragging = true;
  dragMoved = false;
  lastX = e.clientX;
  lastY = e.clientY;
});

window.addEventListener('pointermove', (e) => {
  if (!isDragging) {
    scene.handlePointerMove(e.clientX, e.clientY);
    return;
  }
  const dx = e.clientX - lastX;
  const dy = e.clientY - lastY;
  if (Math.hypot(dx, dy) > 4) dragMoved = true;

  scene.addSpinImpulse(dx * 0.00055);
  scene.setTiltTarget(scene.targetTiltX + dy * 0.0012);
  lastX = e.clientX;
  lastY = e.clientY;
});

window.addEventListener('pointerup', (e) => {
  if (!isDragging) return;
  isDragging = false;
  if (!dragMoved) {
    scene.handleClick(e.clientX, e.clientY);
  }
});

window.addEventListener('keydown', (e) => {
  if (document.activeElement?.isContentEditable || document.activeElement?.tagName === 'INPUT') return;
  if (scene.view === 'gallery') {
    if (e.key === 'ArrowLeft') { scene.stepGallery(-1); return; }
    if (e.key === 'ArrowRight') { scene.stepGallery(1); return; }
  }
  if (e.key === '1') scene.setMode('lantern');
  else if (e.key === '2') scene.setMode('galaxy');
  else if (e.key === '3') scene.setMode('moon');
  else if (e.key === 'g' || e.key === 'G') {
    if (scene.view === 'gallery') scene.exitSpecialView();
    else scene.enterGallery();
  } else if (e.key === 'Escape') {
    if (letterModal.classList.contains('visible')) letterModal.classList.remove('visible');
    else if (albumDrawer.classList.contains('visible')) albumDrawer.classList.remove('visible');
    else if (scene.view !== 'exterior') scene.exitSpecialView();
    else scene.releaseFocus();
  }
});

modeButtons.forEach((btn) => {
  btn.addEventListener('click', () => scene.setMode(btn.dataset.mode));
});

// =========================================================================
// MediaPipe Hand Controller
// =========================================================================
// Zone-based zero-backswing gallery page flipper!
// Hand in center [0.32..0.68] = neutral; move hand right (>0.68) = Next; move hand left (<0.32) = Prev
let galleryZone = 'center'; // 'left' | 'center' | 'right'
let lastZoneFlipTime = 0;
let galleryFistSince = 0;

function clearGalleryZoneHighlight() {
  btnGalPrev.classList.remove('hand-active');
  btnGalNext.classList.remove('hand-active');
  galleryZone = 'center';
}

let carriageHoldTimer = null;
function cancelCarriageHold() {
  if (carriageHoldTimer) {
    clearTimeout(carriageHoldTimer);
    carriageHoldTimer = null;
  }
}

const handCtrl = new HandController(webcamVideo, handCanvas, {
  onGesture(g) {
    if (g !== 'point') cancelCarriageHold();

    // Inside gallery: NEVER accidentally jump into the Carriage!
    if (scene.view === 'gallery') {
      if (g === 'fist' && galleryZone === 'center') {
        const now = Date.now();
        if (now - lastZoneFlipTime > 900) {
          scene.exitSpecialView();
          clearGalleryZoneHighlight();
          showToast('已返回琉璃宫灯');
        }
      }
      return;
    }

    // Inside carriage: fist exits back to Palace Lantern
    if (scene.view === 'carriage') {
      if (g === 'fist') {
        scene.exitSpecialView();
        showToast('已返回琉璃宫灯');
      }
      return;
    }

    // Exterior view gestures:
    if (g === 'point') {
      // Require holding "1" upright steadily for 0.55s so casual hand movement never mis-triggers!
      if (!carriageHoldTimer) {
        carriageHoldTimer = setTimeout(() => {
          carriageHoldTimer = null;
          if (scene.view === 'exterior' && handCtrl.currentGesture === 'point') {
            scene.enterCarriage();
            showToast('比 1 保持 · 已步入岁末祝福马车（握拳返回宫灯）');
          }
        }, 550);
      }
      return;
    }

    if (g === 'three') {
      clearGalleryZoneHighlight();
      scene.enterGallery();
      showToast('比 3 手势 · 已进入静赏画廊（手移向屏幕左/右侧即可翻页）');
      return;
    }

    if (g === 'fist') scene.setMode('lantern');
    else if (g === 'open') scene.setMode('galaxy');
    else if (g === 'victory') scene.setMode('moon');
  },
  onPinchStart() {
    scene.focusNearestCard();
  },
  onPinchEnd() {
    scene.releaseFocus();
  },
  onPalmPos(mirrorX) {
    if (scene.view !== 'gallery') return;
    const now = Date.now();

    if (mirrorX > 0.68) {
      btnGalNext.classList.add('hand-active');
      btnGalPrev.classList.remove('hand-active');
      if (galleryZone !== 'right' || now - lastZoneFlipTime > 1050) {
        galleryZone = 'right';
        lastZoneFlipTime = now;
        scene.stepGallery(1);
      }
    } else if (mirrorX < 0.32) {
      btnGalPrev.classList.add('hand-active');
      btnGalNext.classList.remove('hand-active');
      if (galleryZone !== 'left' || now - lastZoneFlipTime > 1050) {
        galleryZone = 'left';
        lastZoneFlipTime = now;
        scene.stepGallery(-1);
      }
    } else {
      // Returned to neutral center zone -> ready for next flip, ZERO bounce-back!
      galleryZone = 'center';
      btnGalPrev.classList.remove('hand-active');
      btnGalNext.classList.remove('hand-active');
    }
  },
  onPalmLost() {
    clearGalleryZoneHighlight();
  },
  onSwipe(impulse) {
    if (scene.view === 'gallery') return;
    scene.addSpinImpulse(impulse);
  },
  onTilt(t) {
    scene.setTiltTarget(t);
  },
  onStatus(text) {
    pipLabel.textContent = text;
    statusText.textContent = text;
  },
});

btnCamera.addEventListener('click', async () => {
  if (handCtrl.active) {
    handCtrl.stop();
    btnCamera.classList.remove('active');
    pipCamera.classList.remove('visible');
    statusPill.classList.remove('camera-active');
    statusText.textContent = '鼠标 / 触控已就绪';
    showToast('已关闭摄像头手势追踪');
  } else {
    statusText.textContent = '正在唤醒摄像头...';
    try {
      const camLabel = await handCtrl.start();
      btnCamera.classList.add('active');
      pipCamera.classList.add('visible');
      statusPill.classList.add('camera-active');
      showToast(`已开启：${camLabel}`);
    } catch (err) {
      statusText.textContent = '摄像头未授权或不可用';
      showToast(err.message || '无法开启摄像头');
    }
  }
});

btnSwitchCam.addEventListener('click', async () => {
  try {
    const res = await handCtrl.switchCamera();
    if (res?.switched) showToast(`已切换镜头：${res.label}`);
    else showToast('当前系统仅检测到 1 个摄像头设备');
  } catch {
    showToast('切换摄像头失败');
  }
});

// BGM Controls (Built-in 《童话》 Piano/Music Box + Right-click for custom MP3)
let hasAutoStartedBgm = false;
function updateBgmUi(playing) {
  btnBgm.classList.toggle('active', playing);
  if (audio.customLoaded) {
    bgmLabel.textContent = playing ? '自定义播放中' : '已暂停';
  } else {
    bgmLabel.textContent = playing ? '童话 · 播放中' : '童话';
  }
}

// Gently auto-start 《童话》 on the user's first pointer interaction (respects browser autoplay policy)
window.addEventListener('pointerdown', () => {
  if (!hasAutoStartedBgm && !audio.bgmPlaying) {
    hasAutoStartedBgm = true;
    const playing = audio.startTonghua();
    updateBgmUi(playing);
  }
}, { once: true });

btnBgm.addEventListener('click', () => {
  hasAutoStartedBgm = true;
  const playing = audio.toggleBgm();
  updateBgmUi(playing);
  showToast(playing ? '🎵 正在播放：《童话》柔光钢琴版' : '已暂停配乐');
});
btnBgm.addEventListener('contextmenu', (e) => {
  e.preventDefault();
  inputBgm.click();
});
inputBgm.addEventListener('change', (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  audio.loadCustomBgm(file);
  updateBgmUi(true);
  showToast(`正在播放：${file.name.replace(/\.[^.]+$/, '')}`);
  inputBgm.value = '';
});

btnFullscreen.addEventListener('click', () => {
  if (!document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => {});
  else document.exitFullscreen?.().catch(() => {});
});

// Restore persisted album on load
(async function initAlbum() {
  const saved = await loadAlbumFromDB();
  if (saved.length > 0) {
    const restored = [];
    for (const row of saved) {
      if (row.dataUrl) {
        try {
          const customImage = await loadImageFromDataUrl(row.dataUrl);
          restored.push({ ...row, customImage });
        } catch {}
      } else {
        restored.push(row);
      }
    }
    if (restored.length > 0) {
      albumItems = restored;
      scene.setMemories(albumItems);
    }
  }
  renderAlbumDrawer();
})();
