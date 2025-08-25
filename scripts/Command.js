// カスタムコマンドを追加するファイル
import { world, system } from "@minecraft/server";
import { loadlist } from "./Blocks.js";
import * as forms from "./Forms.js";

// カスタムコマンドを作る
system.beforeEvents.startup.subscribe(data => {

  // 新しく保護区域を追加
  data.customCommandRegistry.registerCommand({
    name: "nbp:nbadd",
    description: "音ブロック保護アドオン: 新しい保護区域を追加",
    permissionLevel: 1,
    mandatoryParameters: [
      {
        name: "name",
        type: "String"
      },
      {
        name: "from",
        type: "Location"
      },
      {
        name: "to",
        type: "Location"
      }
    ]
  }, (origin, ...args) => {
    try {
      const nameid = args[0];
      const x1 = Math.floor(args[1].x);
      const x2 = Math.floor(args[2].x);
      const y1 = Math.floor(args[1].y);
      const y2 = Math.floor(args[2].y);
      const z1 = Math.floor(args[1].z);
      const z2 = Math.floor(args[2].z);

      // nameが存在するかを確認する
      if (world.getDynamicPropertyIds().includes(nameid)) {
        // 存在したらエラー
        return {
          status: 1,
          message: `${nameid} はすでに設定されています。`
        }
      }

      // ダイナミックプロパティに設定するデータを作る
      const setdata = JSON.stringify(
        {
          from: { x: x1, y: y1, z: z1 }, //始点
          to: { x: x2, y: y2, z: z2 },   //終点
          ignored: false                 //一時的に保護を無効化する設定
        }
      );

      // データをダイナミックプロパティにセット
      world.setDynamicProperty(nameid, setdata);

      // 保護区域リストを再読み込み
      loadlist();

      // コマンド処理おわり
      return {
        status: 0,
        message: `新しい保護区域 ${nameid} を${x1}, ${y1}, ${z1}から${x2}, ${y2}, ${z2}の範囲で追加しました。`
      }
    } catch(e) {
      // エラーが起こったらエラー表示
      return {
        status: 1,
        message: `エラーが発生したので処理に失敗しました。 (${e})`
      }
    }
  })


  // 保護区域を消す
  data.customCommandRegistry.registerCommand({
    name: "nbp:nbremove",
    description: "音ブロック保護アドオン: 保護区域を削除",
    permissionLevel: 1,
    mandatoryParameters: [
      {
        name: "name",
        type: "String"
      }
    ]
  }, (origin, ...args) => {
    try {
      const nameid = args[0];

      // nameが存在しないかを確認する
      if (!world.getDynamicPropertyIds().includes(nameid)) {
        // 存在しなかったらエラー
        return {
          status: 1,
          message: `${nameid} という名前の保護区域が見つかりません。`
        }
      }

      // セットされているダイナミックプロパティを消す
      world.setDynamicProperty(nameid);

      // 保護区域リストを再読み込み
      loadlist();

      // コマンド処理おわり
      return {
        status: 0,
        message: `保護区域 ${nameid} を削除しました。`
      }
    } catch(e) {
      // エラーが起こったらエラー表示
      return {
        status: 1,
        message: `エラーが発生したので処理に失敗しました。 (${e})`
      }
    }
  })

  // 保護区域の保護を一時無効化
  data.customCommandRegistry.registerCommand({
    name: "nbp:nbignore",
    description: "音ブロック保護アドオン: 保護区域を削除",
    permissionLevel: 1,
    mandatoryParameters: [
      {
        name: "name",
        type: "String"
      },
      {
        name: "ignore",
        type: "Boolean"
      }
    ]
  }, (origin, ...args) => {
    try {
      const nameid = args[0];
      const ignore = args[1];

      // nameが存在しないかを確認する
      if (!world.getDynamicPropertyIds().includes(nameid)) {
        // 存在しなかったらエラー
        return {
          status: 1,
          message: `${nameid} という名前の保護区域が見つかりません。`
        }
      }

      // セットされているダイナミックプロパティを取得
      let setdata = JSON.parse(world.getDynamicProperty(nameid));

      // 保護無効設定を更新
      setdata.ignored = ignore;

      // ダイナミックプロパティを更新
      world.setDynamicProperty(nameid, JSON.stringify(setdata));

      // 保護区域リストを再読み込み
      loadlist();

      // コマンド処理おわり
      return {
        status: 0,
        message: `保護区域 ${nameid} の保護${ignore ? "を一時的に無効に" : "を再開"}しました。`
      }
    } catch(e) {
      // エラーが起こったらエラー表示
      return {
        status: 1,
        message: `エラーが発生したので処理に失敗しました。 (${e})`
      }
    }
  })

  // 設定されている保護区域を見る
  data.customCommandRegistry.registerCommand({
    name: "nbp:nblist",
    description: "音ブロック保護アドオン: 設定されている保護区域を見る",
    permissionLevel: 1
  }, (origin, ...args) => {
    try {
      // リスト表示用の変数を用意
      let listtext = "設定されている保護区域は以下の通りです。\n------------\n";
      let count = 0;

      // ダイナミックプロパティを全部取得
      for (const name of world.getDynamicPropertyIds()) {
        const data = JSON.parse(world.getDynamicProperty(name));
        listtext += `§a${name}§r: ${data.from.x}, ${data.from.y}, ${data.from.z} 〜 ${data.to.x}, ${data.to.y}, ${data.to.z}${data.ignored ? " §6(一時無効)§r" : ""}\n`;
        count++;
      }

      // もし1個もなかったら
      if (count === 0) {
        // 1つもなかったと表示 (エラーとして)
        return {
          status: 1,
          message: "保護区域は設定されてません。"
        }
      }

      listtext += `------------\n以上、${count}個の保護区域を表示しました。`

      // コマンド処理おわり
      return {
        status: 0,
        message: listtext
      }
    } catch(e) {
      // エラーが起こったらエラー表示
      return {
        status: 1,
        message: `エラーが発生したので処理に失敗しました。 (${e})`
      }
    }
  })

  // 管理UIを表示
  data.customCommandRegistry.registerCommand({
    name: "nbp:nbopenmanager",
    description: "音ブロック保護アドオン: 管理UIを表示",
    permissionLevel: 1
  }, (origin, ...args) => {
    // プレイヤーかどうかを確認する
    if (!origin.sourceEntity) {return { status:1, message:"このコマンドはチャット画面からのみ実行できます。"}};
    if (origin.sourceEntity.typeId!=="minecraft:player") {return { status:1, message:"このコマンドはチャット画面からのみ実行できます。"}};

    try {
      // 管理画面フォームを出す
      system.run(() => {
        forms.managerForm(origin.sourceEntity);
      })

      // コマンド処理おわり
      return {
        status: 0
      }
    } catch(e) {
      // エラーが起こったらエラー表示
      return {
        status: 1,
        message: `エラーが発生したので処理に失敗しました。 (${e})`
      }
    }
  })
})