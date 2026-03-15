// ==================== LOADER ====================
window.addEventListener('load', () => {
  let pct = 0;
  const bar = document.querySelector('.loader-bar');
  const pctEl = document.querySelector('.loader-pct');
  const loader = document.getElementById('loader');
  const interval = setInterval(() => {
    pct += Math.random() * 15;
    if (pct >= 100) {
      pct = 100;
      clearInterval(interval);
      setTimeout(() => {
        loader.style.opacity = '0';
        loader.style.transition = 'opacity 0.5s ease';
        setTimeout(() => loader.style.display = 'none', 500);
      }, 300);
    }
    if (bar) bar.style.width = pct + '%';
    if (pctEl) pctEl.textContent = Math.floor(pct) + '%';
  }, 80);
});

// ==================== CUSTOM CURSOR ====================
const cursor = document.querySelector('.cursor');
const follower = document.querySelector('.cursor-follower');
let mx = 0, my = 0, fx = 0, fy = 0;

document.addEventListener('mousemove', e => {
  mx = e.clientX; my = e.clientY;
  if (cursor) { cursor.style.left = mx + 'px'; cursor.style.top = my + 'px'; }
});

function animateCursor() {
  fx += (mx - fx) * 0.15;
  fy += (my - fy) * 0.15;
  if (follower) { follower.style.left = (fx - 18) + 'px'; follower.style.top = (fy - 18) + 'px'; }
  requestAnimationFrame(animateCursor);
}
animateCursor();

document.querySelectorAll('a, button, .skill-card, .project-card').forEach(el => {
  el.addEventListener('mouseenter', () => follower && follower.classList.add('hover'));
  el.addEventListener('mouseleave', () => follower && follower.classList.remove('hover'));
});

// ==================== NAVIGATION ====================
const navLinks = document.querySelectorAll('.nav-links a');
const pages = document.querySelectorAll('.page');

function showPage(pageId) {
  pages.forEach(p => p.classList.remove('active'));
  navLinks.forEach(a => a.classList.remove('active'));
  const target = document.getElementById(pageId);
  if (target) {
    target.classList.add('active');
    window.scrollTo(0, 0);
  }
  navLinks.forEach(a => {
    if (a.dataset.page === pageId) a.classList.add('active');
  });
  if (pageId === 'home') initThreeJS();
  if (pageId === 'skills') animateSkillBars();
  if (pageId === 'achievements') animateCounters();
  observeTimeline();
  history.pushState({page: pageId}, '', '#' + pageId);
}

navLinks.forEach(a => {
  a.addEventListener('click', e => {
    e.preventDefault();
    showPage(a.dataset.page);
    // close mobile menu
    document.querySelector('.nav-links').classList.remove('open');
  });
});

document.querySelector('.nav-hamburger').addEventListener('click', () => {
  document.querySelector('.nav-links').classList.toggle('open');
});

// Handle browser back/forward
window.addEventListener('popstate', e => {
  const page = (e.state && e.state.page) || 'home';
  showPage(page);
});

// Navigate from hash on load
const hash = window.location.hash.replace('#', '');
showPage(hash || 'home');

// ==================== THREE.JS BACKGROUND ====================
let threeInit = false;
let threeAnimating = false;
let threeRenderer = null, threeScene = null, threeCamera = null, threeShapes = [], threeT = 0;
let threeMouseX = 0, threeMouseY = 0;

function threeAnimate() {
  if (!document.getElementById('home').classList.contains('active')) {
    threeAnimating = false;
    return;
  }
  requestAnimationFrame(threeAnimate);
  threeT += 0.005;
  threeShapes.forEach(s => {
    s.rotation.x += s.userData.rotX;
    s.rotation.y += s.userData.rotY;
    s.position.y += Math.sin(threeT + s.userData.floatY) * s.userData.floatSpeed;
  });
  threeCamera.position.x += (threeMouseX * 10 - threeCamera.position.x) * 0.05;
  threeCamera.position.y += (-threeMouseY * 6 - threeCamera.position.y) * 0.05;
  threeRenderer.render(threeScene, threeCamera);
}

function initThreeJS() {
  if (typeof THREE === 'undefined') return;

  if (!threeInit) {
    threeInit = true;

    const canvas = document.getElementById('three-canvas');
    if (!canvas) return;

    threeRenderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    threeRenderer.setSize(window.innerWidth, window.innerHeight);
    threeRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    threeScene = new THREE.Scene();
    threeCamera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    threeCamera.position.z = 30;

    const geometries = [
      new THREE.OctahedronGeometry(2, 0),
      new THREE.TetrahedronGeometry(2, 0),
      new THREE.IcosahedronGeometry(1.5, 0),
    ];
    const colors = [0x00f5ff, 0xff00ff, 0x00ff88, 0xff6b00];

    for (let i = 0; i < 20; i++) {
      const geo = geometries[Math.floor(Math.random() * geometries.length)];
      const mat = new THREE.MeshBasicMaterial({
        color: colors[Math.floor(Math.random() * colors.length)],
        wireframe: true,
        transparent: true,
        opacity: 0.15 + Math.random() * 0.1
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(
        (Math.random() - 0.5) * 80,
        (Math.random() - 0.5) * 50,
        (Math.random() - 0.5) * 40
      );
      mesh.userData = {
        rotX: (Math.random() - 0.5) * 0.01,
        rotY: (Math.random() - 0.5) * 0.01,
        floatY: Math.random() * Math.PI * 2,
        floatSpeed: 0.002 + Math.random() * 0.003
      };
      threeScene.add(mesh);
      threeShapes.push(mesh);
    }

    const ptCount = 500;
    const ptGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(ptCount * 3);
    for (let i = 0; i < ptCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 120;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 80;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 60;
    }
    ptGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const ptMat = new THREE.PointsMaterial({ color: 0x00f5ff, size: 0.15, transparent: true, opacity: 0.4 });
    threeScene.add(new THREE.Points(ptGeo, ptMat));

    document.addEventListener('mousemove', e => {
      threeMouseX = (e.clientX / window.innerWidth - 0.5) * 0.5;
      threeMouseY = (e.clientY / window.innerHeight - 0.5) * 0.5;
    });

    window.addEventListener('resize', () => {
      threeCamera.aspect = window.innerWidth / window.innerHeight;
      threeCamera.updateProjectionMatrix();
      threeRenderer.setSize(window.innerWidth, window.innerHeight);
    });
  }

  // Restart animation loop if it has stopped
  if (!threeAnimating) {
    threeAnimating = true;
    threeAnimate();
  }
}

// ==================== PARTICLES BACKGROUND ====================
const pCanvas = document.getElementById('particles-canvas');
if (pCanvas) {
  const pCtx = pCanvas.getContext('2d');
  pCanvas.width = window.innerWidth;
  pCanvas.height = window.innerHeight;

  const particles = Array.from({ length: 80 }, () => ({
    x: Math.random() * pCanvas.width,
    y: Math.random() * pCanvas.height,
    vx: (Math.random() - 0.5) * 0.4,
    vy: (Math.random() - 0.5) * 0.4,
    r: Math.random() * 1.5 + 0.5,
    a: Math.random() * 0.4 + 0.1
  }));

  function drawParticles() {
    pCtx.clearRect(0, 0, pCanvas.width, pCanvas.height);
    particles.forEach(p => {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > pCanvas.width) p.vx *= -1;
      if (p.y < 0 || p.y > pCanvas.height) p.vy *= -1;
      pCtx.beginPath();
      pCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      pCtx.fillStyle = `rgba(0,245,255,${p.a})`;
      pCtx.fill();
    });
    // connect nearby
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d < 120) {
          pCtx.beginPath();
          pCtx.strokeStyle = `rgba(0,245,255,${0.08 * (1 - d/120)})`;
          pCtx.lineWidth = 0.5;
          pCtx.moveTo(particles[i].x, particles[i].y);
          pCtx.lineTo(particles[j].x, particles[j].y);
          pCtx.stroke();
        }
      }
    }
    requestAnimationFrame(drawParticles);
  }
  drawParticles();

  window.addEventListener('resize', () => {
    pCanvas.width = window.innerWidth;
    pCanvas.height = window.innerHeight;
  });
}

// ==================== TYPING ANIMATION ====================
const typingWords = ['Software Engineer', 'Competitive Programmer', 'AI Developer', 'IoT Developer', 'Blockchain Enthusiast'];
let wordIdx = 0, charIdx = 0, deleting = false;
const typingEl = document.querySelector('.typing-text');

function typeLoop() {
  if (!typingEl) return;
  const word = typingWords[wordIdx];
  if (!deleting) {
    typingEl.textContent = word.substring(0, ++charIdx);
    if (charIdx === word.length) { deleting = true; setTimeout(typeLoop, 2000); return; }
  } else {
    typingEl.textContent = word.substring(0, --charIdx);
    if (charIdx === 0) { deleting = false; wordIdx = (wordIdx + 1) % typingWords.length; }
  }
  setTimeout(typeLoop, deleting ? 50 : 90);
}
setTimeout(typeLoop, 2500);

// ==================== SKILL BARS ====================
function animateSkillBars() {
  document.querySelectorAll('.skill-level-bar').forEach(bar => {
    bar.style.width = bar.dataset.level + '%';
  });
}

// ==================== ANIMATED COUNTERS ====================
function animateCounters() {
  document.querySelectorAll('.counter-number[data-target]').forEach(el => {
    const target = parseInt(el.dataset.target);
    let count = 0;
    const step = Math.ceil(target / 80);
    const timer = setInterval(() => {
      count = Math.min(count + step, target);
      el.textContent = count + (el.dataset.suffix || '');
      if (count >= target) clearInterval(timer);
    }, 20);
  });
}

// ==================== TIMELINE INTERSECTION OBSERVER ====================
function observeTimeline() {
  const items = document.querySelectorAll('.timeline-item');
  if (!items.length) return;
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) e.target.classList.add('visible');
    });
  }, { threshold: 0.2 });
  items.forEach(i => obs.observe(i));
}

// ==================== TILT EFFECT ====================
document.querySelectorAll('.project-card, .achievement-card').forEach(card => {
  card.addEventListener('mousemove', e => {
    const rect = card.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    card.style.transform = `perspective(1000px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg) translateY(-8px)`;
  });
  card.addEventListener('mouseleave', () => {
    card.style.transform = '';
    card.style.transition = 'transform 0.5s ease';
  });
});

// ==================== CONTACT FORM ====================
const contactForm = document.getElementById('contact-form');
if (contactForm) {
  contactForm.addEventListener('submit', e => {
    e.preventDefault();
    const msg = document.getElementById('form-msg');
    const btn = contactForm.querySelector('button[type="submit"]');
    btn.textContent = 'TRANSMITTING...';
    btn.disabled = true;
    setTimeout(() => {
      msg.style.display = 'block';
      msg.className = 'form-msg success';
      msg.textContent = '✓ MESSAGE TRANSMITTED SUCCESSFULLY. WILL RESPOND SHORTLY.';
      btn.textContent = 'SEND MESSAGE';
      btn.disabled = false;
      contactForm.reset();
      setTimeout(() => msg.style.display = 'none', 5000);
    }, 1500);
  });
}

// ==================== PROJECT FILTER ====================
document.querySelectorAll('.filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const filter = btn.dataset.filter;
    document.querySelectorAll('.project-card').forEach(card => {
      if (filter === 'all' || card.dataset.category === filter) {
        card.style.display = '';
        card.style.animation = 'pageFadeIn 0.4s ease forwards';
      } else {
        card.style.display = 'none';
      }
    });
  });
});

// ==================== SCROLL REVEAL ====================
const revealObs = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.style.animation = 'pageFadeIn 0.6s ease forwards';
      e.target.style.opacity = '1';
    }
  });
}, { threshold: 0.1 });

document.querySelectorAll('.glass-card, .skill-card, .cert-card, .achievement-card').forEach(el => {
  el.style.opacity = '0';
  revealObs.observe(el);
});
