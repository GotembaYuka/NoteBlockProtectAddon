// フォームを表示するファイル
import { world } from "@minecraft/server";
import { ActionFormData, MessageFormData, ModalFormData } from "@minecraft/server-ui";
import { loadlist } from "./Blocks.js";

// 2つの座標の中央座標を取得する関数
function getMidpoint(start, end) {
  return {
    x: (start.x + end.x) / 2,
    y: (start.y + end.y) / 2,
    z: (start.z + end.z) / 2
  };
}

// 管理画面フォーム
export function managerForm(player) {
  const ui = new ActionFormData();
  ui.title("音ブロック保護アドオン");
  ui.body("項目を選んでください。");
  ui.button("保護区域リスト", "textures/ui/advanced_glyph_color");
  ui.button("コマンドの使い方", "textures/items/book_written");
  ui.divider();
  ui.label("§l§b《アドオンについて》");
  ui.label("音ブロック保護アドオン\n作者: Yuka0813");
  ui.label("このアドオンは音ブロックの作品を悪いヤツ(?)から守るアドオンです!!");
  ui.label("何かあったらごて鯖までよろしくお願いします!");
  ui.label("〉 §adiscord.gg/7SnjrqKQeS§r 〈");
  ui.divider();
  ui.label("§l§c《データを削除》");
  ui.label("このアドオンをもう使わない場合は、データを完全削除してください!");
  ui.button("アドオンのデータを完全削除", "textures/ui/trash");
  ui.show(player).then(({canceled, selection}) => {
    if (canceled) return;
    
    // 保護区域リスト
    if (selection === 0) {
      nblistForm(player);
    }

    // コマンドの使い方
    if (selection === 1) {
      const ui = new ModalFormData();
      ui.title("音ブロック保護アドオン")
      ui.label("このアドオンは、コマンドを使って音ブロックの保護区域を追加したり削除できます!\nここで、そのコマンドの一覧と使い方を見れます!");
      ui.divider();
      ui.label("§b新しい保護区域を追加\n§e/nbadd §a<name> <from> <to>");
      ui.label("§aname§r: 保護区域の名前\n§afrom§r: 保護区域の始点座標\n§ato§r: 保護区域の終点座標");
      ui.label("新しい保護区域を追加します。\n指定した保護区域の名前が既に存在する場合、エラーになります。");
      ui.divider();
      ui.label("§b保護区域を削除\n§e/nbremove §a<name>");
      ui.label("§aname§r: 保護区域の名前");
      ui.label("設定した保護区域を削除します。\n指定した保護区域の名前が存在しない場合、エラーになります。");
      ui.divider();
      ui.label("§b保護区域の保護を一時無効化\n§e/nbignore §a<name> <ignore>");
      ui.label("§aname§r: 保護区域の名前\n§aignore§r: 一時無効化の設定(trueかfalse)");
      ui.label("指定した保護区域の保護を一時無効化または再有効化します。\n一時無効化の設定をtrueにすれば、保護が一時的に無効になり、音ブロックを編集できます。\nfalseにすると、再度保護が有効になり、音ブロックを編集できなくなります。\n指定した保護区域の名前が存在しない場合、エラーになります。");
      ui.divider();
      ui.label("§b保護区域の一覧を表示\n§e/nblist");
      ui.label("設定されている保護区域を一覧表示します。\n保護区域が1個もない場合、エラーになります。");
      ui.divider();
      ui.label("§b管理画面を表示\n§e/nbopenmanager");
      ui.label("アドオンの管理画面を表示します。");
      ui.submitButton("gui.ok");
      ui.show(player);
    }

    // アドオンのデータを完全削除
    if (selection === 2) {
      const ui = new MessageFormData();
      ui.title("音ブロック保護アドオン");
      ui.body("ワールドからアドオンのデータを全部消します。\n設定されている保護区域が全て削除されます!\nこの操作は取り消すことができません!!\n\n本当にいいですか?");
      ui.button1("gui.ok");
      ui.button2("gui.cancel");
      ui.show(player).then(({ canceled, selection }) => {
        if (canceled || selection === 1) return;
      
        // ダイナミックプロパティを全て消す
        world.clearDynamicProperties();
        player.sendMessage("保護区域を全て消しました。");

        // 保護区域リストを再読み込み
        loadlist();
      
        return;
      })
    }
  })
}

function nblistForm(player) {
  const ui = new ActionFormData();
  ui.title("音ブロック保護アドオン");
  
  // 保護区域リストを取得
  const nblist = world.getDynamicPropertyIds();

  // もし1つもなかったら
  if (nblist.length === 0) {
    ui.body("保護区域が設定されていません。\n/nbaddコマンドで保護区域を追加してください!");
    ui.button("gui.ok");
    ui.show(player);
    return;
  }

  ui.body("設定を変えたい保護区域を選んでください!\n追加したい場合は/nbaddコマンドを使ってください!");

  // ボタンを設置
  for (const name of nblist) {
    ui.button(name);
  }

  ui.show(player).then(({canceled, selection}) => {
    if (canceled) return;

    // 押されたボタンの保護区域を取得
    const name = nblist[selection];
    const data = JSON.parse(world.getDynamicProperty(name));
    const ui = new ActionFormData();
    ui.title("音ブロック保護アドオン");
    ui.body(`${name}\n範囲: ${data.from.x}, ${data.from.y}, ${data.from.z} 〜 ${data.to.x}, ${data.to.y}, ${data.to.z}${data.ignored ? "\n\n保護は一時無効化されています。" : ""}`);
    ui.button("tpする","textures/items/compass_item");
    ui.button("保護区域の名前を変える", "textures/items/name_tag");
    ui.button(data.ignored ? "保護を有効化" : "保護を一時無効化", "textures/ui/lock_color");
    ui.button("保護区域を削除", "textures/ui/crossout");
    ui.show(player).then(({canceled, selection}) => {
      if (canceled) return;

      // tpする
      if (selection === 0) {
        player.teleport(getMidpoint(data.from, data.to));
        player.sendMessage(`保護区域 ${name} にテレポートしました。`);
      }

      // 保護区域の名前を変える
      if (selection === 1) {
        const ui = new ModalFormData();
        ui.title("音ブロック保護アドオン");
        ui.textField(`保護区域の名前を変えることができます!`, name, {defaultValue: name});
        ui.submitButton("gui.ok");
        ui.show(player).then(({canceled, formValues}) => {
          if (canceled) return;

          const newname = formValues[0];
          
          // 空欄or同じだったら取り消し
          if (newname === "" || newname === name) return;

          // もし指定された名前がもうすでにあったら
          if (world.getDynamicPropertyIds().includes(newname)) {
            player.sendMessage(`§c${newname} はすでに設定されています。`);
            return;
          }

          // 新しい名前でセットした後、古い名前のダイナミックプロパティを消す
          world.setDynamicProperty(newname, JSON.stringify(data));
          world.setDynamicProperty(name);

          // 保護区域リストを再読み込み
          loadlist();

          player.sendMessage(`保護区域 ${name} の名前を ${newname} に変更しました。`);
        })
      }

      // 保護を有効化or一時無効化
      if (selection === 2) {
        // 値の更新
        if (data.ignored) {
          data.ignored = false;
        } else {
          data.ignored = true;
        }

        // ダイナミックプロパティの更新
        world.setDynamicProperty(name, JSON.stringify(data));
        
        // 保護区域リストを再読み込み
        loadlist();

        player.sendMessage(`保護区域 ${name} の保護${data.ignored ? "を一時的に無効に" : "を再開"}しました。`)
      }

      // 保護区域を削除
      if (selection === 3) {
        const ui = new MessageFormData();
        ui.title("音ブロック保護アドオン");
        ui.body(`保護区域 ${name} を削除しますか?\nこの操作は取り消すことができません!!`);
        ui.button1("gui.ok");
        ui.button2("gui.cancel");
        ui.show(player).then(({ canceled, selection }) => {
          if (canceled || selection === 1) return;
        
          // ダイナミックプロパティを消す
          world.setDynamicProperty(name);
        
          // 保護区域リストを再読み込み
          loadlist();

          player.sendMessage(`保護区域 ${name} を削除しました。`);
          return;
        })
      }
    })
  })
}