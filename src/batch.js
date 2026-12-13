// 纸艺道具合批 — 把「同一份印花 + 同一份几何」的静态纸片合成一个 InstancedMesh。
//
// 场景里 1800+ 张纸片（树、灌木、花丛、长椅、灯柱…）每张都是一次 draw call，光主渲染通道就一千多次。
// 它们其实大量共享同一份印花材质与几何（H.printed 打印一次、H.popup 盖很多次），所以可以按
// (geometry, material) 分组，用 InstancedMesh 一次画完：draw call 从 O(件数) 降到 O(印花种类)。
//
// 这些纸片靠铰链展开（漫步唤醒 / 全园展开），所以不能把矩阵烘死：每帧渲染前把源 card 的
// matrixWorld 抄进实例矩阵即可（1800 次 4x4 拷贝 ≈ 0.1ms，远低于一千次 draw call 的开销）。
// 阴影投受、摆动、季节染色全部保持原样，因为实例用的是同一份几何和材质。
import * as THREE from 'three';

export function batchStaticCards({ scene, renderer, minCount = 4, cell = 9999, maxTris = 1e9, tag = '[batch]' }) {
  // 按空间格子分块：同一份印花在附近的几十张纸片合成一个实例网格，块与块之间仍能各自视锥剔除，
  // 否则一个覆盖全园的实例网格等于把被剔掉的三角形又全部顶回顶点流水线。
  const keyOf = (mesh) => {
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    if (!mats.length || mats.some((m) => !m)) return null;
    const e = mesh.matrixWorld.elements;
    const cx = Math.round(e[12] / cell), cz = Math.round(e[14] / cell);
    return `${cx},${cz}|${mesh.geometry.uuid}|${mats.map((m) => m.uuid).join(',')}|${mesh.castShadow ? 1 : 0}`;
  };

  scene.updateMatrixWorld(true);
  const groups = new Map();
  scene.traverse((o) => {
    if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh) return;
    if (!o.userData.batchable) return;
    if (o.children.length) return;              // 只收叶子网格（交叉卡的两片各自成实例）
    if (!o.geometry || !o.material) return;
    // 只合并"便宜"的纸片（花丛、草丛、灌木、小道具）：它们的三角形很少，丢掉视锥剔除也不心疼；
    // 树/建筑这类复杂卡片留在原处享受逐件剔除 —— 否则被剔掉的三角形会全部回到顶点流水线。
    const g = o.geometry;
    const tris = g.index ? g.index.count / 3 : (g.attributes.position ? g.attributes.position.count / 3 : 0);
    if (tris > maxTris) return;
    const k = keyOf(o);
    if (!k) return;
    let list = groups.get(k);
    if (!list) groups.set(k, (list = []));
    list.push(o);
  });

  const batches = [];
  let batchedCards = 0;
  for (const list of groups.values()) {
    if (list.length < minCount) continue;
    const src = list[0];
    const inst = new THREE.InstancedMesh(src.geometry, src.material, list.length);
    inst.castShadow = src.castShadow;
    inst.receiveShadow = src.receiveShadow;
    inst.frustumCulled = false;                 // 实例散在全园：整体剔除没有意义，逐实例又太贵
    inst.matrixAutoUpdate = false;
    inst.userData.batchSources = list;
    scene.add(inst);
    for (const m of list) m.visible = false;     // 源件只留下铰链与矩阵，本体交给实例
    batches.push(inst);
    batchedCards += list.length;
  }

  if (!batches.length) return { batches: 0, cards: 0 };

  // 渲染前同步（三次的 render 会先更新一次 matrixWorld，我们紧接着抄进实例矩阵，再交给真正的 render）
  const rawRender = renderer.render.bind(renderer);
  const hidden = new THREE.Matrix4().makeScale(0, 0, 0);   // 被 _tiny/俯瞰剔除的源件：实例缩到 0
  let syncing = false;
  renderer.render = (targetScene, camera) => {
    if (targetScene === scene && !syncing) {
      syncing = true;
      scene.updateMatrixWorld();
      for (const inst of batches) {
        const srcs = inst.userData.batchSources;
        for (let i = 0; i < srcs.length; i++) {
          const src = srcs[i];
          const owner = src.userData.batchOwner;
          inst.setMatrixAt(i, owner && !owner.visible ? hidden : src.matrixWorld);
        }
        inst.instanceMatrix.needsUpdate = true;
      }
      syncing = false;
    }
    rawRender(targetScene, camera);
  };

  // 场景自己已经更新过矩阵了，让 renderer 不必再走一遍全图（省一次 3400 对象的遍历）
  scene.matrixWorldAutoUpdate = false;

  const stats = { batches: batches.length, cards: batchedCards };
  if (typeof window !== 'undefined') window.__batchStats = stats;
  if (window.__papercraft && window.__papercraft.printStats) {
    console.info(`${tag} ${batchedCards} cards in ${batches.length} InstancedMesh (draw calls ${batchedCards} → ~${batches.length * 3})`);
  }
  return stats;
}
