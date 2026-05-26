let AnswerID = 0; //解答者ID
let hituatuFlg = "T"; //筆圧あり＝T、筆圧なし＝F
let pressureMax = 1; //筆圧Max
let pressureMin = 0; //筆圧Min

let Question = 1; //問題ID
let Page = 1; //ページ番号
let MaxPage = 1; //使用したページ数

var timeMinusflg = false; //計測中か否か
var Time = 3600; //制限時間
var AnswerTime = 0; //解答時間
var TimeLeft = Time; //残り時間
var Timer; //時間計測用の関数
var kaisetu = 0; //解説モード(OFF=0,ON=1)
let color = 0;

var pointerFlg = 0; //ペンが離れている(=0),接地(=1),書いている(=2)
var penflg = 1; //ペン(=1)とケシゴム(=-1)の切り替え
var px; //x座標
var py; //y座標
var pressure_con;

let currentEraserSize = 15; // 初期値

var Data = {
  data: [],
  mondai1: {
    mondai1_1: [],
  } /*,
    "mondai2":{
        "mondai2_1":[]
    },
    "mondai3":{
        "mondai3_1":[]
    },
    "mondai4":{
        "mondai4_1":[]
    }*/,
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
  let redoStack = []; // Undoされたストローク（Redo用）
  sessionStorage.setItem("savedImage", "");

  //test.jsからID,筆圧のMax,Minを取得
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

  console.log(AnswerID);
  console.log(hituatuFlg);
  console.log(pressureMax);
  console.log(pressureMin);
  console.log(kaisetu);

  if (hituatuFlg == "F") {
    document.title = "テスト_タイプB";
  }

  //1問目の画像取得（ロード時）
  let checkValue = "mondai1";
  var img = new Image();
  img.src = IMG[0][0];

  const mainCanvas = document.getElementById("mainCanvas");
  const context = mainCanvas.getContext("2d");
  //document.getElementById("Tiptext").style.display = "none";
  //document.getElementById("Qimg").style.display = "none" ;
  // document.getElementById("back").disabled = true;

  document.getElementById("Time").innerHTML =
    "残り時間　" +
    String(Math.floor(Time / 60)).padStart(2, "0") +
    ":" +
    String(Time % 60).padStart(2, "0");

  /*$(document).ready(function () {
        $('input[type=radio][name="question"]').change(function () {
            checkValue = $(this).val();
            if(kaisetu==0){
            document.getElementById("Tiptext").style.display = "none";
            document.getElementById("Qimg").style.display = "none" ;
            }
            Page = 1;
            MaxPage =1;
            document.getElementById("back").disabled = true;
            document.getElementById("Time").innerHTML = "残り時間　" + String(Math.floor(Time/60)).padStart(2, '0') + ":" + String(Time%60).padStart(2, '0');
            //問題の種類変更
            if (checkValue == "mondai1") {
                Question = 1;
                document.getElementById("Tiptext").innerHTML = "<b>問題1：</b>図のように、長方形から1辺2cmの正方形を切り取った図形の外側を、<br>直径2cmの円が辺に沿って1周するとき、円の通る部分の<B><U>面積</U></B>を求めて下さい。";
                document.getElementById("Qimg").innerHTML = "<img src='image/heart_pre.jpeg' width = 450 height = 300>"; 
            } else if (checkValue == "mondai2") {
                Question = 2;
                document.getElementById("Tiptext").innerHTML = "<b>問題2：</b>図のように、直径4cmの円が、1辺の長さが6cmの正三角形の周りを1周するとき、円が通った部分の<B><U>面積</U></B>を求めて下さい。";
                document.getElementById("Qimg").innerHTML = "<img src='image/heart_pre.jpeg'>"; 
            } else if (checkValue == "mondai3") {
                Question = 3;
                document.getElementById("Tiptext").innerHTML = "<b>問題3：</b>図のように、1辺4cmの正方形の周りを1辺4cmの正三角形ABCが滑らないように回転し、㋐から㋑まで移動したとき、<B>点B</B>が動いた<B><U>距離</U></B>を求めて下さい。";
                document.getElementById("Qimg").innerHTML = "<img src='image/mondai3.png'>"; 
            } else if (checkValue == "mondai4") {
                Question = 4;
                document.getElementById("Tiptext").innerHTML = "<b>問題4：</b>図のように、長方形ABCD(AB=6cm、BC=8cm、AC=10cm)が直線ℓ上を滑らないように回転し、再び辺ABが直線ℓ上に来るまで回転したとき、<B>点A</B>が動いた<B><U>距離</U></B>を求めて下さい。";
                document.getElementById("Qimg").innerHTML = "<img src='image/mondai4.png'width = 450 height = 300>"; 
            }

            img.src = IMG[Question-1][0];
        });
    });*/

  //問題画像を枠に収める
  img.onload = function () {
    mainCanvas.width = window.innerWidth;
    mainCanvas.height = window.innerHeight;
    context.drawImage(img, 0, 0, mainCanvas.width, mainCanvas.height);
    penflg = 1;
    document.getElementById("text").innerHTML = "ペン→消しゴム";
  };

  window.addEventListener("resize", () => {
    mainCanvas.width = window.innerWidth;
    mainCanvas.height = window.innerHeight;
    // 必要に応じて再描画やimgの再読み込み処理をここに
    const savedImage = sessionStorage.getItem("savedImage");
    const img = new Image();
    img.src = savedImage;
    img.onload = function () {
      context.drawImage(img, 0, 0, mainCanvas.width, mainCanvas.height);
    };
    // drawFromStrokes(savedImage)
  });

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

  //筆記
  function drawPointer(e) {
    const rect = mainCanvas.getBoundingClientRect();
    const x = e.screenX - rect.left;
    const y = e.clientY - rect.top;
    {
      rect.height;
    }
    {
      mainCanvas.clientHeight;
    }

    //筆圧が0より大きい場合描画する
    if (e.pressure > 0.0 && kaisetu == 0) {
      if (penflg == 1) {
        //ペンモード
        context.lineWidth = 1;
        color = 0;

        if (hituatuFlg === "T") {
          color = getGrayscaleColorFromPressure(
            e.pressure,
            pressureMin,
            pressureMax
          );
        }

        context.strokeStyle = color;

        context.globalCompositeOperation = "source-over";
      } else {
        //消しゴムモード

        context.globalCompositeOperation = "source-over";
      }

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
        if (currentStroke.length > 0) {
          allStrokes.push(currentStroke); // 完了したストロークを保存
          console.log(color);
          currentStroke = []; // 初期化
          redoStack = []; // 新規操作なのでRedo履歴は消す
        }
      } else {
        //ペンを動かしている
        if (penflg == 1) {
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
          eraserSizeValueLabel.textContent = currentEraserSize;
          context.beginPath();
          context.arc(x, y, currentEraserSize, 0, 2 * Math.PI);
          // context.fillStyle = 'white';
          context.fillStyle = "rgba(255, 2555, 255, 0.3)";
          context.globalCompositeOperation = "source-over";
          context.fill();
        }
      }
    }
  }

  // スライダー変更時に反映
  eraserSizeSlider.addEventListener("input", function () {
    currentEraserSize = parseInt(this.value);
    eraserSizeValueLabel.textContent = currentEraserSize;
  });

  //筆圧を記録
  function addData(c, e) {
    if (timeMinusflg == true) {
      console.log("🖊️ addData pressure:", e.pressure);
      let dataobject = {
        condition: c,
        penflg: penflg,
        color: color,
        pressure_be: e.pressure,
        pressure_af: pressure_con,
        coorX: e.offsetX,
        coorY: e.offsetY,
        size: penflg === 1 ? 3 : currentEraserSize,
        timestamp: Date.now(),
      };
      currentStroke.push(dataobject); // 現在のストロークのデータを追加
    }
  }

  /*document.querySelectorAll('input[name="question"]').forEach(function(question) {
        question.onclick = function () {
            if (kaisetu==0) {
                confirm('問題を変更します。計測終了ボタンは押しましたか？');
            }
        }
    })*/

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
      //   console.log(currentStroke);
      //   console.log(e.pressure);
    }
  });

  mainCanvas.addEventListener("pointerup", (e) => {
    drawPointer(e);
    addData("pointerup", e);
    pointerFlg = 0;
    e.preventDefault();

    if (timeMinusflg == true) {
      Data[checkValue]["mondai" + Question + "_" + Page].push(currentStroke); // 現在のストロークを保存
    }
    allStrokes.push(currentStroke);
    console.log(currentStroke);
    currentStroke = []; // 新しいストローク用にリセット
    redoStack = [];
    sessionStorage.setItem("savedImage", mainCanvas.toDataURL());
  });

  //ペン→消しゴムボタンの表記変更
  document.getElementById("pen-eraser").onclick = function () {
    penflg = penflg * -1;
    if (penflg == 1) {
      document.getElementById("text").innerHTML = "ペン→消しゴム";
    } else {
      document.getElementById("text").innerHTML = "消しゴム→ペン";
    }
  };

  // //ページの追加、切り替え
  // document.getElementById("back").onclick = function () {
  //   //現在のページを保存して、一つ前のページの画像を読み込む
  //   if (timeMinusflg == true) {
  //     IMG[Question - 1][Page - 1] = mainCanvas.toDataURL();
  //   }
  //   Page--;
  //   img.src = IMG[Question - 1][Page - 1];
  //   if (Page == 1) {
  //     document.getElementById("back").disabled = true;
  //   }
  // };
  // document.getElementById("next").onclick = function () {
  //   //現在のページを保存して、次のページの画像を読み込む
  //   if (timeMinusflg == true) {
  //     IMG[Question - 1][Page - 1] = mainCanvas.toDataURL();
  //   }
  //   Page++;
  //   document.getElementById("back").disabled = false;

  //   if (timeMinusflg == true) {
  //     if (Page > MaxPage) {
  //       MaxPage = Page;
  //       IMG[Question - 1][Page - 1] = "image/white.jpg";
  //       //  Data[checkValue][checkValue + "_" + Page] = [];
  //     }
  //   }

  //   img.src = IMG[Question - 1][Page - 1];
  // };

  //計測開始
  document.getElementById("start").onclick = function () {
    const isIOS =
      typeof DeviceOrientationEvent.requestPermission === "function";
    if (!isIOS) {
      document.documentElement
        .requestFullscreen({ navigationUI: "show" })
        .then(() => {
          // const UI = document.getElementById("UI")
          // UI.style = `${UI.style} z-index: 999;`
        })
        .catch((err) => {
          alert(
            `An error occurred while trying to switch into fullscreen mode: ${err.message} (${err.name})`
          );
        });
    }
    document.getElementById("start").disabled = true;
    timeMinusflg = true;
    //document.getElementById("Tiptext").style.display = "block";
    //document.getElementById("Qimg").style.display = "block" ;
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

  //Undo,Redo実装
  function redrawCanvas() {
    context.clearRect(0, 0, mainCanvas.width, mainCanvas.height);

    for (const stroke of allStrokes) {
      if (stroke.length === 0) continue;

      const isPen = stroke[0].penflg === 1;

      if (isPen) {
        // 平均筆圧を計算
        for (let i = 1; i < stroke.length; i++) {
          const p1 = stroke[i - 1];
          const p2 = stroke[i];

          const alpha = getGrayscaleColorFromPressure(
            p2.pressure_be,
            pressureMin,
            pressureMax
          );
          context.strokeStyle = alpha;

          context.beginPath();
          context.moveTo(p1.coorX, p1.coorY);
          context.lineTo(p2.coorX, p2.coorY);
          context.stroke();
          context.closePath();
        }
      } else {
        // 消しゴム処理（点ごと）
        for (const point of stroke) {
          const x = point.coorX;
          const y = point.coorY;
          const size = point.size;

          context.globalCompositeOperation = "source-over";
          context.fillStyle = "rgba(255,255,255, 0.3)";
          context.strokeStyle = "rgb(255, 255, 255)";
          context.beginPath();
          context.arc(x, y, size, 0, 2 * Math.PI);
          context.fill();
          context.closePath();
        }
      }
    }
  }

  //-----------------

  function undoStroke() {
    console.log(allStrokes);
    console.log(redoStack);
    if (allStrokes.length > 0) {
      const last = allStrokes.pop();
      redoStack.push(last);
      redrawCanvas();
    }
    console.log(allStrokes);
    console.log(redoStack);
  }

  function redoStroke() {
    if (redoStack.length > 0) {
      const last = redoStack.pop();
      allStrokes.push(last);
      redrawCanvas();
    }
    console.log(allStrokes);
    console.log(redoStack);
  }

  document.getElementById("undo-button").onclick = undoStroke;
  document.getElementById("redo-button").onclick = redoStroke;

  //筆圧調整ーーーーーーーー
  function normalizePressure(p, min, max) {
    if (max === min) return 0.5;
    const raw = (p - min) / (max - min);
    return Math.min(1, Math.max(0, raw));
  }

  function pressureToAlpha(norm) {
    let curved;

    if (norm <= 0.8) {
      // 前半：y = 1.75^x - 1 を 0〜0.8 にスケーリング
      const maxVal = Math.pow(1.75, 0.8) - 1;
      curved = ((Math.pow(1.75, norm) - 1) / maxVal) * 0.8;
    } else {
      // 後半：0.8〜1.0 を急上昇させて 1 に近づける（2次関数）
      const x = (norm - 0.8) / 0.2; // x ∈ [0, 1]
      curved = 0.8 + (1 - 0.8) * Math.pow(x, 2); // = 0.8 + 0.2 * x²
    }

    return curved;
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
        link.download = `Output_${hituatuFlg}_${AnswerID}_${Question}_${i}.jpg`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
    } catch (error) {
      console.error("保存処理中にエラーが発生しました:", error);
    }

    //最後の計測が終ったらJSON出力
    if (checkValue === "mondai1") {
      try {
        kaisetu = 1;
        console.log(Data);

        var jsonData = JSON.stringify(Data, null, 2); // 見やすく整形
        var blob = new Blob([jsonData], { type: "application/json" });
        var link = document.createElement("a");
        link.href = URL.createObjectURL(blob);
        link.download = `Output_${hituatuFlg}_${AnswerID}.json`;
        document.body.appendChild(link); // Safari対策
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(link.href); // メモリ開放
      } catch (e) {
        console.error("JSON出力中にエラー:", e);
      }
    }

    //次の計測の準備
    clearInterval(Timer);
    resetTimer();
  }

  //タイマーの初期化
  function resetTimer() {
    document.getElementById("start").disabled = false;
    timeMinusflg = false;
    AnswerTime = 0;
    TimeLeft = Time;
  }
});
