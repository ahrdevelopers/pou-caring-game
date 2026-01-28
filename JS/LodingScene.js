var res_resource = [],
    i;
var res_comman = {
    bb_icon_3: "RES/COM/logo_bg.png",
    bg_sound: "RES/CI/bg_sound.mp3",
    sparkle_1_plist: "RES/CI/Sparkle_1.plist",
    sparkle_2_plist: "RES/CI/Sparkle_2.plist",
    logo_bg: "RES/COM/logo_bg.png",
    bg_white: "RES/COM/bg_white.png",
};
for (i in res_comman) res_resource.push(res_comman[i]);

/*{
    body:"RES/SOUND/body.mp3",
    hand:"RES/SOUND/hand.mp3",
    head:"RES/SOUND/head.mp3",
    leg:"RES/SOUND/leg.mp3",  
    click_0:"RES/SOUND/click_0.mp3",  
    desire:"RES/SOUND/desire.mp3",  
    waiting:"RES/SOUND/waiting.mp3",  
    rattle:"RES/SOUND/rattle.mp3",  
    drum:"RES/SOUND/drum.mp3",  
    ball:"RES/SOUND/ball.mp3",    
    joy:"RES/SOUND/joy.mp3",   

    nightlight_switch:"RES/SOUND/nightlight_switch.mp3", 
    freeze_0:"RES/SOUND/freeze_0.mp3", 
    warmed_1:"RES/SOUND/warmed_1.mp3", 
    sleep:"RES/SOUND/sleep.mp3", 
    falling_asleep_1:"RES/SOUND/falling_asleep_1.mp3", 
    musicbox:"RES/SOUND/musicbox.mp3", 

    baby_clear:"RES/SOUND/baby_clear.mp3", 
    drink_milk:"RES/SOUND/drink_milk.mp3", 
    eat_apple:"RES/SOUND/eat_apple.mp3", 
    eat_cake:"RES/SOUND/eat_cake.mp3", 
    eat_porridge:"RES/SOUND/eat_porridge.mp3", 
    waiting_eat:"RES/SOUND/waiting_eat.mp3", 

    close_eye:"RES/SOUND/close_eye_0.mp3", 
    ship:"RES/SOUND/ship_1.mp3", 
    pistol_shoot:"RES/SOUND/pistol_shoot.mp3", 
    shower:"RES/SOUND/shower.mp3", 
    bubble_pop:"RES/SOUND/bubble_pop.mp3", 
    joy_bath:"RES/SOUND/joy_bath.mp3", 
};
for (i in res_sound) res_resource.push(res_sound[i]);*/

//MainScreen.
var res_mainScene = {
    title_1: "RES/MS/main_title_1.png",
    btn_more: "RES/MS/main_btnMore.png",
    btn_soundOff: "RES/MS/main_btnMusicOff.png",
    btn_soundOn: "RES/MS/main_btnMusicOn.png",
    btn_play: "RES/MS/main_btnPlay.png",
    btn_replay: "RES/MS/main_btnReplay.png",
    Pou_1: "RES/MS/Pou_1.png",
    Pou_2: "RES/MS/Pou_2.png",
    Pou_3: "RES/MS/Pou_3.png",
};
for (i in res_mainScene) res_resource.push(res_mainScene[i]);

//BedRoomScene...
var res_bedroom = {
    bg: "RES/PA/1/BG.png",
    name: "RES/PA/1/name.png",
    night_layer: "RES/PA/1/night_layer.png",
    Closet_btn_1: "RES/PA/1/Closet_btn_1.png",
    Closet_btn_2: "RES/PA/1/Closet_btn_2.png",
    Closet_btn: "RES/PA/1/Closet_btn.png",

    Mouth_1: "RES/PA/1/CH/Mouth_1.png",
    Mouth_2: "RES/PA/1/CH/Mouth_2.png",
    Mouth_3: "RES/PA/1/CH/Mouth_3.png",
    Mouth_4: "RES/PA/1/CH/Mouth_4.png",
    Mouth_5: "RES/PA/1/CH/Mouth_5.png",
    White_Part_R: "RES/PA/1/CH/White_Part_R.png",
    White_Part_R1: "RES/PA/1/CH/White_Part_R1.png",
};
for (i in res_bedroom) res_resource.push(res_bedroom[i]);

for (var i = 1; i < 7; i++) {
    res_resource.push("RES/PA/1/CH/" + i + "/Char.png");
    res_resource.push("RES/PA/1/CH/" + i + "/Char_Eb_1.png");
    res_resource.push("RES/PA/1/CH/" + i + "/Char_Eb_2.png");

    res_resource.push("RES/PA/1/CH/Eye_Ball/" + i + ".png");
    res_resource.push("RES/PA/1/CH/Glasses/" + i + ".png");
    res_resource.push("RES/PA/1/CH/Mustaches/" + i + ".png");

    res_resource.push("RES/PA/1/CH/Shirts/1/" + i + ".png");
    res_resource.push("RES/PA/1/CH/Shirts/2/" + i + ".png");
    res_resource.push("RES/PA/1/CH/Shirts/3/" + i + ".png");
    res_resource.push("RES/PA/1/CH/Shirts/4/" + i + ".png");

    res_resource.push("RES/PA/1/CH/Coat/" + i + ".png");
}

//Level 1 Main Panel
for (var i = 1; i <= 6; i++) {
    if (i <= 5) {
        res_resource.push("RES/PA/1/panel/main_" + i + ".png");
        res_resource.push("RES/PA/1/panel/title_" + i + ".png");
    }

    if (i <= 4) {
        res_resource.push("RES/PA/1/panel/title_2_" + i + ".png");
        res_resource.push("RES/PA/1/panel/main_2_1_" + i + ".png");
    }

    if (i <= 2)
        res_resource.push("RES/PA/1/panel/main_2_" + i + ".png");

    res_resource.push("RES/PA/1/panel/main_1_" + i + ".png");

    res_resource.push("RES/PA/1/panel/main_2_1_1_" + i + ".png");
    res_resource.push("RES/PA/1/panel/main_2_1_2_" + i + ".png");
    res_resource.push("RES/PA/1/panel/main_2_1_3_" + i + ".png");
    res_resource.push("RES/PA/1/panel/main_2_1_4_" + i + ".png");
    res_resource.push("RES/PA/1/panel/main_2_2_" + i + ".png");

    res_resource.push("RES/PA/1/panel/main_3_" + i + ".png");
    res_resource.push("RES/PA/1/panel/main_4_" + i + ".png");
    res_resource.push("RES/PA/1/panel/main_5_" + i + ".png");
}

//KitchenScene...
var res_kitchen = {
    bg: "RES/PA/2/BG.png",
    name: "RES/PA/2/name.png",
    fridge: "RES/PA/2/fridge.png",
};
for (i in res_kitchen) res_resource.push(res_kitchen[i]);

//Level 2 Main Panel
for (var i = 1; i <= 6; i++) {
    res_resource.push("RES/PA/2/panel/main_" + i + ".png");
    res_resource.push("RES/PA/2/panel/title_" + i + ".png");

    for (var j = 1; j <= 6; j++) {
        res_resource.push("RES/PA/2/item/item_" + i + "_" + j + ".png");
        res_resource.push("RES/PA/2/panel/main_" + i + "_" + j + ".png");
    }
}

//BathroomScene...
var res_bathroom = {
    bg: "RES/PA/3/BG.png",
    name: "RES/PA/3/name.png",
    bubble: "RES/PA/3/bubble.png",
    Dust: "RES/PA/3/Dust.png",
    Shower_1: "RES/PA/3/Shower_1.png",
    Shower_2: "RES/PA/3/Shower_2.png",
    Shower1: "RES/PA/3/Shower1.png",
    Shower2: "RES/PA/3/Shower2.png",
    Shower3: "RES/PA/3/Shower3.png",
    Shower4: "RES/PA/3/Shower4.png",
    soap_Move: "RES/PA/3/soap_Move.png",
    Soap1: "RES/PA/3/Soap1.png",
    Soap2: "RES/PA/3/Soap2.png",
};
for (i in res_bathroom) res_resource.push(res_bathroom[i]);

//LabScene...
var res_lab = {
    bg: "RES/PA/4/BG.png",
    name: "RES/PA/4/name.png",
    Closet: "RES/PA/4/Closet.png",
    title: "RES/PA/4/panel/title.png",
};
for (i in res_lab) res_resource.push(res_lab[i]);

//Level 4 Main Panel
for (var i = 1; i <= 6; i++) {
    res_resource.push("RES/PA/4/panel/main_" + i + ".png");
    res_resource.push("RES/PA/4/item/item_" + i + ".png");
}

//Level 5 HallScene...
var res_hall = {
    ball_img: "RES/PA/5/ball.png",
    Ball_Bg_img: "RES/PA/5/BG.png",
    name: "RES/PA/5/name.png",
    Out_Side: "RES/PA/5/Out_Side.png",
};
for (i in res_hall) res_resource.push(res_hall[i]);

var res_playcom = {
    Coins_10: "RES/PA/COM/10_Coins.png",
    owned: "RES/PA/COM/owned.png",
    Back: "RES/PA/COM/Back.png",
    Cencel: "RES/PA/COM/Cencel.png",
    Next: "RES/PA/COM/Next.png",
    Popup: "RES/PA/COM/Popup.png",
    NotEnoughPopup: "RES/PA/COM/NotEnoughPopup.png",
    Play_Game: "RES/PA/COM/Play_Game.png",
    Coin: "RES/PA/COM/Coin.png",
    Coin_bg: "RES/PA/COM/Coin_bg.png",
    font_Pou: "RES/PA/COM/Pou.ttf",
};
for (i in res_playcom) res_resource.push(res_playcom[i]);

var res_minigame = {
    clock: "RES/MG/clock.png",
    Green: "RES/MG/Green.png",
    red: "RES/MG/red.png",
    Time: "RES/MG/Time.png",
    Tube: "RES/MG/Tube.png",
    White: "RES/MG/White.png",
    Play_Game_1: "RES/MG/Play_Game_1.png",
    Play_Game_2: "RES/MG/Play_Game_2.png",
};
for (i in res_minigame) res_resource.push(res_minigame[i]);

//CommonItem...
var res_common_button = {
    btn_done: "RES/CB/btn_done.png",
    btn_reset: "RES/CB/btn_reset.png",
    btn_next: "RES/CB/btn_next.png",
    btn_more: "RES/CB/btn_more.png",

    dummy_img: "RES/CB/dummy_img.png",

    indicator_img: "RES/CB/ind.png",
    arrow_ind_img: "RES/CB/arrow_ind.png",
    arrow_ind_2_img: "RES/CB/arrow_ind_2.png",
    arrow_ind_3_img: "RES/CB/arrow_ind_3.png",
};
for (i in res_common_button) res_resource.push(res_common_button[i]);



window.onload = function() {
    cc.game.onStart = function() {
        //load resources
        cc.director.setDisplayStats(false);
        cc.view.adjustViewPort(!0);
        cc.view.setDesignResolutionSize(504, 800, cc.ResolutionPolicy.SHOW_ALL);
        cc.view.resizeWithBrowserSize(!0);
        


        Preloader.preload(res_resource, function() {
            cc.director.runScene(MainScene.scene());
            comman.playMusic(res_comman.bg_sound, !0, !0);

        }, this);
    };
    cc.game.run("gameCanvas");
};
JumpGame.startup("px2h9zdzq6txs4i2hkg6ck5pqiu8icxw");