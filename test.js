var PressureListTestMax = []; //max測定用
var PressureListTestMin = []; //min測定用

var pressureMax; //筆圧max
var pressureMin; //筆圧min

var hituatuFlg = "T"; //筆圧あり条件かどうか

//計測中＝true
var Maxflg = false;
var Minflg = false;

var pointerFlg = 0; //ペンが離れている(=0),接地(=1),書いている(=2)
var penflg = 1; //ペン(=1)とケシゴム(=-1)の切り替え

var px; //x座標
var py; //y座標

let currentBrushSize = 2; // ペンサイズ初期値
let currentEraserSize = 15; // 消しゴムサイズ初期値

document.addEventListener(
  "touchmove",
  function (e) {
    e.preventDefault();
  },
  { passive: false }
);

document.oncontextmenu = function () {
  return false;
};

window.addEventListener("load", () => {
  const mainCanvas = document.getElementById("mainCanvas");
  const wrapper = document.getElementById("Canvas");

  // CSSのサイズを取得
  const rect = wrapper.getBoundingClientRect();

  // 内部解像度をCSSのサイズに合わせる
  mainCanvas.width = rect.width;
  mainCanvas.height = rect.height;

  const eraserSizeSlider = document.getElementById("eraserSize");
  const eraserSizeValueLabel = document.getElementById("eraserSizeValue");

  var img = new Image();
  img.src = "image/white.jpg";

  const context = mainCanvas.getContext("2d");
  console.log(hituatuFlg);

  //筆記
  function drawPointer(e) {
    const rect = mainCanvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    console.log(e.pressure);

    //筆圧が0より大きい場合、特定の大きさで描画する
    if (e.pressure > 0.0) {
      if (penflg == 1) {
        //ペンモード
        if (Maxflg == true) {
          //Max値の測定
          PressureListTestMax.push(e.pressure);
          pressureMax = calculateAverageWithoutZeros(PressureListTestMax);
        } else if (Minflg == true) {
          //Min値の測定
          PressureListTestMin.push(e.pressure);
          pressureMin = calculateAverageWithoutZeros(PressureListTestMin);
        }

        let color = 0;

        //色の濃さ
        if (document.getElementsByName("hituatu")[0].checked) {
          color = 255.0 - e.pressure * 255.0;
        }
        context.strokeStyle = `rgba(${color},${color},${color},1.0)`;
        context.globalCompositeOperation = "multiply";
        console.log("色：" + color);
      } else {
        //消しゴムモード

        context.globalCompositeOperation = "source-over";
      }
      //ペンを接地したら描画開始、ペンを離したら描画終了
      if (pointerFlg == "1") {
        context.lineWidth = currentBrushSize;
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
        if (penflg == 1) {
          //ペンモード
          //太さ
          context.lineWidth = currentBrushSize;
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
          context.fillStyle = "white";
          context.fill();
        }
      }

      console.log("筆圧：" + e.pressure);
      console.log("筆圧max：" + pressureMax);
      console.log("筆圧min：" + pressureMin);
      console.log("currentBrushSize:", currentBrushSize);
    }
  }

  // スライダー変更時に反映
  eraserSizeSlider.addEventListener("input", function () {
    currentEraserSize = parseInt(this.value);
    eraserSizeValueLabel.textContent = currentEraserSize;
    console.log("currentEraserSize:", currentEraserSize);
  });

  //平均を求める関数
  function calculateAverageWithoutZeros(arr) {
    // 配列内の0以外の数値を抽出
    const nonZeroNumbers = arr.filter((number) => number !== 0);
    // 配列内に0以外の数値が存在しない場合、平均値は0とします。
    if (nonZeroNumbers.length === 0) {
      return 0;
    }
    // 抽出した数値の合計を計算
    const sum = nonZeroNumbers.reduce((acc, number) => acc + number, 0);
    // 抽出した数値の数を数えて平均値を計算
    const average = sum / nonZeroNumbers.length;
    return average;
  }

  mainCanvas.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    console.log("pointerdown");
    pointerFlg = 1;
    drawPointer(e);
  });

  mainCanvas.addEventListener("pointermove", (e) => {
    drawPointer(e);
    e.preventDefault();
  });

  mainCanvas.addEventListener("pointerup", (e) => {
    e.preventDefault();
    console.log("pointerup");
    pointerFlg = 0;
    drawPointer(e);
  });

  //ペン→消しゴムボタンの表記変更
  document.getElementById("pen").onclick = function () {
    penflg = 1;
  };

  document.getElementById("eraser").onclick = function () {
    penflg = -1;
  };

  //Max測定が押されたら
  document.getElementById("Max").onclick = function () {
    console.log(document.getElementById("Max").innerHTML);
    if (document.getElementById("Max").innerHTML == "Max計測開始") {
      document.getElementById("Max").innerHTML = "Max計測終了";
      document.getElementById("Min").disabled = true;
      Maxflg = true;
    } else {
      document.getElementById("Max").innerHTML = "Max計測開始";
      document.getElementById("Min").disabled = false;
      Maxflg = false;
      //Max,Min両方の計測が終了したら次へ進める
      if ((pressureMax != null && pressureMin != null) || hituatuFlg == "F") {
        document.getElementById("next").disabled = false;
      }
    }
  };
  //Min測定が押されたら
  document.getElementById("Min").onclick = function () {
    console.log(document.getElementById("Min").innerHTML);
    if (document.getElementById("Min").innerHTML == "Min計測開始") {
      document.getElementById("Min").innerHTML = "Min計測終了";
      document.getElementById("Max").disabled = true;
      Minflg = true;
    } else {
      document.getElementById("Min").innerHTML = "Min計測開始";
      document.getElementById("Max").disabled = false;
      Minflg = false;
      //Max,Min両方の計測が終了したら次へ進める
      if ((pressureMax != null && pressureMin != null) || hituatuFlg == "F") {
        document.getElementById("next").disabled = false;
      }
    }
  };

  //次へボタンが押されたら
  document.getElementById("next").onclick = function () {
    AnswerID = document.getElementById("AnswerID").value;
    if (document.getElementsByName("hituatu")[1].checked) {
      hituatuFlg = "F";
    }
    //ID,max,minを次ページに送る
    localStorage.setItem("AnswerID", AnswerID);
    localStorage.setItem("hituatuFlg", hituatuFlg);
    localStorage.setItem("pressureMax", pressureMax);
    localStorage.setItem("pressureMin", pressureMin);

    //IDが入力されていたら次ページへ
    if (document.getElementById("AnswerID").value.trim() !== "") {
      //次ページに移動
      window.location.href = "writingtest_practice.html";
    } else {
      alert("IDを入力してください");
    }
  };
});
