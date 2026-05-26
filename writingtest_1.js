let AnswerID = 0; //解答者ID
let hituatuFlg = "T"; //筆圧あり＝T、筆圧なし＝F
let pressureMax = 1; //筆圧Max
let pressureMin = 0; //筆圧Min

let Question = 1; //問題ID
let Page = 1; //ページ番号
let MaxPage = 1; //使用したページ数

var timeMinusflg = false; //計測中か否か
var Time = 900; //制限時間
var AnswerTime = 0; //解答時間
var TimeLeft = Time; //残り時間
var Timer; //時間計測用の関数
var kaisetu = 0; //解説モード(OFF=0,ON=1)
var checkValue = "mondai1";
let color = 0;

var pointerFlg = 0; //ペンが離れている(=0),接地(=1),書いている(=2)
var penflg = 1; //ペン(=1)とケシゴム(=-1)の切り替え
var px; //x座標
var py; //y座標
var pressure_con;

let currentEraserSize = 15; // 初期値

// 💡 円の情報を保持するオブジェクトをグローバルスコープで定義
let leftCircle = { x: 0, y: 0, r: 0 };
let rightCircle = { x: 0, y: 0, r: 0 };

var Data = {
  data: [],
  mondai1: {
    mondai1_1: [],
  },
};

var IMG = [
  ["image/white.jpg"],
  ["image/white.jpg"],
  ["image/white.jpg"],
  ["image/white.jpg"],
];

var currentStroke = []; // 現在のストロークのデータを保存する配列

document.oncontextmenu = function () {
  return false;
};

window.addEventListener("load", () => {
  let allStrokes = []; // すべてのストローク（Array of stroke）
  let leftStrokes = [];
  let rightStrokes = [];
  let redoStack = []; // Undoされたストローク（Redo用）
  sessionStorage.setItem("savedImage", "");

  // ... (localStorageからのデータ取得はそのまま) ...
  if (
    localStorage.getItem("AnswerID") !== null &&
    localStorage.getItem("hituatuFlg") !== null &&
    localStorage.getItem("pressureMax") !== null &&
    localStorage.getItem("pressureMin") !== null
  ) {
    AnswerID = localStorage.getItem("AnswerID");
    hituatuFlg = localStorage.getItem("hituatuFlg");
    pressureMax = parseFloat(localStorage.getItem("pressureMax"));
    pressureMin = parseFloat(localStorage.getItem("pressureMin"));
  }

  Data.data.push({ Max: pressureMax }, { Min: pressureMin });

  if (hituatuFlg == "F") {
    document.title = "テスト_タイプB";
  }

  const mainCanvas = document.getElementById("mainCanvas");
  const context = mainCanvas.getContext("2d");

  /**
   * 💡 変更点：円の位置と半径を、CSSではなくCanvasのサイズに基づいて計算する関数
   */
  function updateCirclePositions() {
    const canvasWidth = mainCanvas.width;
    const canvasHeight = mainCanvas.height;
    const canvasCenterX = canvasWidth / 2;
    const canvasCenterY = canvasHeight / 2;

    const circleDiameter = 400; // 円の直径
    const radius = circleDiameter / 2;
    const gap = 200; // 円と円の間のスペース

    // 円の中心座標を計算
    leftCircle = {
      x: canvasCenterX - radius - gap / 2,
      y: canvasCenterY,
      r: radius + 3, // 枠線分のバッファ
    };

    rightCircle = {
      x: canvasCenterX + radius + gap / 2,
      y: canvasCenterY,
      r: radius + 3, // 枠線分のバッファ
    };
  }

  document.getElementById("Time").innerHTML =
    "残り時間" +
    String(Math.floor(Time / 60)).padStart(2, "0") +
    ":" +
    String(Time % 60).padStart(2, "0");

  /**
   * 💡 変更点：初期ロード時の処理
   */
  // mainCanvasのサイズを先に設定
  mainCanvas.width = window.innerWidth;
  mainCanvas.height = window.innerHeight;

  // 円の位置を計算
  updateCirclePositions();

  // 背景と円を描画する
  redrawBasedOnSessionImage();

  penflg = 1;

  /**
   * 💡 変更点：リサイズ時の処理
   */
  window.addEventListener("resize", () => {
    mainCanvas.width = window.innerWidth;
    mainCanvas.height = window.innerHeight;
    updateCirclePositions(); // 円の位置を再計算
    redrawBasedOnSessionImage(); // Canvas全体を再描画
  });

  // ... (drawFromStrokes, drawPointer, addData, イベントリスナーなどは変更なし) ...
  //スライダーの値変更時に太さを反映
  const eraserSizeSlider = document.getElementById("eraserSize");
  const eraserSizeValueLabel = document.getElementById("eraserSizeValue");

  const drawFromStrokes = (strokes) => {
    strokes.forEach((points) => {
      points.forEach((point) => {
        const condition = point.condition;
        const pointerFlg =
          condition === "pointerdown"
            ? condition === "pointermove"
              ? 2
              : 0
            : 1;
        const isPen = point.penflg === 1;
        const x = point.coorX;
        const y = point.coorY;
        const pressure = point.pressure_be;
        const penColor = isPen
          ? getGrayscaleColorFromPressure(pressure)
          : "rgb(0, 0, 0)";
        const color = hituatuFlg === "T" ? penColor : "rgb(255, 255, 255)";
        const pointSize = point.size;
        context.lineWidth = pointSize;
        context.strokeStyle = color;
        context.globalCompositeOperation = isPen
          ? "source-over"
          : "source-over";

        //ペンを接地したら描画開始、ペンを離したら描画終了
        if (pointerFlg == "1") {
          //ペンを接地する
          pointerFlg = "2";
          if (penflg == 1) {
            //ペンモード
            context.beginPath();
            context.moveTo(x, y);
          }
          px = x;
          py = y;
        } else if (pointerFlg == "0") {
          //ペンを離す
        } else {
          //ペンを動かしている
          if (isPen) {
            //ペンモード
            context.beginPath();
            context.moveTo(px, py);
            context.lineTo(x, y);
            context.stroke();
            context.closePath();
            px = x;
            py = y;
          } else {
            //消しゴムモード
            // スライダーの初期値を表示に反映させる
            context.beginPath();
            context.arc(x, y, pointSize, 0, 2 * Math.PI);
            context.fillStyle = "rgba(255, 2555, 255, 0.3)";
            context.globalCompositeOperation = "source-over";
            context.fill();
          }
        }
      });
    });
  };

  //ーーーーーーーーーー

  // 筆記
  function drawPointer(e) {
    const rect = mainCanvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // 💡 修正：ハードコードされた座標を動的データに置き換え
    const insideLeft = inCircle(leftCircle.x, leftCircle.y, leftCircle.r, x, y);
    const insideRight = inCircle(
      rightCircle.x,
      rightCircle.y,
      rightCircle.r,
      x,
      y
    );

    // 描画対象の円を決める
    let targetCircle = null;
    if (insideLeft) targetCircle = leftCircle;
    if (insideRight) targetCircle = rightCircle;

    if (!targetCircle) {
      return; // どちらの円の中でもなければ描画しない
    }
    // ... (以降の描画ロジックは変更なし) ...
    if (e.pressure > 0.0 && kaisetu == 0) {
      if (penflg == 1) {
        context.lineWidth = 1;
        color = 0;

        if (hituatuFlg === "T") {
          color = getGrayscaleColorFromPressure(
            e.pressure,
            pressureMin,
            pressureMax
          );
        } else {
          color = "rgba(0, 0, 0, 1)";
        }
        context.strokeStyle = color;
        context.globalCompositeOperation = "source-over";
      } else {
        context.globalCompositeOperation = "source-over";
      }

      if (pointerFlg == "1") {
        pointerFlg = "2";
        if (penflg == 1) {
          context.beginPath();
          context.moveTo(x, y);
        }
        px = x;
        py = y;
      } else if (pointerFlg == "0") {
        if (currentStroke.length > 0) {
          currentStroke = [];
          redoStack = [];
        }
      } else {
        if (penflg == 1) {
          // 🎯 clip 適用
          context.save();
          context.beginPath();
          context.arc(
            targetCircle.x,
            targetCircle.y,
            targetCircle.r,
            0,
            Math.PI * 2
          );
          context.clip();

          context.beginPath();
          context.moveTo(px, py);
          context.lineTo(x, y);
          context.stroke();
          context.closePath();

          context.restore();

          px = x;
          py = y;
        } else {
          // 消しゴム
          eraserSizeValueLabel.textContent = currentEraserSize;
          context.save();
          context.beginPath();

          // 💡 修正点 1: クリッピング領域の半径を枠線の内側にする
          // 枠線の太さ(3px)とオフセット(2px)を考慮して半径を少し小さくします
          const clipRadius = targetCircle.r - 3.5;
          context.arc(
            targetCircle.x,
            targetCircle.y,
            clipRadius, // 半径を修正
            0,
            Math.PI * 2
          );
          context.clip();

          context.beginPath();
          context.arc(x, y, currentEraserSize, 0, 2 * Math.PI);
          if (hituatuFlg == "T") {
            context.fillStyle = "rgba(255, 255, 255, 0.3)";
          } else {
            context.fillStyle = "White";
          }
          context.globalCompositeOperation = "source-over";
          context.fill();

          context.restore();
        }
      }
    }
  }

  // スライダー変更時に反映
  eraserSizeSlider.addEventListener("input", function () {
    currentEraserSize = parseInt(this.value);
    eraserSizeValueLabel.textContent = currentEraserSize;
  });

  // (x,y) が円の中か判定
  function inCircle(cx, cy, r, px, py) {
    return (px - cx) ** 2 + (py - cy) ** 2 <= r ** 2;
  }

  // 筆圧を記録
  function addData(c, e) {
    if (!timeMinusflg) return;

    const rect = mainCanvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // 💡 修正：ハードコードされた座標を動的データに置き換え
    const insideLeft = inCircle(leftCircle.x, leftCircle.y, leftCircle.r, x, y);
    const insideRight = inCircle(
      rightCircle.x,
      rightCircle.y,
      rightCircle.r,
      x,
      y
    );

    if (!insideLeft && !insideRight) return; // 円外なら保存しない

    // ... (以降のデータ保存ロジックは変更なし) ...
    console.log("🖊️ addData pressure:", e.pressure);
    let dataobject = {
      condition: c,
      penflg: penflg,
      color: color,
      pressure_be: e.pressure,
      pressure_af: pressure_con,
      coorX: x,
      coorY: y,
      size: penflg === 1 ? 3 : currentEraserSize,
      timestamp: Date.now(),
    };
    currentStroke.push(dataobject);
  }

  mainCanvas.addEventListener("pointerdown", (e) => {
    // console.log("pointerdown", e);
    //ペンを接地したときに計測開始ボタンを押していなかった場合の警告
    if (timeMinusflg == false && kaisetu == 0) {
      alert("計測開始ボタンを押してください！");
    }

    drawPointer(e);
    addData("pointerdown", e);
    e.preventDefault();
    pointerFlg = 1;
  });

  mainCanvas.addEventListener("pointermove", (e) => {
    if (e.pressure > 0.0) {
      drawPointer(e);
      addData("pointermove", e);
      e.preventDefault();
    }
  });

  mainCanvas.addEventListener("pointerup", (e) => {
    drawPointer(e);
    addData("pointerup", e);
    pointerFlg = 0;
    e.preventDefault();

    if (currentStroke.length > 0) {
      const rect = mainCanvas.getBoundingClientRect();
      const lastPoint = currentStroke[currentStroke.length - 1];

      // 💡 修正：最後の点の座標で判定
      const insideLeft = inCircle(
        leftCircle.x,
        leftCircle.y,
        leftCircle.r,
        lastPoint.coorX,
        lastPoint.coorY
      );
      // const insideRight = inCircle(rightCircle.x, rightCircle.y, rightCircle.r, lastPoint.coorX, lastPoint.coorY); // insideLeftでなければrightと判断できる

      if (insideLeft) {
        leftStrokes.push(currentStroke);
      } else {
        rightStrokes.push(currentStroke);
      }
      allStrokes.push(currentStroke);
    }

    currentStroke = [];
    redoStack = [];
    sessionStorage.setItem("savedImage", mainCanvas.toDataURL());
  });

  //ペン→消しゴムボタンの表記変更
  document.getElementById("pen").onclick = function () {
    penflg = 1;
  };

  document.getElementById("eraser").onclick = function () {
    penflg = -1;
  };

  //計測開始
  document.getElementById("start").onclick = function () {
    const isIOS =
      typeof DeviceOrientationEvent.requestPermission === "function";
    if (!isIOS) {
      document.documentElement
        .requestFullscreen({ navigationUI: "show" })
        .then(() => {})
        .catch((err) => {
          alert(
            `An error occurred while trying to switch into fullscreen mode: ${err.message} (${err.name})`
          );
        });
    }
    document.getElementById("start").disabled = true;
    timeMinusflg = true;
    startTimer();
  };

  //タイマー開始
  function startTimer() {
    Timer = setInterval(function () {
      if (timeMinusflg == true) {
        AnswerTime++;
        TimeLeft = Time - AnswerTime;
        const minutes = Math.floor(TimeLeft / 60);
        const seconds = TimeLeft % 60;
        document.getElementById("Time").innerHTML =
          "残り時間　" +
          String(minutes).padStart(2, "0") +
          ":" +
          String(seconds).padStart(2, "0");
        if (TimeLeft == 0) {
          stopTimer();
        }
      }
    }, 1000);
  }

  //計測終了を押した場合
  document.getElementById("finish").onclick = function () {
    stopTimer();
    if (document.fullscreenElement) {
      document.exitFullscreen();
    }
  };

  // 💡 ストローク描画部分を別関数に分離
  function drawAllStrokes() {
    for (const stroke of allStrokes) {
      // ... (この中のロジックはほぼ同じですが、円の座標を動的に使います)
      if (stroke.length === 0) continue;

      for (let i = 1; i < stroke.length; i++) {
        const p1 = stroke[i - 1];
        const p2 = stroke[i];

        // 💡 修正：ここでも動的な円データを使用
        const insideLeft1 = inCircle(
          leftCircle.x,
          leftCircle.y,
          leftCircle.r,
          p1.coorX,
          p1.coorY
        );
        const insideRight1 = inCircle(
          rightCircle.x,
          rightCircle.y,
          rightCircle.r,
          p1.coorX,
          p1.coorY
        );

        if (!(insideLeft1 || insideRight1)) continue;

        if (p1.penflg === 1) {
          // ペンモード
          const alpha = getGrayscaleColorFromPressure(
            p2.pressure_be,
            pressureMin,
            pressureMax
          );
          context.strokeStyle = hituatuFlg === "T" ? alpha : "rgba(0,0,0,1)";
          context.lineWidth = 1; // ペンの太さを固定
          context.globalCompositeOperation = "source-over";

          context.beginPath();
          context.moveTo(p1.coorX, p1.coorY);
          context.lineTo(p2.coorX, p2.coorY);
          context.stroke();
        } else {
          // 消しゴムモード
          context.fillStyle = "white"; // 背景色で塗りつぶす
          context.globalCompositeOperation = "source-over"; // 通常描画

          context.beginPath();
          context.arc(p1.coorX, p1.coorY, p1.size, 0, 2 * Math.PI);
          context.fill();
        }
      }
    }
  }

  // ... (undoStroke, redoStroke, 筆圧調整、タイマー関連の関数はそのまま) ...
  // ただし、undo/redoは redrawCanvas を呼ぶように
  function undoStroke() {
    if (allStrokes.length > 0) {
      redoStack.push(allStrokes.pop());
      redrawBasedOnSessionImage(); // 変更
    }
  }

  function redoStroke() {
    if (redoStack.length > 0) {
      allStrokes.push(redoStack.pop());
      redrawBasedOnSessionImage(); // 変更
    }
  }

  // Undo/Redo/Resize用の再描画関数
  function redrawBasedOnSessionImage() {
    // 1. 背景と「円の塗り」を描画
    context.fillStyle = "#eee";
    context.fillRect(0, 0, mainCanvas.width, mainCanvas.height);

    context.beginPath();
    context.arc(leftCircle.x, leftCircle.y, leftCircle.r - 2, 0, Math.PI * 2);
    context.fillStyle = "white";
    context.fill();

    context.beginPath();
    context.arc(
      rightCircle.x,
      rightCircle.y,
      rightCircle.r - 2,
      0,
      Math.PI * 2
    );
    context.fillStyle = "white";
    context.fill();

    // 2. 全てのストローク（ペンと消しゴム）を描画
    drawAllStrokes();

    // 3. 最後に「円の枠線」を一番上に描画
    context.lineWidth = 3;
    context.strokeStyle = "#232323";

    context.lineCap = "round"; // 線の端を丸くする
    context.lineJoin = "round"; // 線の角を丸くする

    // 左の円の「枠線」
    context.beginPath();
    context.arc(leftCircle.x, leftCircle.y, leftCircle.r - 2, 0, Math.PI * 2);
    context.stroke();

    // 右の円の「枠線」
    context.beginPath();
    context.arc(
      rightCircle.x,
      rightCircle.y,
      rightCircle.r - 2,
      0,
      Math.PI * 2
    );
    context.stroke();
  }

  document.getElementById("undo-button").onclick = undoStroke;
  document.getElementById("redo-button").onclick = redoStroke;

  // ... (筆圧調整、タイマー関連の関数は変更なし) ...
  //筆圧調整ーーーーーーーー
  function normalizePressure(p, min, max) {
    if (max === min) return 1;
    const raw = (p - min) / (max - min);
    return Math.min(1, Math.max(0, raw));
  }

  function pressureToAlpha(norm) {
    // let curved;

    // if (norm <= 0.8) {
    //   // 前半：y = 1.75^x - 1 を 0〜0.8 にスケーリング
    //   const maxVal = Math.pow(1.75, 0.8) - 1;
    //   curved = ((Math.pow(1.75, norm) - 1) / maxVal) * 0.8;
    // } else {
    //   // 後半：0.8〜1.0 を急上昇させて 1 に近づける（2次関数）
    //   const x = (norm - 0.8) / 0.2; // x ∈ [0, 1]
    //   curved = 0.8 + (1 - 0.8) * Math.pow(x, 2); // = 0.8 + 0.2 * x²
    // }

    // return curved;

    //シグモイド関数

    // 入力を0〜1の範囲にクランプ（念のため）
    const x = Math.max(0, Math.min(1, norm));

    // Smoothstepの公式: 3x² - 2x³
    return x * x * (3 - 2 * x);
  }

  function getGrayscaleColorFromPressure(p, min, max) {
    const norm = normalizePressure(p, min, max);
    const alpha = pressureToAlpha(norm);
    return `rgba(0, 0, 0, ${alpha.toFixed(3)})`;
  }

  //-------------------------

  // 白背景付きで画像データを取得する関数
  function getCanvasWithWhiteBackground(canvas) {
    const tempCanvas = document.createElement("canvas");
    tempCanvas.width = canvas.width;
    tempCanvas.height = canvas.height;
    const ctx = tempCanvas.getContext("2d");

    // 白で塗りつぶす
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, tempCanvas.width, tempCanvas.height);

    // 元のCanvasの内容を描画
    ctx.drawImage(canvas, 0, 0);

    return tempCanvas.toDataURL("image/jpeg"); // JPEGにすれば透明部分は無くなる
  }

  //タイマー終了(計測終了)
  function stopTimer() {
    if (TimeLeft == 0) {
      alert("解答時間終了です");
    }
    try {
      // 解答時間の記録
      Data.data.push({ ["mondai" + Question + "_Time"]: AnswerTime });
      console.log("Data:", Data);

      // 画像保存（canvas → base64）
      console.log("保存対象画像", IMG[Question - 1][Page - 1]);
      // 画像保存（canvas → base64、白背景でJPEG化）
      IMG[Question - 1][Page - 1] = getCanvasWithWhiteBackground(mainCanvas);

      // ページごとの画像保存処理
      for (let i = 1; i <= MaxPage; i++) {
        const imageData = IMG[Question - 1][i - 1];
        console.log("IMAGE DATA" + imageData);

        if (!imageData) {
          console.warn(`画像データがありません: 問題${Question}, ページ${i}`);
          continue;
        }

        const link = document.createElement("a");
        link.href = imageData;
        link.download = `Output_${hituatuFlg}_${AnswerID}_Test_1.jpg`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
    } catch (error) {
      console.error("保存処理中にエラーが発生しました:", error);
    }

    //最後の計測が終ったらJSON出力
    try {
      kaisetu = 1;
      Data[checkValue]["mondai" + Question + "_" + Page].push(leftStrokes);
      Data[checkValue]["mondai" + Question + "_" + Page].push(rightStrokes);
      console.log(Data);

      var jsonData = JSON.stringify(Data, null, 2); // 見やすく整形
      var blob = new Blob([jsonData], { type: "application/json" });
      var link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = `Output_${hituatuFlg}_${AnswerID}_Test_1.json`;
      document.body.appendChild(link); // Safari対策
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(link.href); // メモリ開放
    } catch (e) {
      console.error("JSON出力中にエラー:", e);
    }

    //次の計測の準備
    clearInterval(Timer);
    resetTimer();
    // 1. 既存のボタンを非表示にする（任意）
    document.getElementById("start").style.display = "none";
    document.getElementById("finish").style.display = "none";

    // 2. 「次へ」ボタンを新しく作成
    const nextButton = document.createElement("button");
    nextButton.id = "next-page-button";
    nextButton.textContent = "次へ"; // ボタンに表示されるテキスト

    // 3. ボタンがクリックされた時の動作を設定
    nextButton.onclick = function () {
      window.location.href = "writingtest_2.html"; // 指定のページへ遷移
    };

    // 4. 作成したボタンをUIエリアに追加して表示
    document.getElementById("UI").appendChild(nextButton);
    // 🔼🔼🔼ここまでが追加部分🔼🔼🔼
  }

  //タイマーの初期化
  function resetTimer() {
    document.getElementById("start").disabled = false;
    timeMinusflg = false;
    AnswerTime = 0;
    TimeLeft = Time;
  }
});
