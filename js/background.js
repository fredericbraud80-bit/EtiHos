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
    hero: { background: 0x050505 },
    contact: { background: 0x050505 }
  };
  const backgroundColor = new THREE.Color(sectionColors.hero.background);
  const targetBackgroundColor = backgroundColor.clone();
  scene.background = backgroundColor;
  scene.fog = new THREE.Fog(backgroundColor.clone(), 8, 22);

  const camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 2.2, 8.5);
  camera.lookAt(0, 1.3, 0);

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

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(200, 150),
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      vertexShader: `
        varying vec3 vWorldPosition;
        void main() {
          vec4 worldPosition = modelMatrix * vec4(position, 1.0);
          vWorldPosition = worldPosition.xyz;
          gl_Position = projectionMatrix * viewMatrix * worldPosition;
        }
      `,
      fragmentShader: `
        varying vec3 vWorldPosition;
        void main() {
          float floorDepth = smoothstep(-15.0, 11.0, vWorldPosition.z);
          float sideFade = 1.0 - smoothstep(25.0, 100.0, abs(vWorldPosition.x));
          float horizonGlow = exp(-pow((vWorldPosition.z + 12.0) / 4.5, 2.0));
          vec3 floorTone = vec3(0.12, 0.12, 0.13) * horizonGlow;
          float opacity = max(floorDepth * sideFade * 0.9, horizonGlow * sideFade * 0.55);
          opacity = clamp(opacity + floorDepth * sideFade * 1.0, 0.0, 1.0);
          gl_FragColor = vec4(floorTone, opacity);
        }
      `
    })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, -0.05, -35);
  scene.add(floor);

  const cubeGroup = new THREE.Group();
  const cubeCount = 90;
  const cubeCloud = [];
  const cubePalette = [
    new THREE.Color(0xf5f2eb),
    new THREE.Color(0xc6ceda),
    new THREE.Color(0xe8e2d7),
    new THREE.Color(0xc79067)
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
    cubeColor.offsetHSL(0, 0, (Math.random() - 0.5) * 0.08);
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

  scene.add(new THREE.AmbientLight(0xaab9d6, 0.15));

  const spotLight = new THREE.SpotLight(0xffffff, 85);
  spotLight.color.set(0xffd9b8);
  spotLight.position.set(4.5, 5.5, 2.5);
  spotLight.angle = Math.PI / 4;
  spotLight.penumbra = 0.6;
  spotLight.decay = 1.6;
  spotLight.castShadow = true;
  spotLight.shadow.mapSize.set(window.innerWidth < 700 ? 1024 : 2048, window.innerWidth < 700 ? 1024 : 2048);
  spotLight.shadow.bias = -0.0005;
  spotLight.target.position.set(0, 1.8, 0);
  scene.add(spotLight, spotLight.target);

  const rimLight = new THREE.DirectionalLight(0x7d91b5, 0.25);
  rimLight.position.set(-5, 3, -2);
  scene.add(rimLight);

  const orbGroup = new THREE.Group();
  const orbColor = new THREE.Color(0xffd735);
  const targetOrbColor = orbColor.clone();
  const orb = new THREE.Mesh(
    new THREE.SphereGeometry(0.15, 32, 32),
    new THREE.MeshStandardMaterial({
      color: orbColor,
      emissive: orbColor,
      emissiveIntensity: 0.7,
      roughness: 0.28,
      metalness: 0.05
    })
  );
  orbGroup.add(orb);
  const orbHitArea = new THREE.Mesh(
    new THREE.SphereGeometry(0.34, 16, 16),
    new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false })
  );
  orbGroup.add(orbHitArea);

  const orbGlowCanvas = document.createElement("canvas");
  orbGlowCanvas.width = 128;
  orbGlowCanvas.height = 128;
  const orbGlowContext = orbGlowCanvas.getContext("2d");
  const orbGlowGradient = orbGlowContext.createRadialGradient(64, 64, 0, 64, 64, 64);
  orbGlowGradient.addColorStop(0, "rgba(255, 218, 55, .58)");
  orbGlowGradient.addColorStop(0.24, "rgba(255, 151, 46, .14)");
  orbGlowGradient.addColorStop(1, "rgba(255, 151, 46, 0)");
  orbGlowContext.fillStyle = orbGlowGradient;
  orbGlowContext.fillRect(0, 0, 128, 128);

  const orbGlow = new THREE.Sprite(new THREE.SpriteMaterial({
    map: new THREE.CanvasTexture(orbGlowCanvas),
    color: orbColor,
    transparent: true,
    opacity: 0.34,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  }));
  orbGlow.scale.set(2.5, 2.5, 1);
  orbGroup.add(orbGlow);

  const orbLight = new THREE.PointLight(0xffd735, 4.5, 11, 2);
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
  let currentOrbitHeight = getOrbitHeight(false);
  let targetOrbitHeight = currentOrbitHeight;
  let orbitRadius = getOrbitRadius();
  let orbitVerticalRadius = getOrbitVerticalRadius();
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
    const minRadius = window.innerWidth < 700 ? 0.8 : 1.8;
    const maxRadius = window.innerWidth < 700 ? 1.1 : 3.25;
    return Math.max(minRadius, Math.min(maxRadius, window.innerWidth / window.innerHeight * 3.4));
  }

  function getOrbitVerticalRadius() {
    return window.innerWidth < 700 ? 0.15 : 1.4;
  }

  function getOrbitHeight(category) {
    if (window.innerWidth < 700) return 2.3;
    return category ? 2.15 : 1.8;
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
    if (event.button !== 0 || event.isPrimary === false || isDraggingOrb) return;
    if (event.pointerType !== "touch" && isInteractiveTarget(event.target)) return;

    updatePointerRay(event);
    const hit = event.pointerType === "touch"
      ? raycaster.intersectObject(orbHitArea, false).length > 0
      : raycaster.intersectObject(orbGroup, true).length > 0;
    if (!hit) return;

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
  window.addEventListener("touchstart", (event) => {
    if (isDraggingOrb && activePointerType === "touch") event.preventDefault();
  }, { capture: true, passive: false });

  window.addEventListener("portfolio:sectionchange", (event) => {
    targetScatter = event.detail.category ? 1 : 0;
    currentBurst = prefersReducedMotion ? 0 : 1;
    targetOrbitHeight = getOrbitHeight(event.detail.category);
    const colors = sectionColors[event.detail.category] || sectionColors.hero;
    targetBackgroundColor.setHex(colors.background);
    targetOrbColor.setHex(event.detail.orbColor || 0xffd735);
    randomizeOrbitalTarget(prefersReducedMotion);
    if (prefersReducedMotion) {
      currentScatter = targetScatter;
      backgroundColor.copy(targetBackgroundColor);
      scene.background.copy(backgroundColor);
      scene.fog.color.copy(backgroundColor);
      orb.material.color.copy(targetOrbColor);
      orb.material.emissive.copy(targetOrbColor);
      orbGlow.material.color.copy(targetOrbColor);
      orbLight.color.copy(targetOrbColor);
      updateCubeCloud(currentScatter, 0, currentBurst);
      renderer.render(scene, camera);
    }
  });

  function resizeScene() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    orbitVerticalRadius = getOrbitVerticalRadius();
    orbitRadius = getOrbitRadius();
    targetOrbitHeight = getOrbitHeight(targetScatter);
    if (prefersReducedMotion) currentOrbitHeight = targetOrbitHeight;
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
      orbColor.lerp(targetOrbColor, Math.min(1, delta * 1.6));
      orb.material.color.copy(orbColor);
      orb.material.emissive.copy(orbColor);
      orbGlow.material.color.copy(orbColor);
      orbLight.color.copy(orbColor);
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
