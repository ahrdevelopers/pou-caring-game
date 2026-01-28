var comman = {
    GameName: "Pou Caring",
    GameId: "Pou-Caring",
    isLoadFisrtTime: 0,
    isMusicEnable: true,
    _lastMusic: null,
    NextScene: 1
};

var completedLevels = [];
completedLevels[1] = false;
completedLevels[2] = false;
completedLevels[3] = false;
completedLevels[4] = false;

var totalCoin = 10;
var coinRequireForBuyItem = 5;
var char_dirt = 0;

var char_color = 1;
var char_eye_ball = 1;
var char_glasse = 0;
var char_mustaches = 0;
var char_shirts_type = 0;
var char_shirts_color = 0;
var char_coats = 0;

var char_color_owned = [];
char_color_owned[0] = true;
char_color_owned[1] = true;
char_color_owned[2] = true;
char_color_owned[3] = true;
char_color_owned[4] = false;
char_color_owned[5] = false;
char_color_owned[6] = false;

var char_eye_ball_owned = [];
char_eye_ball_owned[0] = true;
char_eye_ball_owned[1] = true;
char_eye_ball_owned[2] = true;
char_eye_ball_owned[3] = true;
char_eye_ball_owned[4] = false;
char_eye_ball_owned[5] = false;
char_eye_ball_owned[6] = false;

var char_glasse_owned = [];
char_glasse_owned[0] = true;
char_glasse_owned[1] = true;
char_glasse_owned[2] = true;
char_glasse_owned[3] = true;
char_glasse_owned[4] = false;
char_glasse_owned[5] = false;
char_glasse_owned[6] = false;

var char_mustaches_owned = [];
char_mustaches_owned[0] = true;
char_mustaches_owned[1] = true;
char_mustaches_owned[2] = true;
char_mustaches_owned[3] = true;
char_mustaches_owned[4] = false;
char_mustaches_owned[5] = false;
char_mustaches_owned[6] = false;

var char_shirts_owned = [];
char_shirts_owned[0] = [];
char_shirts_owned[1] = [];
char_shirts_owned[2] = [];
char_shirts_owned[3] = [];
char_shirts_owned[4] = [];

char_shirts_owned[1][0] = true;
char_shirts_owned[1][1] = true;
char_shirts_owned[1][2] = true;
char_shirts_owned[1][3] = true;
char_shirts_owned[1][4] = false;
char_shirts_owned[1][5] = false;
char_shirts_owned[1][6] = false;

char_shirts_owned[2][0] = true;
char_shirts_owned[2][1] = true;
char_shirts_owned[2][2] = true;
char_shirts_owned[2][3] = true;
char_shirts_owned[2][4] = false;
char_shirts_owned[2][5] = false;
char_shirts_owned[2][6] = false;

char_shirts_owned[3][0] = true;
char_shirts_owned[3][1] = true;
char_shirts_owned[3][2] = true;
char_shirts_owned[3][3] = true;
char_shirts_owned[3][4] = false;
char_shirts_owned[3][5] = false;
char_shirts_owned[3][6] = false;

char_shirts_owned[4][0] = true;
char_shirts_owned[4][1] = true;
char_shirts_owned[4][2] = true;
char_shirts_owned[4][3] = true;
char_shirts_owned[4][4] = false;
char_shirts_owned[4][5] = false;
char_shirts_owned[4][6] = false;

var char_coats_owned = [];
char_coats_owned[0] = true;
char_coats_owned[1] = true;
char_coats_owned[2] = true;
char_coats_owned[3] = true;
char_coats_owned[4] = false;
char_coats_owned[5] = false;
char_coats_owned[6] = false;

var kitchen_selected_main_item = 0;
var kitchen_selected_sub_item = 0;
var total_kitchen_item_owned = 0;
var kitchen_item_owned = [];
var kitchen_item_owned_name = [];
for (var j = 0; j < 10; j++) {
    kitchen_item_owned[j] = [];
    kitchen_item_owned_name[j] = [];
    for (var i = 0; i < 10; i++) {
        kitchen_item_owned[j][i] = 0;
    }
}

kitchen_item_owned_name[1][1] = "BACON";
kitchen_item_owned_name[1][2] = "EGG";
kitchen_item_owned_name[1][3] = "SAUSAGES";
kitchen_item_owned_name[1][4] = "STRAWBERRY JAM";
kitchen_item_owned_name[1][5] = "PEACH JAM";
kitchen_item_owned_name[1][6] = "PEANUT BUTTER";

kitchen_item_owned_name[2][1] = "JELLY BEANS";
kitchen_item_owned_name[2][2] = "GUMMY BEARS";
kitchen_item_owned_name[2][3] = "CANDY STICK";
kitchen_item_owned_name[2][4] = "CHOCO BALL";
kitchen_item_owned_name[2][5] = "CHOCO BAR";
kitchen_item_owned_name[2][6] = "MARSHMALLOW";

kitchen_item_owned_name[3][1] = "PRETZEL";
kitchen_item_owned_name[3][2] = "SALTY CRACKER";
kitchen_item_owned_name[3][3] = "HONEY CRACKER";
kitchen_item_owned_name[3][4] = "POTATO CHIPS";
kitchen_item_owned_name[3][5] = "TORTILLA CHIPS";
kitchen_item_owned_name[3][6] = "COOKIE";

kitchen_item_owned_name[4][1] = "HOTDOG";
kitchen_item_owned_name[4][2] = "BURGER";
kitchen_item_owned_name[4][3] = "FRIES";
kitchen_item_owned_name[4][4] = "PIZZA";
kitchen_item_owned_name[4][5] = "ONION RINGS";
kitchen_item_owned_name[4][6] = "CHICKEN LEG";

kitchen_item_owned_name[5][1] = "APPLE";
kitchen_item_owned_name[5][2] = "KIWI";
kitchen_item_owned_name[5][3] = "MANGO";
kitchen_item_owned_name[5][4] = "STRAWBERRY";
kitchen_item_owned_name[5][5] = "WATERMELON";
kitchen_item_owned_name[5][6] = "PEAR";

kitchen_item_owned_name[6][1] = "CABBAGE";
kitchen_item_owned_name[6][2] = "BROCCOLI";
kitchen_item_owned_name[6][3] = "CUCUMBER";
kitchen_item_owned_name[6][4] = "TOMATTO";
kitchen_item_owned_name[6][5] = "CORN";
kitchen_item_owned_name[6][6] = "CARROT";

var lab_selected_item = 0;
var total_lab_item_owned = 0;
var lab_item_owned = [];
var lab_item_owned_name = [];
for (var j = 0; j < 10; j++) {
    lab_item_owned[j] = 0;
}

lab_item_owned_name[1] = "SMALL HEALTH";
lab_item_owned_name[2] = "HEALTH POTION";
lab_item_owned_name[3] = "FAT BURNER";
lab_item_owned_name[4] = "ENERGIZER";
lab_item_owned_name[5] = "HUNGER POTION";
lab_item_owned_name[6] = "MAX POTION";

var selectedLevel = 1;
var selectedcharacter = 1;
var selectedambulance = 1;

comman.Hide_Sloat = function(Spine_name, slotName) {
    var Slot_hide = Spine_name._skeleton.findSlot(slotName);
    Slot_hide.a = 0;
};
comman.Show_Sloat = function(Spine_name, slotName) {
    var Slot_hide = Spine_name._skeleton.findSlot(slotName);
    Slot_hide.a = 1;
};
comman.GetAnimatonDuration = function(Spine_name, anim_name) {
    return Spine_name._skeleton.data.findAnimation(anim_name).duration;
};
comman.GetSloat = function(Spine_name, slotName) {
    return Spine_name._skeleton.findSlot(slotName);
};

comman.Sloat_opecity = function(Spine_name, slotName, Opecity) {
    var Slot_hide = Spine_name._skeleton.findSlot(slotName);

    if (Slot_hide.a >= 0) {
        Slot_hide.a = Opecity;
    } else {
        Slot_hide.a = 0;
    }

};

comman.getRandomInt = function(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
};
comman.winSize = function() {
    return cc.director.getWinSize();
};
comman.playMusic = function(a, b, c) {
    var d = cc.audioEngine;
    d.stopMusic(!0 === c);
    cc.audioEngine.setMusicVolume(0.10);
    comman.isMusicEnable ? d.playMusic(a, b) : comman._lastMusic = a
};
comman.stopAllEffect = function() {
    {
        cc.audioEngine.stopAllEffects();
    }
};
comman.playEffect = function(a) {
    {
        var b = cc.audioEngine;
        b.playEffect(a, false);
    }
};
comman.playEffect1 = function(a) {
    {
        var b = cc.audioEngine;
        b.playEffect(a, true);
    }
};
comman.setSoundEnabled = function(a) {

    if (comman.isMusicEnable != a) {
        comman.isMusicEnable = a;
        var b = cc.audioEngine;
        a ? (b.resumeMusic(), b.setEffectsVolume(1.0)) : (b.pauseMusic(), b.setEffectsVolume(0.0));
    }
};
/********* ADS IMPLEMENT **************/
//Interstitial Ad intialize...
comman.showInterstitial = function() {
    
    this.onInterstitialSuccessCallback();
    JumpGame.showInterstitial({
        beforeShowAd: function() {
           
        },
        afterShowAd: function() {
            
        }
    })
};
// when ad is shown successfully, the callback will be executed
comman.onInterstitialSuccessCallback = function() {
    this.restoreSound();
    this.resumeGame();
    // console.log("onInterstitialSuccessCallback");
};
// when ad is failed to show, the callback will be executed
comman.onInterstitialFailCallback = function() {
    this.restoreSound();
    this.resumeGame();
    // console.log("onInterstitialFailCallback");
};
//Intilaze Rewardad...
comman.showRewardad = function() {
    
    
    JumpGame.showReward({
        beforeShowAd: function() {
            
        },
        afterShowAd: function() {
            this.onRewardSuccessCallback();
        },
    });
};
// when ad is successfull to show, the callback will be executed
comman.onRewardSuccessCallback = function() {
    // console.log("onRewardSuccessCallback");
    this.giveUserReward();
    this.restoreSound();
    this.resumeGame();
};
// when ad is failed to show, the callback will be executed
comman.onRewardFailCallback = function(type) {
    switch (type) {
        //SKIPPED
        case YYG.Event.AD_SKIPPED:
            //SKIPPED Do SomethingÂ 
            break;
        case YYG.Event.AD_ERROR:
            //ERROR  Do SomethingÂ 
            break;
        default:
            break;
    }
    this.restoreSound();
    this.resumeGame();
};

//Give Reward...
comman.giveUserReward = function() {
    //give user reward
};
//Restore Sound...
comman.restoreSound = function() {
    if (comman.isMusicEnable == true) {
        cc.audioEngine.resumeMusic();
    }
    cc.audioEngine.setEffectsVolume(1.0);
};
//Mute Sound...
comman.muteSound = function() {
    cc.audioEngine.pauseMusic();
    cc.audioEngine.setEffectsVolume(0.0);
};
//Pause Game...
comman.pauseGame = function() {
    cc.director.pause();
};
//Resume Game...
comman.resumeGame = function() {
    cc.director.resume();
};