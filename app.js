const openCameraBtn = document.getElementById('openCamera');
const cameraContainer = document.getElementById('cameraContainer');
const video = document.getElementById('video');
const takePhotoBtn = document.getElementById('takePhoto');
const canvas = document.getElementById('canvas');
const gallery = document.getElementById('gallery');
const ctx = canvas.getContext('2d');

let stream = null;
let photos = []; 

async function openCamera() {
    try {
        const constraints = {
            video: { facingMode: { ideal: 'environment' } }
        };

        stream = await navigator.mediaDevices.getUserMedia(constraints);
        video.srcObject = stream;

        await new Promise(resolve => {
            video.onloadedmetadata = () => {
                video.play();
                resolve();
            };
        });

        cameraContainer.style.display = 'block';
        openCameraBtn.textContent = 'Cámara Abierta';
        openCameraBtn.disabled = true;

        console.log('Cámara abierta correctamente');
    } catch (error) {
        console.error('Error al acceder a la cámara:', error);
        alert('No se pudo acceder a la cámara. Asegúrate de dar permisos.');
    }
}

function takePhoto() {
    if (!stream) {
        alert('Primero debes abrir la cámara');
        return;
    }

    const destW = canvas.width;
    const destH = canvas.height;
    const destAspect = destW / destH;

    const srcW = video.videoWidth;
    const srcH = video.videoHeight;
    const srcAspect = srcW / srcH;

    let sx, sy, sw, sh;

    if (srcAspect > destAspect) {
        sh = srcH;
        sw = Math.round(sh * destAspect);
        sx = Math.round((srcW - sw) / 2);
        sy = 0;
    } else {
        sw = srcW;
        sh = Math.round(sw / destAspect);
        sx = 0;
        sy = Math.round((srcH - sh) / 2);
    }

    ctx.clearRect(0, 0, destW, destH);
    ctx.drawImage(video, sx, sy, sw, sh, 0, 0, destW, destH);

    const imageDataURL = canvas.toDataURL('image/png');
    photos.push(imageDataURL);
    addPhotoToGallery(imageDataURL);
}

function addPhotoToGallery(src) {
    const img = document.createElement('img');
    img.src = src;
    gallery.appendChild(img);

    gallery.scrollLeft = gallery.scrollWidth;
}

function closeCamera() {
    if (stream) {
        stream.getTracks().forEach(track => track.stop());
        stream = null;
        video.srcObject = null;

        cameraContainer.style.display = 'none';
        openCameraBtn.textContent = 'Abrir Cámara';
        openCameraBtn.disabled = false;

        console.log('Cámara cerrada');
    }
}

openCameraBtn.addEventListener('click', openCamera);
takePhotoBtn.addEventListener('click', takePhoto);
window.addEventListener('beforeunload', closeCamera);
