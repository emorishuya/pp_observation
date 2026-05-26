let AnswerID = 0;//解答者ID
let hituatuFlg = "T";//筆圧あり＝T、筆圧なし＝F
let pressureMax = 1;//筆圧Max
let pressureMin = 0;//筆圧Min

let Question = 1; //問題ID
let Page =1;//ページ番号
let MaxPage = 1;//使用したページ数

var timeMinusflg = false; //計測中か否か
var Time = 300;//制限時間
var AnswerTime = 0;//解答時間
var TimeLeft = Time;//残り時間
var Timer;//時間計測用の関数

var pointerFlg = 0//ペンが離れている(=0),接地(=1),書いている(=2)
var penflg = 1;//ペン(=1)とケシゴム(=-1)の切り替え
var px;//x座標
var py;//y座標
var pressure_con;

let color = 0;

var movie=0;//動画視聴前(=0),視聴中(=1)

var Data ={
    "data":[],
    "kaisetu1":{
        "kaisetu1_1":[]
    },
    "kaisetu2":{
        "kaisetu2_1":[]
    }
}

var IMG = [["image/white.jpg"],["image/white.jpg"]];

var currentStroke = []; // 現在のストロークのデータを保存する配列

document.oncontextmenu = function () {return false;}

window.addEventListener('load', () => {
    //test.jsからID,筆圧のMax,Minを取得
    if (localStorage.getItem('AnswerID') !== null && localStorage.getItem('hituatuFlg') !== null && localStorage.getItem('pressureMax') !== null && localStorage.getItem('pressureMin') !== null) {
    AnswerID = localStorage.getItem('AnswerID');
    hituatuFlg = localStorage.getItem('hituatuFlg');
    pressureMax = parseFloat(localStorage.getItem('pressureMax'));    
    pressureMin = parseFloat(localStorage.getItem('pressureMin'));
    }

    Data.data.push({"Max": pressureMax},{"Min": pressureMin});
    
    console.log(AnswerID)
    console.log(hituatuFlg)
    console.log(pressureMax)    
    console.log(pressureMin)

    if(hituatuFlg == "F"){
        document.title = 'ノート_タイプB' ;
    }
    
    //1問目の画像取得（ロード時）
    let checkValue = 'kaisetu1';
    var img = new Image()
    img.src = IMG[0][0];

    const mainCanvas = document.getElementById('mainCanvas')
    const context = mainCanvas.getContext('2d')

    document.getElementById("Tiptext").style.display = "none";
    document.getElementById("Qimg").style.display = "none" ;
    document.getElementById("back").disabled = true;
    document.getElementById("allfinish").disabled = true;

    document.getElementById("Time").innerHTML = "残り時間　" + String(Math.floor(Time/60)).padStart(2, '0') + ":" + String(Time%60).padStart(2, '0');
    

    $(document).ready(function () {
        $('input[type=radio][name="question"]').change(function () {
            checkValue = $(this).val();
            document.getElementById("Tiptext").style.display = "none";
            document.getElementById("Qimg").style.display = "none";
            Page = 1;
            MaxPage =1;
            document.getElementById("back").disabled = true;
            
            document.getElementById("Time").innerHTML = "残り時間　" + String(Math.floor(Time/60)).padStart(2, '0') + ":" + String(Time%60).padStart(2, '0');
            //問題の種類変更
            if (checkValue == "kaisetu1") {
                Question = 1;
                document.getElementById("Tiptext").innerHTML = "<b>問題1：</b>図のような折れ線を、直径2cmの円がAからBまで滑らず移動するとき、<br>円が通った部分の<B><U>面積</U></B>を求めて下さい。";
                document.getElementById("Qimg").innerHTML = "<img src='image/kaisetu1.png'>"; 
            } else if (checkValue == "kaisetu2") {
                Question = 2;
                document.getElementById("Tiptext").innerHTML = "<b>問題2：</b>図のように、台の上の㋐の位置にある1辺3cmの正三角形ABCが、矢印の向きに滑らないように回転し、㋑まで移動したとき、<B>点B</B>が動いた<B><U>距離</U></B>を求めて下さい。";
                document.getElementById("Qimg").innerHTML = "<img src='image/kaisetu2.png' width = 500 height = 350>"; 
            } 
            img.src = IMG[Question-1][0];
        });
    });

    //問題画像を枠に収める
    img.onload = function () {
        mainCanvas.width = img.width;
        mainCanvas.height = img.height;
        context.drawImage(img, 0, 0);
        penflg = 1;
        document.getElementById("text").innerHTML = "ペン→消しゴム";
    }


    //筆記
    function drawPointer(e) {
        const x = e.offsetX
        const y = e.offsetY

        //筆圧が0より大きい場合描画する
        if (e.pressure > 0.0) {
            if (penflg == 1) {//ペンモード
                context.lineWidth = 3;
                color = 0;
                //色の濃さ
                if(hituatuFlg == "T"){
                    pressure_con=0.3+((e.pressure-pressureMin)/(pressureMax-pressureMin))*0.5
                    //(e.pressure-pressureMin)/(pressureMax-pressureMin);
                    //pressureMin+(pressureMax-pressureMin)*e.pressure;

                    let pressure_cor=0.5;
                    if(pressure_con<=0.5&&pressure_con>=0.2){
                        pressure_cor=8*pressure_con*pressure_con*pressure_con*pressure_con;
                    }else if(pressure_con<0.2){
                        pressure_cor=8*Math.pow(0.2,4);
                    }else {
                        pressure_cor=1-Math.pow(-2 *pressure_con+ 2, 4) / 2
                    }

                    color = Math.min(255.0 - (pressure_cor * 255.0),220);
                }

                context.strokeStyle = `rgba(${color},${color},${color})`

                context.globalCompositeOperation = 'multiply';

                console.log("色：" + color)

            } else {//消しゴムモード

                context.globalCompositeOperation = 'source-over';
        
            }

            //ペンを接地したら描画開始、ペンを離したら描画終了
            if (pointerFlg == "1") {
                //ペンを接地する
                pointerFlg = "2";
                if(penflg == 1){//ペンモード
                context.beginPath();
                context.moveTo(x, y);
                }
                px = x;
                py = y;
            } else if (pointerFlg == "0") {
                //ペンを離す
            }
            else {
                //ペンを動かしている
                if(penflg == 1){//ペンモード
                context.beginPath();
                context.moveTo(px, py);
                context.lineTo(x, y);
                context.stroke();
                context.closePath();
                px = x;
                py = y;
                }

                else{//消しゴムモード
                    context.beginPath();
                    context.arc(x, y, 15, 0, 2 * Math.PI)
                    context.fillStyle = 'white';
                    context.fill(); 

                }
            }
        }
    }

    
    //筆圧を記録
    function addData(c,e){
        if(timeMinusflg == true){
            let dataobject = {
                "condition": c,
                "penflg": penflg,
                "color":color,
                "pressure_be": e.pressure,
                "pressure_af": pressure_con,
                "coorX": e.offsetX,
                "coorY": e.offsetY,
                "timestamp":Date.now(),
                "movie":movie
            };
            currentStroke.push(dataobject); // 現在のストロークのデータを追加
            console.log(Data);
        }
    }

    mainCanvas.addEventListener('pointerdown', (e) => {

        //ペンを接地したときに計測開始ボタンを押していなかった場合の警告
        if (timeMinusflg == false) {
            alert("計測開始ボタンを押してください！");
        }

        drawPointer(e)
        addData('pointerdown', e)
        e.preventDefault()
        pointerFlg = 1;
        
    })

    mainCanvas.addEventListener('pointermove', (e) => {

        if(e.pressure>0.0){
        drawPointer(e)
        addData('pointermove', e)
        e.preventDefault()
        }

    })

    mainCanvas.addEventListener('pointerup', (e) => {

        drawPointer(e)
        addData('pointerup', e)
        pointerFlg = 0;
        e.preventDefault()

        Data[checkValue]["kaisetu" + Question + "_" + Page].push(currentStroke); // 現在のストロークを保存
        currentStroke = []; // 新しいストローク用にリセット

    })

    //ペン→消しゴムボタンの表記変更
    document.getElementById("pen-eraser").onclick = function () {
        penflg = penflg * (-1);
        if (penflg == 1) {
            document.getElementById("text").innerHTML = "ペン→消しゴム";
        }
        else {
            document.getElementById("text").innerHTML = "消しゴム→ペン";
        }
    };


    //ページの追加、切り替え
    document.getElementById("back").onclick = function(){
        //現在のページを保存して、一つ前のページの画像を読み込む
        if(timeMinusflg == true){
        IMG[Question-1][Page-1] = mainCanvas.toDataURL()
        }
        Page --;
        img.src = IMG[Question-1][Page-1];
        if(Page == 1){
            document.getElementById("back").disabled = true;
        }
    }
    document.getElementById("next").onclick = function(){
        //現在のページを保存して、次のページの画像を読み込む
        if(timeMinusflg == true){
        IMG[Question-1][Page-1] = mainCanvas.toDataURL()
        }
        Page ++;
        document.getElementById("back").disabled = false;
        if(Page>MaxPage){
            MaxPage = Page;
            IMG[Question-1][Page-1] = "image/white.jpg";
            Data[checkValue][checkValue + "_" + Page] = [];
        }

        img.src = IMG[Question-1][Page-1];
    }


    //計測開始
    document.getElementById("start").onclick = function () {
        document.getElementById("start").disabled = true;
        timeMinusflg = true;
        document.getElementById("Tiptext").style.display = "block";
        document.getElementById("Qimg").style.display = "block";
        startTimer();
    };

    //計測終了を押した場合
    document.getElementById("finish").onclick = function(){
        stopTimer();
    }

    //タイマー開始
    function startTimer(){
        Timer = setInterval(function () {
            if (timeMinusflg == true) {
                AnswerTime++;
                TimeLeft = Time-AnswerTime;
                const minutes = Math.floor(TimeLeft/60);
                const seconds = TimeLeft%60;
                document.getElementById("Time").innerHTML = "残り時間　" + String(minutes).padStart(2, '0') + ":" + String(seconds).padStart(2, '0');
                if (TimeLeft == 0) {
                    stopTimer();
                }
            }
        }, 1000);

    }

    //タイマー終了(計測終了)
    function stopTimer(){
        if (TimeLeft == 0) {
        alert("時間終了です");
        }

        //保存先を作る！！！！！
        Data.data.push({[checkValue+"_Time_"+movie]: AnswerTime});
        console.log(Data)

        IMG[Question-1][Page-1] = mainCanvas.toDataURL();
    
        if(movie==1){
            //画像の保存
            for(let i=1; i<MaxPage+1; i++){
            const a = document.createElement("a");
            a.href =  IMG[Question-1][i-1];
            a.download = "Input_" + hituatuFlg + "_" + AnswerID + "_" + Question + "_" + i + ".jpg";
            a.click();
            }

            //最後の計測が終ったらJSON出力
            if (checkValue == "kaisetu2") {
                var jsonData = JSON.stringify(Data);
                var blob = new Blob([jsonData], { type: "application/json" });
                var link = document.createElement('a');
                link.href = URL.createObjectURL(blob);
                link.download = "Input_"+ hituatuFlg + "_" + AnswerID+".json";
                link.click();  
                
                document.getElementById("allfinish").disabled = false;
            
            }
        }

        //次の計測の準備
        clearInterval(Timer);
        resetTimer();
    }
    

    //タイマーの初期化
    function resetTimer(){
        document.getElementById("start").disabled = false;
        timeMinusflg = false;
        AnswerTime = 0;
        TimeLeft = Time;
    }

    document.getElementById("movie").onclick = function () {
        document.getElementById("movie").disabled = true;
        movie = 1;
        Time = 600;
    }

    document.getElementById("allfinish").onclick = function () {
          window.location.href = "break.html";
    }
    
})