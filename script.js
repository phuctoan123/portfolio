const stage = document.querySelector("#three-stage");
const particleCanvas = document.querySelector("#particle-canvas");
const themeToggle = document.querySelector(".theme-toggle");
const floatingCards = Array.from(document.querySelectorAll("[data-depth]"));

let pointerX = 0;
let pointerY = 0;

const setTheme = (mode) => {
  const isDark = mode === "dark";
  document.body.classList.toggle("dark", isDark);
  themeToggle.setAttribute("aria-pressed", String(isDark));
  localStorage.setItem("portfolio-theme", mode);
};

const savedTheme = localStorage.getItem("portfolio-theme");
const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
setTheme(savedTheme || (prefersDark ? "dark" : "light"));

themeToggle.addEventListener("click", () => {
  setTheme(document.body.classList.contains("dark") ? "light" : "dark");
});

window.addEventListener("pointermove", (event) => {
  pointerX = (event.clientX / window.innerWidth - 0.5) * 2;
  pointerY = (event.clientY / window.innerHeight - 0.5) * 2;

  floatingCards.forEach((card) => {
    const depth = Number(card.dataset.depth || 0);
    card.style.setProperty("--px", `${pointerX * depth * 42}px`);
    card.style.setProperty("--py", `${pointerY * depth * 34}px`);
  });
});

const buildParticles = () => {
  if (!particleCanvas) return;

  const context = particleCanvas.getContext("2d");
  const particles = [];
  const particleCount = Math.min(88, Math.floor(window.innerWidth / 16));
  let width = 0;
  let height = 0;
  let frameId = 0;

  const resize = () => {
    const scale = window.devicePixelRatio || 1;
    width = window.innerWidth;
    height = window.innerHeight;
    particleCanvas.width = Math.floor(width * scale);
    particleCanvas.height = Math.floor(height * scale);
    particleCanvas.style.width = `${width}px`;
    particleCanvas.style.height = `${height}px`;
    context.setTransform(scale, 0, 0, scale, 0, 0);
  };

  const makeParticle = () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    size: Math.random() * 1.7 + 0.7,
    speed: Math.random() * 0.28 + 0.08,
    drift: Math.random() * 0.34 - 0.17,
    alpha: Math.random() * 0.34 + 0.12
  });

  const seed = () => {
    particles.length = 0;
    for (let index = 0; index < particleCount; index += 1) {
      particles.push(makeParticle());
    }
  };

  const draw = () => {
    context.clearRect(0, 0, width, height);
    const dark = document.body.classList.contains("dark");
    const color = dark ? "126, 235, 224" : "73, 91, 220";

    particles.forEach((particle, index) => {
      particle.y -= particle.speed;
      particle.x += particle.drift + pointerX * 0.05;

      if (particle.y < -12 || particle.x < -12 || particle.x > width + 12) {
        particles[index] = { ...makeParticle(), y: height + 12 };
      }

      context.beginPath();
      context.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
      context.fillStyle = `rgba(${color}, ${particle.alpha})`;
      context.fill();
    });

    frameId = requestAnimationFrame(draw);
  };

  resize();
  seed();
  draw();

  window.addEventListener("resize", () => {
    cancelAnimationFrame(frameId);
    resize();
    seed();
    draw();
  });
};

const fallbackStageMotion = () => {
  const sculpture = stage?.querySelector(".fallback-sculpture");
  if (!sculpture) return;

  const move = () => {
    sculpture.style.transform = `translate3d(${pointerX * 10}px, ${pointerY * 8}px, 0) rotateX(${pointerY * -5}deg) rotateY(${pointerX * 8}deg)`;
    requestAnimationFrame(move);
  };

  move();
};

const buildThreeSculpture = async () => {
  if (!stage) return false;

  try {
    const THREE = await Promise.race([
      import("https://esm.sh/three@0.164.1"),
      new Promise((_, reject) => {
        window.setTimeout(() => reject(new Error("Three.js timed out")), 1600);
      })
    ]);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, stage.clientWidth / stage.clientHeight, 0.1, 100);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    const group = new THREE.Group();
    const accentGroup = new THREE.Group();

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(stage.clientWidth, stage.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    stage.appendChild(renderer.domElement);

    camera.position.set(0, 0.35, 7.6);
    scene.add(group);
    scene.add(accentGroup);

    const glassMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xf6f1e7,
      metalness: 0.05,
      roughness: 0.18,
      transmission: 0.42,
      thickness: 0.75,
      transparent: true,
      opacity: 0.72,
      ior: 1.38
    });

    const indigoMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x5568ff,
      metalness: 0.28,
      roughness: 0.24,
      clearcoat: 0.7,
      clearcoatRoughness: 0.18
    });

    const tealMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x25b8aa,
      metalness: 0.18,
      roughness: 0.2,
      clearcoat: 0.8
    });

    const violetMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x9b6cff,
      metalness: 0.18,
      roughness: 0.22,
      clearcoat: 0.7
    });

    const torus = new THREE.Mesh(new THREE.TorusKnotGeometry(1.18, 0.2, 160, 18), glassMaterial);
    const core = new THREE.Mesh(new THREE.IcosahedronGeometry(1.18, 1), indigoMaterial);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.86, 0.035, 18, 160), tealMaterial);
    const shardOne = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), violetMaterial);
    const shardTwo = new THREE.Mesh(new THREE.TetrahedronGeometry(0.62, 0), tealMaterial);

    torus.rotation.set(0.52, 0.08, -0.62);
    core.scale.set(0.84, 0.84, 0.84);
    ring.rotation.set(1.15, 0.12, 0.42);
    shardOne.position.set(-1.92, -0.72, 0.74);
    shardTwo.position.set(1.82, 0.8, -0.38);

    group.add(torus, core, ring, shardOne, shardTwo);

    const dotMaterial = new THREE.MeshBasicMaterial({ color: 0x25b8aa, transparent: true, opacity: 0.58 });
    const dotGeometry = new THREE.SphereGeometry(0.018, 8, 8);

    for (let index = 0; index < 90; index += 1) {
      const dot = new THREE.Mesh(dotGeometry, dotMaterial);
      const radius = 2.4 + Math.random() * 2.4;
      const angle = Math.random() * Math.PI * 2;
      dot.position.set(
        Math.cos(angle) * radius,
        (Math.random() - 0.5) * 3.2,
        Math.sin(angle) * radius
      );
      accentGroup.add(dot);
    }

    const hemiLight = new THREE.HemisphereLight(0xffffff, 0xc7b8ff, 2.1);
    const keyLight = new THREE.DirectionalLight(0xffffff, 3.2);
    const rimLight = new THREE.PointLight(0x25b8aa, 18, 12);
    keyLight.position.set(3.4, 4.6, 5.2);
    rimLight.position.set(-3.5, -1.2, 2.6);
    scene.add(hemiLight, keyLight, rimLight);

    stage.classList.add("three-ready");
    const fallback = stage.querySelector(".fallback-sculpture");
    if (fallback) fallback.style.display = "none";

    const resize = () => {
      const width = stage.clientWidth || 600;
      const height = stage.clientHeight || 600;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };

    const animate = () => {
      const time = performance.now() * 0.001;
      group.rotation.y = time * 0.22 + pointerX * 0.18;
      group.rotation.x = Math.sin(time * 0.55) * 0.12 + pointerY * 0.12;
      group.position.y = Math.sin(time * 0.8) * 0.14;
      accentGroup.rotation.y = -time * 0.05;
      accentGroup.rotation.x = pointerY * 0.04;
      renderer.render(scene, camera);
      requestAnimationFrame(animate);
    };

    resize();
    animate();
    window.addEventListener("resize", resize);
    return true;
  } catch (error) {
    fallbackStageMotion();
    return false;
  }
};

buildParticles();
buildThreeSculpture();
