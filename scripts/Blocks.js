// ブロックのイベントを管理するファイル
import { world } from "@minecraft/server";

// 保護区域リスト
let nblist = [];

// 保護区域リストを読み込む関数
export function loadlist() {
  nblist = [];
  for (const name of world.getDynamicPropertyIds()) {
    nblist.push(JSON.parse(world.getDynamicProperty(name)));
  }
}

//以下は、指定されたXYZ座標が「始点」と「終点」で定義される範囲内にあるかどうかを判定して
//true または false を返す JavaScript 関数です。 by ChatGPT
export function isWithinRange(start, end, target) {
  const minX = Math.floor(Math.min(start.x, end.x));
  const maxX = Math.floor(Math.max(start.x, end.x));
  const minY = Math.floor(Math.min(start.y, end.y));
  const maxY = Math.floor(Math.max(start.y, end.y));
  const minZ = Math.floor(Math.min(start.z, end.z));
  const maxZ = Math.floor(Math.max(start.z, end.z));
  const tarX = Math.floor(target.x);
  const tarY = Math.floor(target.y);
  const tarZ = Math.floor(target.z);

  return (
    tarX >= minX && tarX <= maxX &&
    tarY >= minY && tarY <= maxY &&
    tarZ >= minZ && tarZ <= maxZ
  );
}

// 指定の座標が保護されてるかを取得
export function testlist(target) {
  for (const protect of nblist) {
    if (protect.ignored) continue;
    if (isWithinRange(protect.from, protect.to, target)) return true;
  }
  return false;
}

// ワールドを読み込んだら保護区域リストを取得
world.afterEvents.worldLoad.subscribe(() => {
  loadlist();
})

// プレイヤーがブロックを壊したとき
world.beforeEvents.playerBreakBlock.subscribe(data => {
  const block = data.block;

  // もし保護区域内だったら行動を取り消す
  if (testlist(block.location)) data.cancel = true;
})

// プレイヤーがブロックを右クリックしたとき
world.beforeEvents.playerInteractWithBlock.subscribe(data => {
  const block = data.block;

  // もしブロックが音ブロックもしくはレッドストーン反復装置だったら
  if (block.typeId.match(/^minecraft:noteblock|^minecraft:powered_repeater|^minecraft:unpowered_repeater/)) {
    // もし保護区域内だったら行動を取り消す
    if (testlist(block.location)) data.cancel = true;
  }
})