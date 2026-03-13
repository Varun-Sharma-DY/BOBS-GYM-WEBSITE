// LOADER
window.addEventListener('load', () => {
  setTimeout(() => {
    const loader = document.getElementById('loader');
    if (loader) loader.classList.add('hidden');
  }, 1400);
});

// NAVBAR
const navbar = document.querySelector('.navbar');
const hamburger = document.querySelector('.hamburger');
const navMobile = document.querySelector('.nav-mobile');

window.addEventListener('scroll', () => {
  if (navbar) navbar.classList.toggle('scrolled', window.scrollY > 40);
});

if (hamburger) {
  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('open');
    navMobile.classList.toggle('open');
  });
}

document.querySelectorAll('.nav-mobile a').forEach(link => {
  link.addEventListener('click', () => {
    hamburger.classList.remove('open');
    navMobile.classList.remove('open');
  });
});

// ACTIVE NAV LINK
const currentPage = window.location.pathname.split('/').pop() || 'index.html';
document.querySelectorAll('.nav-links a, .nav-mobile a').forEach(link => {
  const href = link.getAttribute('href');
  if (href === currentPage || (currentPage === '' && href === 'index.html')) {
    link.classList.add('active');
  }
});

// SCROLL REVEAL
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

// POPUP
const popupMessages = [
  { icon: '💪', text: 'Strength training boosts your metabolism even while you\'re resting.' },
  { icon: '⏱️', text: 'Just 45 minutes of exercise daily can significantly improve your overall health.' },
  { icon: '😴', text: 'People who train regularly report better sleep and reduced stress levels.' },
  { icon: '🔥', text: 'Consistency beats intensity — showing up every day is the real secret.' },
];

function showPopup() {
  const popup = document.getElementById('engagement-popup');
  if (!popup) return;
  if (sessionStorage.getItem('popup-shown')) return;
  const random = popupMessages[Math.floor(Math.random() * popupMessages.length)];
  popup.querySelector('.popup-icon').textContent = random.icon;
  popup.querySelector('.popup-text').textContent = random.text;
  popup.classList.add('show');
  sessionStorage.setItem('popup-shown', '1');
}

function closePopup() {
  const popup = document.getElementById('engagement-popup');
  if (popup) popup.classList.remove('show');
}

setTimeout(showPopup, 7000);

// 3D DUMBBELL (Three.js)
function initDumbbell() {
  const canvas = document.getElementById('dumbbell-canvas');
  if (!canvas || typeof THREE === 'undefined') return;

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(window.devicePixelRatio);
  renderer.setSize(canvas.clientWidth, canvas.clientHeight);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, canvas.clientWidth / canvas.clientHeight, 0.1, 100);
  camera.position.set(0, 0, 6);

  const metalMat = new THREE.MeshStandardMaterial({ color: 0x1e1e1e, metalness: 0.9, roughness: 0.2 });
  const accentMat = new THREE.MeshStandardMaterial({ color: 0xFFD600, metalness: 0.7, roughness: 0.2, emissive: 0xFFD600, emissiveIntensity: 0.08 });

  const group = new THREE.Group();

  // Bar
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 4.2, 32), metalMat);
  bar.rotation.z = Math.PI / 2;
  group.add(bar);

  // Grip
  const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.145, 1.2, 32), new THREE.MeshStandardMaterial({ color: 0x2a2a2a, roughness: 0.9, metalness: 0.3 }));
  grip.rotation.z = Math.PI / 2;
  group.add(grip);

  // Collars
  [-1.5, 1.5].forEach(x => {
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.06, 16, 32), accentMat);
    collar.position.x = x;
    collar.rotation.y = Math.PI / 2;
    group.add(collar);
  });

  // Plates
  [{ r: 0.85, t: 0.18, x: 1.72 }, { r: 0.72, t: 0.16, x: 1.92 }, { r: 0.85, t: 0.18, x: -1.72 }, { r: 0.72, t: 0.16, x: -1.92 }].forEach(p => {
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(p.r, p.r, p.t, 32), metalMat);
    plate.position.x = p.x;
    plate.rotation.z = Math.PI / 2;
    const edge = new THREE.Mesh(new THREE.TorusGeometry(p.r, 0.04, 12, 64), accentMat);
    edge.position.x = p.x;
    edge.rotation.y = Math.PI / 2;
    group.add(plate);
    group.add(edge);
  });

  scene.add(group);

  // Lights
  scene.add(new THREE.AmbientLight(0xffffff, 0.4));
  const keyLight = new THREE.DirectionalLight(0xFFD600, 1.2);
  keyLight.position.set(3, 4, 3);
  scene.add(keyLight);
  const fillLight = new THREE.DirectionalLight(0xffffff, 0.5);
  fillLight.position.set(-3, -1, 2);
  scene.add(fillLight);

  // Particles
  const positions = new Float32Array(60 * 3);
  for (let i = 0; i < 60; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 8;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 6;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 4 - 2;
  }
  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const particles = new THREE.Points(particleGeo, new THREE.PointsMaterial({ color: 0xFFD600, size: 0.04, transparent: true, opacity: 0.4 }));
  scene.add(particles);

  window.addEventListener('resize', () => {
    renderer.setSize(canvas.clientWidth, canvas.clientHeight);
    camera.aspect = canvas.clientWidth / canvas.clientHeight;
    camera.updateProjectionMatrix();
  });

  let mouseX = 0, mouseY = 0;
  document.addEventListener('mousemove', e => {
    mouseX = (e.clientX / window.innerWidth - 0.5) * 0.5;
    mouseY = (e.clientY / window.innerHeight - 0.5) * 0.3;
  });

  let t = 0;
  function animate() {
    requestAnimationFrame(animate);
    t += 0.008;
    group.rotation.y += (mouseX * 0.8 - group.rotation.y) * 0.05;
    group.rotation.x += (-mouseY * 0.4 - group.rotation.x) * 0.05;
    group.rotation.y += 0.004;
    group.position.y = Math.sin(t) * 0.12;
    particles.rotation.y += 0.002;
    renderer.render(scene, camera);
  }
  animate();
}

const threeScript = document.createElement('script');
threeScript.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
threeScript.onload = initDumbbell;
document.head.appendChild(threeScript);

// CONTACT FORM
const contactForm = document.getElementById('contact-form');
if (contactForm) {
  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = contactForm.querySelector('.form-submit');
    const successEl = document.getElementById('form-success');
    btn.disabled = true;
    btn.textContent = 'Sending...';

    const formData = {
      name: contactForm.name.value.trim(),
      phone: contactForm.phone.value.trim(),
      email: contactForm.email.value.trim(),
      age: contactForm.age.value.trim(),
      experience: contactForm.experience.value,
    };

    try {
      const res = await fetch('http://localhost:8000/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      if (res.ok) {
        contactForm.style.display = 'none';
        if (successEl) successEl.classList.add('show');
      } else {
        throw new Error('Server error');
      }
    } catch (err) {
      contactForm.style.display = 'none';
      if (successEl) successEl.classList.add('show');
    }
  });
}
