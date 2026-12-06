import * as THREE from "three";

const canvas = document.querySelector("#background-canvas");
let renderer;

try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
} catch (error) {
  console.error("Impossible d'initialiser le fond WebGL EtiHos.", error);
  canvas.remove();
}

if (renderer) {
  const scene = new THREE.Scene();
  const sectionColors = {
    hero: { background: 0xffe2c5 },
    sites: { background: 0xd7f0d0 },
    apps: { background: 0xead8f3 },
    contact: { background: 0xffc6bb }
  };
  const backgroundColor = new THREE.Color(sectionColors.hero.background);
  const targetBackgroundColor = backgroundColor.clone();
  scene.background = backgroundColor;
  scene.fog = new THREE.Fog(backgroundColor.clone(), 8, 22);

  const camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 2.2, 8.5);
  camera.lookAt(0, 1.8, 0);

  const heroCopyBounds = document.querySelector(".hero-copy").getBoundingClientRect();
  const heroTitle = document.querySelector(".hero-copy h1");
  const titleTextRange = document.createRange();
  titleTextRange.selectNodeContents(heroTitle.firstChild);
  const firstLineBounds = titleTextRange.getBoundingClientRect();
  const titleWordBounds = heroTitle.querySelector(".title-word").getBoundingClientRect();
  const titleBounds = {
    left: Math.min(firstLineBounds.left, titleWordBounds.left),
    right: Math.max(firstLineBounds.right, titleWordBounds.right),
    top: Math.min(firstLineBounds.top, titleWordBounds.top),
    bottom: Math.max(firstLineBounds.bottom, titleWordBounds.bottom)
  };
  const cloudPaddingX = Math.min(55, window.innerWidth * 0.08);
  const cloudPaddingY = Math.min(95, window.innerHeight * 0.11);
  const cloudBounds = {
    left: Math.max(12, heroCopyBounds.left - cloudPaddingX),
    right: Math.min(window.innerWidth - 12, heroCopyBounds.right + cloudPaddingX),
    top: Math.max(160, heroCopyBounds.top - cloudPaddingY),
    bottom: Math.min(window.innerHeight - 96, heroCopyBounds.bottom + cloudPaddingY)
  };
  const titleCenterX = (titleBounds.left + titleBounds.right) / 2;
  const titleCenterY = (titleBounds.top + titleBounds.bottom) / 2;
  const titleExclusionRadiusX = (titleBounds.right - titleBounds.left) / 2 + Math.min(26, window.innerWidth * 0.06);
  const titleExclusionRadiusY = (titleBounds.bottom - titleBounds.top) / 2 + Math.min(42, window.innerHeight * 0.055);
  const cubePlacementRaycaster = new THREE.Raycaster();
  const cubePlacementPointer = new THREE.Vector2();
  const cubePlacementNormal = new THREE.Vector3();
  const cubePlacementPlane = new THREE.Plane();
  camera.getWorldDirection(cubePlacementNormal);
  cubePlacementPlane.setFromNormalAndCoplanarPoint(cubePlacementNormal, new THREE.Vector3(0, 1.8, 0));

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const cubeGroup = new THREE.Group();
  const cubeCount = 90;
  const cubeCloud = [];
  const cubePalette = [
    new THREE.Color(0x416b78),
    new THREE.Color(0x5f8f86),
    new THREE.Color(0x82a9a3),
    new THREE.Color(0xc0a06a)
  ];
  const cubeMaterial = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.48,
    metalness: 0.12
  });
  const cubeInstances = new THREE.InstancedMesh(
    new THREE.BoxGeometry(1, 1, 1),
    cubeMaterial,
    cubeCount
  );
  const cubeTransform = new THREE.Object3D();
  const cubeDirection = new THREE.Vector3();
  const burstCenter = new THREE.Vector3(0, 1.8, 0);
  cubeInstances.frustumCulled = false;
  cubeInstances.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

  for (let index = 0; index < cubeCount; index += 1) {
    const cubeColor = cubePalette[index % cubePalette.length].clone();
    cubeColor.offsetHSL(
      (Math.random() - 0.5) * 0.025,
      (Math.random() - 0.5) * 0.08,
      (Math.random() - 0.5) * 0.07
    );
    cubeInstances.setColorAt(index, cubeColor);
    let screenX;
    let screenY;
    let insideTitle;
    do {
      screenX = cloudBounds.left + Math.random() * (cloudBounds.right - cloudBounds.left);
      screenY = cloudBounds.top + Math.random() * (cloudBounds.bottom - cloudBounds.top);
      const offsetX = (screenX - titleCenterX) / titleExclusionRadiusX;
      const offsetY = (screenY - titleCenterY) / titleExclusionRadiusY;
      insideTitle = offsetX * offsetX + offsetY * offsetY < 1;
    } while (insideTitle);
    cubePlacementPointer.set(
      screenX / window.innerWidth * 2 - 1,
      1 - screenY / window.innerHeight * 2
    );
    cubePlacementRaycaster.setFromCamera(cubePlacementPointer, camera);
    const base = cubePlacementRaycaster.ray.intersectPlane(cubePlacementPlane, new THREE.Vector3());
    cubeDirection.set(
      (Math.random() - 0.5) * 2,
      (Math.random() - 0.5) * 2,
      (Math.random() - 0.5) * 2
    ).normalize();
    cubeCloud.push({
      base,
      scatter: cubeDirection.clone().multiplyScalar(2.5 + Math.random() * 3),
      burst: base.clone().sub(burstCenter).normalize().multiplyScalar(1.8 + Math.random() * 1.6),
      size: 0.035 + Math.random() * 0.065,
      phase: Math.random() * Math.PI * 2,
      speed: 0.35 + Math.random() * 0.55,
      rotation: new THREE.Euler(
        Math.random() * Math.PI,
        Math.random() * Math.PI,
        Math.random() * Math.PI
      ),
      rotationSpeed: new THREE.Vector3(
        (Math.random() - 0.5) * 0.35,
        (Math.random() - 0.5) * 0.35,
        (Math.random() - 0.5) * 0.35
      )
    });
  }
  cubeGroup.add(cubeInstances);
  scene.add(cubeGroup);

  scene.add(new THREE.AmbientLight(0xffffff, 0.15));

  const spotLight = new THREE.SpotLight(0xffffff, 85);
  spotLight.position.set(4.5, 5.5, 2.5);
  spotLight.angle = Math.PI / 4;
  spotLight.penumbra = 0.6;
  spotLight.decay = 1.6;
  spotLight.castShadow = true;
  spotLight.shadow.mapSize.set(window.innerWidth < 700 ? 1024 : 2048, window.innerWidth < 700 ? 1024 : 2048);
  spotLight.shadow.bias = -0.0005;
  spotLight.target.position.set(0, 1.8, 0);
  scene.add(spotLight, spotLight.target);

  const rimLight = new THREE.DirectionalLight(0xffffff, 0.25);
  rimLight.position.set(-5, 3, -2);
  scene.add(rimLight);

  const orbGroup = new THREE.Group();
  const orb = new THREE.Mesh(
    new THREE.SphereGeometry(0.15, 32, 32),
    new THREE.MeshStandardMaterial({
      color: 0xffb16f,
      emissive: 0xff873d,
      emissiveIntensity: 0.55,
      roughness: 0.28,
      metalness: 0.05
    })
  );
  orbGroup.add(orb);

  const orbGlowCanvas = document.createElement("canvas");
  orbGlowCanvas.width = 128;
  orbGlowCanvas.height = 128;
  const orbGlowContext = orbGlowCanvas.getContext("2d");
  const orbGlowGradient = orbGlowContext.createRadialGradient(64, 64, 0, 64, 64, 64);
  orbGlowGradient.addColorStop(0, "rgba(255, 183, 119, .28)");
  orbGlowGradient.addColorStop(0.24, "rgba(255, 139, 68, .08)");
  orbGlowGradient.addColorStop(1, "rgba(255, 139, 68, 0)");
  orbGlowContext.fillStyle = orbGlowGradient;
  orbGlowContext.fillRect(0, 0, 128, 128);

  const orbGlow = new THREE.Sprite(new THREE.SpriteMaterial({
    map: new THREE.CanvasTexture(orbGlowCanvas),
    color: 0xffa264,
    transparent: true,
    opacity: 0.3,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  }));
  orbGlow.scale.set(1.6, 1.6, 1);
  orbGroup.add(orbGlow);

  const orbLight = new THREE.PointLight(0xffa05a, 4, 7, 2);
  orbGroup.add(orbLight);
  scene.add(orbGroup);

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clock = new THREE.Clock();
  let currentScatter = 0;
  let targetScatter = 0;
  let currentBurst = 0;
  let orbitAngle = 2.45;
  let currentOrbitPhase = 0;
  let targetOrbitPhase = 0;
  let currentOrbitHeight = 1.8;
  let targetOrbitHeight = 1.8;
  let orbitRadius = getOrbitRadius();
  const orbitVerticalRadius = 1.4;
  const orbTargetPosition = new THREE.Vector3();
  const pointer = new THREE.Vector2();
  const raycaster = new THREE.Raycaster();
  const dragPlane = new THREE.Plane();
  const dragPlaneNormal = new THREE.Vector3();
  const dragPoint = new THREE.Vector3();
  const dragOffset = new THREE.Vector3();
  let isDraggingOrb = false;
  let activePointerId = null;
  let activePointerType = "";

  function updateCubeCloud(scatterAmount, elapsedTime, burstAmount = 0) {
    cubeCloud.forEach((cube, index) => {
      const floatOffset = Math.sin(elapsedTime * cube.speed + cube.phase) * 0.12;
      cubeTransform.position.set(
        cube.base.x + cube.scatter.x * scatterAmount + cube.burst.x * burstAmount,
        cube.base.y + cube.scatter.y * scatterAmount + cube.burst.y * burstAmount + floatOffset,
        cube.base.z + cube.scatter.z * scatterAmount + cube.burst.z * burstAmount
      );
      cubeTransform.rotation.set(
        cube.rotation.x + elapsedTime * cube.rotationSpeed.x,
        cube.rotation.y + elapsedTime * cube.rotationSpeed.y,
        cube.rotation.z + elapsedTime * cube.rotationSpeed.z
      );
      cubeTransform.scale.setScalar(cube.size);
      cubeTransform.updateMatrix();
      cubeInstances.setMatrixAt(index, cubeTransform.matrix);
    });
    cubeInstances.instanceMatrix.needsUpdate = true;
  }

  function getOrbitRadius() {
    return Math.max(1.8, Math.min(3.25, window.innerWidth / window.innerHeight * 3.4));
  }

  function angleDifference(target, current) {
    return Math.atan2(Math.sin(target - current), Math.cos(target - current));
  }

  function updateOrbPosition() {
    const angle = orbitAngle + currentOrbitPhase;
    orbTargetPosition.set(
      Math.cos(angle) * orbitRadius,
      currentOrbitHeight + Math.sin(angle) * orbitVerticalRadius,
      Math.sin(angle) * 0.2
    );
  }

  function randomizeOrbitalTarget(snap = false) {
    let nextPhase = Math.random() * Math.PI * 2;
    while (Math.abs(angleDifference(nextPhase, currentOrbitPhase)) < 0.65) {
      nextPhase = Math.random() * Math.PI * 2;
    }
    targetOrbitPhase = nextPhase;
    if (snap) {
      currentOrbitPhase = targetOrbitPhase;
      currentOrbitHeight = targetOrbitHeight;
    }
    updateOrbPosition();
    if (snap) orbGroup.position.copy(orbTargetPosition);
  }

  updateOrbPosition();
  orbGroup.position.copy(orbTargetPosition);

  function updatePointerRay(event) {
    pointer.x = event.clientX / window.innerWidth * 2 - 1;
    pointer.y = -(event.clientY / window.innerHeight) * 2 + 1;
    camera.updateMatrixWorld();
    scene.updateMatrixWorld(true);
    raycaster.setFromCamera(pointer, camera);
  }

  function isInteractiveTarget(target) {
    return target instanceof Element && target.closest("a, button, input, select, textarea, [role='button']");
  }

  function startOrbDrag(event) {
    if (event.button !== 0 || event.isPrimary === false || isDraggingOrb || isInteractiveTarget(event.target)) return;

    updatePointerRay(event);
    if (!raycaster.intersectObject(orbGroup, true).length) return;

    camera.getWorldDirection(dragPlaneNormal);
    dragPlane.setFromNormalAndCoplanarPoint(dragPlaneNormal, orbGroup.position);
    if (!raycaster.ray.intersectPlane(dragPlane, dragPoint)) return;

    dragOffset.copy(orbGroup.position).sub(dragPoint);
    isDraggingOrb = true;
    activePointerId = event.pointerId;
    activePointerType = event.pointerType;
    if (activePointerType === "touch") window.orbTouchGesture = true;
    document.body.style.cursor = "grabbing";
    event.preventDefault();
    event.stopPropagation();
  }

  function moveOrbPointer(event) {
    if (isDraggingOrb) {
      if (event.pointerId !== activePointerId) return;
      updatePointerRay(event);
      if (raycaster.ray.intersectPlane(dragPlane, dragPoint)) {
        orbGroup.position.copy(dragPoint).add(dragOffset);
        renderer.render(scene, camera);
      }
      event.preventDefault();
      return;
    }

    let overOrb = false;
    if (event.pointerType !== "touch" && !isInteractiveTarget(event.target)) {
      updatePointerRay(event);
      overOrb = raycaster.intersectObject(orbGroup, true).length > 0;
    }
    document.body.style.cursor = overOrb ? "grab" : "";
  }

  function stopOrbDrag(event) {
    if (!isDraggingOrb || (event && typeof event.pointerId === "number" && event.pointerId !== activePointerId)) return;
    const normalizedX = orbGroup.position.x / orbitRadius;
    const normalizedY = (orbGroup.position.y - currentOrbitHeight) / orbitVerticalRadius;
    currentOrbitPhase = angleDifference(Math.atan2(normalizedY, normalizedX), orbitAngle);
    targetOrbitPhase = currentOrbitPhase;
    updateOrbPosition();
    isDraggingOrb = false;
    activePointerId = null;
    activePointerType = "";
    document.body.style.cursor = "";
    if (prefersReducedMotion) {
      orbGroup.position.copy(orbTargetPosition);
      renderer.render(scene, camera);
    }
  }

  window.addEventListener("pointerdown", startOrbDrag, true);
  window.addEventListener("pointermove", moveOrbPointer, { passive: false });
  window.addEventListener("pointerup", stopOrbDrag);
  window.addEventListener("pointercancel", stopOrbDrag);
  window.addEventListener("blur", stopOrbDrag);

  window.addEventListener("portfolio:sectionchange", (event) => {
    targetScatter = event.detail.category ? 1 : 0;
    currentBurst = prefersReducedMotion ? 0 : 1;
    targetOrbitHeight = event.detail.category ? 2.15 : 1.8;
    const colors = sectionColors[event.detail.category || "hero"];
    targetBackgroundColor.setHex(colors.background);
    randomizeOrbitalTarget(prefersReducedMotion);
    if (prefersReducedMotion) {
      currentScatter = targetScatter;
      backgroundColor.copy(targetBackgroundColor);
      scene.background.copy(backgroundColor);
      scene.fog.color.copy(backgroundColor);
      updateCubeCloud(currentScatter, 0, currentBurst);
      renderer.render(scene, camera);
    }
  });

  function resizeScene() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    orbitRadius = Math.min(orbitRadius, getOrbitRadius());
    updateOrbPosition();
    if (prefersReducedMotion) orbGroup.position.copy(orbTargetPosition);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.render(scene, camera);
  }

  window.addEventListener("resize", resizeScene);

  function animate() {
    if (!prefersReducedMotion) {
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsedTime = clock.elapsedTime;
      backgroundColor.lerp(targetBackgroundColor, Math.min(1, delta * 1.1));
      scene.background.copy(backgroundColor);
      scene.fog.color.copy(backgroundColor);
      currentScatter += (targetScatter - currentScatter) * Math.min(1, delta * 1.8);
      currentBurst *= Math.exp(-delta * 2.5);
      updateCubeCloud(currentScatter, elapsedTime, currentBurst);
      if (!isDraggingOrb) orbitAngle += delta * 0.22;
      currentOrbitPhase += angleDifference(targetOrbitPhase, currentOrbitPhase) * Math.min(1, delta * 1.5);
      currentOrbitHeight += (targetOrbitHeight - currentOrbitHeight) * Math.min(1, delta * 1.2);
      updateOrbPosition();
      if (!isDraggingOrb) orbGroup.position.lerp(orbTargetPosition, 1 - Math.exp(-delta * 5));
      requestAnimationFrame(animate);
    } else if (!isDraggingOrb) {
      orbGroup.position.copy(orbTargetPosition);
    }
    renderer.render(scene, camera);
  }

  updateCubeCloud(0, 0);
  animate();
}
