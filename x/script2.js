document.addEventListener('DOMContentLoaded', () => {
document.body.style.backgroundImage = "url('./23852.png')";
document.body.style.backgroundPosition = "center";
document.body.style.backgroundRepeat = "no-repeat";
document.body.style.backgroundSize = "cover";
  const modalOverlay = document.getElementById('modal-overlay');
  const settingsOverlay = document.getElementById('settings-overlay');
  const openModalBtn = document.getElementById('open-modal-btn');
  const closeModalBtn = document.getElementById('close-modal-btn');
  const openSettingsBtn = document.getElementById('open-settings-btn');
  const closeSettingsBtn = document.getElementById('close-settings-btn');
  const saveBtn = document.getElementById('save-btn');
  const fileInput = document.getElementById('custom-icon');
  const fileNameDisplay = document.getElementById('file-name-display');
  const linksContainer = document.getElementById('links-container');
  const toggleDeleteBtn = document.getElementById('toggle-delete-mode');
  const trashIconSpan = toggleDeleteBtn.querySelector('.trash-icon');
  
  const bgInput = document.getElementById('bg-input');
  const bgNameDisplay = document.getElementById('bg-name-display');
  const textColorSelect = document.getElementById('text-color-select');
  const clockStyleSelect = document.getElementById('clock-style-select');
  const musicSelect = document.getElementById('music-select');
  const volumeSlider = document.getElementById('volume-slider');
  const volumeLabel = document.getElementById('volume-label');
  const bgVideo = document.getElementById('bg-video');
  const bgMusic = document.getElementById('bg-music');
  
  const digitalClockBox = document.getElementById('digital-clock');
  const analogClockBox = document.getElementById('analog-clock');

  let selectedIconBase64 = "unr.png"; 
  let isDeleteMode = false;

  function updateClocks() {
    const now = new Date();
    
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    digitalClockBox.querySelector('.time').textContent = `${hours}:${minutes}:${seconds}`;
    
    const options = { day: 'numeric', month: 'long', weekday: 'long' };
    digitalClockBox.querySelector('.date').textContent = now.toLocaleDateString('tr-TR', options);

    const secs = now.getSeconds();
    const mins = now.getMinutes();
    const hrs = now.getHours();

    const secDegrees = ((secs / 60) * 360);
    const minDegrees = ((mins / 60) * 360) + ((secs / 60) * 6);
    const hourDegrees = ((hrs / 12) * 360) + ((mins / 60) * 30);

    analogClockBox.querySelector('.second-hand').style.transform = `translateX(-50%) rotate(${secDegrees}deg)`;
    analogClockBox.querySelector('.min-hand').style.transform = `translateX(-50%) rotate(${minDegrees}deg)`;
    analogClockBox.querySelector('.hour-hand').style.transform = `translateX(-50%) rotate(${hourDegrees}deg)`;
  }
  setInterval(updateClocks, 1000);
  updateClocks();

  const applyClockStyle = (style) => {
    if (style === 'analog') {
      digitalClockBox.style.display = 'none';
      analogClockBox.style.display = 'flex';
    } else {
      digitalClockBox.style.display = 'flex';
      analogClockBox.style.display = 'none';
    }
  };

  clockStyleSelect.addEventListener('change', (e) => {
    localStorage.setItem('cfg_clock_style', e.target.value);
    applyClockStyle(e.target.value);
  });

  const loadShortcuts = () => {
    const oldDynamicNodes = linksContainer.querySelectorAll('.dynamic-shortcut');
    oldDynamicNodes.forEach(node => node.remove());
    const currentShortcuts = JSON.parse(localStorage.getItem('my_shortcuts')) || [];
    currentShortcuts.forEach((shortcut, index) => renderShortcut(shortcut, index));
  };

  openModalBtn.addEventListener('click', () => { modalOverlay.style.display = 'flex'; });
  
  const resetForm = () => {
    modalOverlay.style.display = 'none';
    document.getElementById('custom-name').value = '';
    document.getElementById('custom-url').value = '';
    fileInput.value = '';
    fileNameDisplay.textContent = 'Seçilmedi (Default: unr.png)';
    selectedIconBase64 = "unr.png";
  };

  closeModalBtn.addEventListener('click', resetForm);

  fileInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
      fileNameDisplay.textContent = file.name;
      const reader = new FileReader();
      reader.onload = (event) => { selectedIconBase64 = event.target.result; };
      reader.readAsDataURL(file);
    }
  });

  saveBtn.addEventListener('click', () => {
    const name = document.getElementById('custom-name').value.trim();
    const url = document.getElementById('custom-url').value.trim();
    if (!name || !url) { alert('İsim ve URL boş bırakılamaz.'); return; }
    
    const newShortcut = { name, url, icon: selectedIconBase64 };
    let currentShortcuts = JSON.parse(localStorage.getItem('my_shortcuts')) || [];
    currentShortcuts.push(newShortcut);
    localStorage.setItem('my_shortcuts', JSON.stringify(currentShortcuts));
    loadShortcuts();
    resetForm();
  });

  function renderShortcut(shortcut, index) {
    const a = document.createElement('a');
    a.href = shortcut.url;
    a.className = 'link-btn dynamic-shortcut';
    a.setAttribute('data-index', index); 
    if (isDeleteMode) a.classList.add('deletable-node');
    
    const img = document.createElement('img');
    img.src = shortcut.icon;
    img.onerror = function() { this.src = 'unr.png'; };
    
    const span = document.createElement('span');
    span.textContent = shortcut.name;
    
    a.appendChild(img);
    a.appendChild(span);

    a.addEventListener('click', (e) => {
      if (isDeleteMode) {
        e.preventDefault();
        const targetIndex = parseInt(a.getAttribute('data-index'), 10);
        let currentShortcuts = JSON.parse(localStorage.getItem('my_shortcuts')) || [];
        currentShortcuts.splice(targetIndex, 1);
        localStorage.setItem('my_shortcuts', JSON.stringify(currentShortcuts));
        loadShortcuts();
      }
    });
    linksContainer.insertBefore(a, openModalBtn);
  }

  toggleDeleteBtn.addEventListener('click', () => {
    isDeleteMode = !isDeleteMode;
    const dynamicLinks = linksContainer.querySelectorAll('.dynamic-shortcut');
    if (isDeleteMode) {
      toggleDeleteBtn.classList.add('active');
      trashIconSpan.textContent = '❌';
      dynamicLinks.forEach(link => link.classList.add('deletable-node'));
    } else {
      toggleDeleteBtn.classList.remove('active');
      trashIconSpan.textContent = '🗑️';
      dynamicLinks.forEach(link => link.classList.remove('deletable-node'));
    }
  });


  openSettingsBtn.addEventListener('click', () => { settingsOverlay.style.display = 'flex'; });
  closeSettingsBtn.addEventListener('click', () => { settingsOverlay.style.display = 'none'; });

  const initSettings = () => {
    const savedColor = localStorage.getItem('cfg_text_color') || 'white';
    textColorSelect.value = savedColor;
    applyTextColor(savedColor);

    const savedClockStyle = localStorage.getItem('cfg_clock_style') || 'digital';
    clockStyleSelect.value = savedClockStyle;
    applyClockStyle(savedClockStyle);

    const savedMusic = localStorage.getItem('cfg_music') || 'none';
    const savedVolume = localStorage.getItem('cfg_volume') !== null ? localStorage.getItem('cfg_volume') : '20';
    
    musicSelect.value = savedMusic;
    volumeSlider.value = savedVolume;
    volumeLabel.textContent = `Ses Düzeyi: %${savedVolume}`;
    bgMusic.volume = parseInt(savedVolume, 10) / 100;
    
    if(savedMusic !== 'none') {
      bgMusic.src = savedMusic;
      document.body.addEventListener('click', () => { bgMusic.play().catch(()=>{}); }, {once: true});
    }

    const savedBg = localStorage.getItem('cfg_bg_data');
    const savedBgType = localStorage.getItem('cfg_bg_type');
    
    if (savedBg && savedBgType) {
      applyBackground(savedBg, savedBgType);
      bgNameDisplay.textContent = "Özel Medya Aktif";
    } else {
      applyBackground('background.png', 'image/png');
    }
  };

  const applyTextColor = (color) => {
    if (color === 'black') {
      document.body.classList.add('theme-black');
    } else {
      document.body.classList.remove('theme-black');
    }
  };

  const applyBackground = (data, type) => {
    if (type.startsWith('video/')) {
      document.body.style.background = 'none';
      bgVideo.src = data;
      bgVideo.style.display = 'block';
    } else {
      bgVideo.style.display = 'none';
      bgVideo.src = '';
      document.body.style.background = `url('${data}') no-repeat center/cover`;
    }
  };

  textColorSelect.addEventListener('change', (e) => {
    localStorage.setItem('cfg_text_color', e.target.value);
    applyTextColor(e.target.value);
  });

  musicSelect.addEventListener('change', (e) => {
    const musicFile = e.target.value;
    localStorage.setItem('cfg_music', musicFile);
    if (musicFile === 'none') {
      bgMusic.pause();
      bgMusic.src = '';
    } else {
      bgMusic.src = musicFile;
      bgMusic.play().catch(() => {});
    }
  });

  volumeSlider.addEventListener('input', (e) => {
    const val = e.target.value;
    volumeLabel.textContent = `Ses Düzeyi: %${val}`;
    bgMusic.volume = parseInt(val, 10) / 100;
    localStorage.setItem('cfg_volume', val);
  });

  bgInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
      bgNameDisplay.textContent = file.name;
      const reader = new FileReader();
      reader.onload = (event) => {
        const dataData = event.target.result;
        localStorage.setItem('cfg_bg_data', dataData);
        localStorage.setItem('cfg_bg_type', file.type);
        applyBackground(dataData, file.type);
      };
      reader.readAsDataURL(file);
    }
  });

  loadShortcuts();

  setTimeout(() => {
    initSettings();
  }, 2000);
});