 var GameScene = cc.Scene.extend({
     ctor: function() {
         this._super();
         this.init();
     },
     onEnter: function() {
         this._super();
         cc.eventManager.addListener({
             event: cc.EventListener.TOUCH_ONE_BY_ONE,
             swallowTouches: true,
             onTouchBegan: this.onTouchBegan,
             onTouchMoved: this.onTouchMoved,
             onTouchEnded: this.onTouchEnded
         }, this);
         if ('mouse' in cc.sys.capabilities) {
             cc.eventManager.addListener({
                 event: cc.EventListener.MOUSE,
                 onMouseMove: this.onMouseMove
             }, this);
         }
     },
     init: function() {
         this._super();

         this.currentPartTouch = -1;
         this.move_tool = null;
         this.isTouchOn = false;
         this.scheduleOnce(function() {
             this.setTouchEnable();
         }, 1.0, "setTouchEnable");

         this.processCounter = 0;
         this.gainCoin = 0;
         this.gainScore = 0;

         this.bg = cc.Sprite.create("RES/PA/3/BG.png");
         this.bg.setPosition(comman.winSize().width / 2, comman.winSize().height / 2);
         this.bg.setScale(1.0);
         this.addChild(this.bg);

         this.lbl_score_main = cc.LabelTTF.create("Score: " + this.gainScore, "Pou", 26);
         this.lbl_score_main.setPosition(cc.p(252, 770));
         this.lbl_score_main.setColor(cc.color(255, 255, 255));
         this.lbl_score_main.enableStroke(cc.color(0, 0, 0), 3);
         this.lbl_score_main.setScale(0.0);
         this.addChild(this.lbl_score_main);

         this.coin_bg = cc.MenuItemImage.create(res_playcom.Coin_bg, res_playcom.Coin_bg, this.onNextPrvLevel, this);
         this.coin_bg.setScale(1.0);
         this.coin_bg.setPosition(cc.p(252, 770));
         this.addChild(this.coin_bg);

         this.coin_main = cc.MenuItemImage.create(res_playcom.Coin, res_playcom.Coin, this.onNextPrvLevel, this);
         this.coin_main.setScale(1.0);
         this.coin_main.setPosition(cc.p(18, 18));
         this.coin_bg.addChild(this.coin_main);

         this.lbl_coin_main = cc.LabelTTF.create(this.gainCoin + "", "Pou", 26);
         this.lbl_coin_main.setPosition(cc.p(66, 18));
         this.lbl_coin_main.setColor(cc.color(255, 255, 0));
         this.lbl_coin_main.enableStroke(cc.color(0, 0, 0), 3);
         this.lbl_coin_main.setScale(1.0);
         this.coin_main.addChild(this.lbl_coin_main);

         this.coin_move = cc.Sprite.create("RES/PA/COM/Coin.png");
         this.coin_move.setPosition(100, 320);
         this.coin_move.setScale(0);
         this.addChild(this.coin_move, 5000);

         this.progressBar_bg = cc.Sprite.create(res_minigame.White);
         this.progressBar_bg.setPosition(cc.p(252, 620));
         this.progressBar_bg.setScale(1.0);
         this.addChild(this.progressBar_bg);

         this.progressBar = cc.ProgressTimer.create(cc.Sprite.create(res_minigame.Green));
         this.progressBar.setType(cc.ProgressTimer.TYPE_BAR);
         this.progressBar.setBarChangeRate(cc.p(1, 0));
         this.progressBar.setMidpoint(cc.p(0, 0));
         this.progressBar_bg.addChild(this.progressBar);
         this.progressBar.setPosition(cc.p(252, 31.5));
         this.progressBar.setPercentage(100);

         // this.progressBar.runAction(cc.ProgressTo.create(1.0,100)); 

         this.time_sp = cc.Sprite.create(res_minigame.Time);
         this.time_sp.setPosition(cc.p(252, 31.5));
         this.time_sp.setScale(1.0);
         this.progressBar_bg.addChild(this.time_sp);

         this.createPlateLayer();
         this.createGameOverPopup();
         this.createFirstPopup();

         this.btn_bb_icon = cc.MenuItemImage.create(res_comman.bb_icon_3, res_comman.bb_icon_3, this.onMoreApp, this);
         this.btn_bb_icon.setAnchorPoint(cc.p(0.0, 1.0));
         this.btn_bb_icon.setScale(0.8);
         this.btn_bb_icon.setPosition(cc.p(0, comman.winSize().height));

         this.btn_more = cc.MenuItemImage.create(
             res_common_button.btn_more,
             res_common_button.btn_more,
             this.onMoreApp, this);
         this.btn_more.setScale(1.0);
         this.btn_more.setTag(101);
         this.btn_more.setPosition(cc.p(this.btn_more.getContentSize().width * 0.5, this.btn_more.getContentSize().height * -1.6));
         this.btn_more.runAction(cc.Sequence.create(cc.DelayTime.create(0.25), cc.MoveTo.create(0.5, cc.p(this.btn_more.getContentSize().width * 0.55, this.btn_more.getContentSize().height * 0.55))));

         this.btn_music = cc.MenuItemImage.create(res_mainScene.btn_soundOn, res_mainScene.btn_soundOn, this.onMusicButton, this);
         this.btn_music.setScale(1.0);
         this.btn_music.setPosition(cc.p(comman.winSize().width - this.btn_music.getContentSize().width * 0.55, comman.winSize().height - this.btn_music.getContentSize().height * 0.55));

         if (!comman.isMusicEnable) {
             this.btn_music.setNormalSpriteFrame(res_mainScene.btn_soundOff);
             this.btn_music.setSelectedSpriteFrame(res_mainScene.btn_soundOff);
         } else if (comman.isMusicEnable) {
             this.btn_music.setNormalSpriteFrame(res_mainScene.btn_soundOn);
             this.btn_music.setSelectedSpriteFrame(res_mainScene.btn_soundOn);
         }

         var relatedTag = this.getRandomInt(0,  1);
         this.btn_relatedGames = cc.MenuItemImage.create(res_comman.logo_bg, res_comman.logo_bg, this.onRelatedGames, this);
         this.btn_relatedGames.setScale(1.0);
         this.btn_relatedGames.setTag(relatedTag);
         this.btn_relatedGames.setPosition(cc.p(comman.winSize().width * 0.5, this.btn_relatedGames.getContentSize().height * -1.0));

         this.relatedGames_Img = cc.Sprite.create(res_resource[0]);
         this.relatedGames_Img.setScaleX((this.btn_relatedGames.getContentSize().width - 10) / this.relatedGames_Img.getContentSize().width);
         this.relatedGames_Img.setScaleY((this.btn_relatedGames.getContentSize().height - 10) / this.relatedGames_Img.getContentSize().width);
         this.relatedGames_Img.setPosition(this.btn_relatedGames.getContentSize().width / 2, this.btn_relatedGames.getContentSize().height / 2);
         this.btn_relatedGames.addChild(this.relatedGames_Img);

         this.MainMenu = cc.Menu.create(this.btn_bb_icon, this.btn_more, this.btn_music, this.btn_relatedGames);
         this.MainMenu.setPosition(cc.p(0, 0));
         this.addChild(this.MainMenu, 5000);

         this.prt_Sparkle = cc.ParticleSystem.create(res_comman.sparkle_1_plist);
         this.prt_Sparkle.setScale(1.5);
         this.prt_Sparkle.stopSystem();
         this.addChild(this.prt_Sparkle);
         this.prt_Sparkle.setLocalZOrder(500);

         this.schedule(this.update);

         // this.createMainMenu();
     },
     restartTimer: function() {
         var totalTime = 50.0;
         if ((this.progressBar.getPercentage() + 20) > 100) {
             this.progressBar.stopAllActions();
             this.progressBar.runAction(cc.ProgressTo.create(totalTime, 0));
         } else {
             this.progressBar.stopAllActions();
             var startTime = this.progressBar.getPercentage() + 20;
             totalTime = totalTime * startTime / 100;
             this.progressBar.setPercentage(startTime);
             this.progressBar.runAction(cc.ProgressTo.create(totalTime, 0));
         }
     },
     update: function(dt) {
         // console.log("Update Call");
         if (this.progressBar.getPercentage() <= 0) {
             this.isTouchOn = false;
             this.displayGameOverPopup();
         }
         if (this.progressBar.getPercentage() < 30) {
             this.progressBar.setSprite(cc.Sprite.create(res_minigame.red));
         } else {
             this.progressBar.setSprite(cc.Sprite.create(res_minigame.Green));
         }
     },
     createPlateLayer: function() {
         this.lyl_plate = cc.Layer.create();
         this.addChild(this.lyl_plate);

         this.createCharcter();

         this.plates = [];

         this.addPlate(6);
         this.checkPouStatus();
     },
     addPlate: function(noOfPlateAdd) {
         for (var i = 1; i <= noOfPlateAdd; i++) {
             var plate_tmp = cc.Sprite.create("RES/MG/Tube.png");
             if (this.plates.length > 0) {
                 plate_tmp.setPosition(this.plates[this.plates.length - 1].getPositionX() + 150, 200);
             } else {
                 plate_tmp.setPosition(100, 200);
             }
             plate_tmp.setScale(0.75);
             this.lyl_plate.addChild(plate_tmp);
             this.plates.push(plate_tmp);

             if (this.plates.length > 1) {
                 if (comman.getRandomInt(1, 3) == 2 && this.plates[this.plates.length - 2].getOpacity() == 255) {
                     this.plates[this.plates.length - 1].setOpacity(0);
                 } else if (comman.getRandomInt(1, 30) == 2) {
                     var coin_tmp = cc.Sprite.create("RES/MG/clock.png");
                     coin_tmp.setPosition(75.5, 120);
                     coin_tmp.setTag(2);
                     plate_tmp.addChild(coin_tmp);
                 } else //if(comman.getRandomInt(1,10) == 2)
                 {
                     var coin_tmp = cc.Sprite.create("RES/PA/COM/Coin.png");
                     coin_tmp.setPosition(75.5, 120);
                     coin_tmp.setTag(1);
                     plate_tmp.addChild(coin_tmp);
                 }
             }
         }
     },
     moveBackLayer: function(step) {
         // console.log("Step : "+step);
         // if(step == 1)
         {
             if (this.char_body.getTag() == 0) {
                 this.restartTimer();
             }

             this.char_body.setTag(this.char_body.getTag() + (step));
             this.lyl_plate.runAction(cc.Sequence.create(cc.MoveBy.create((0.2), cc.p(-(150 * step), 0)), cc.callFunc(function() {
                 this.checkPouStatus();
             }.bind(this))));
             this.char_body.stopAllActions();
             this.char_body.runAction(cc.Sequence.create(cc.JumpTo.create((0.2), this.plates[this.char_body.getTag()].getPosition(), 50, 1)));
             this.addPlate(step);

             this.gainScore += step;
             this.lbl_score_main.setString("Score: " + this.gainScore, "Pou", 26);
         }
     },
     checkPouStatus: function() {
         this.plates[this.char_body.getTag()].runAction(cc.RepeatForever.create(cc.JumpBy.create(0.7, cc.p(0, 0), 8, 1)));
         this.char_body.runAction(cc.RepeatForever.create(cc.JumpBy.create(0.7, cc.p(0, 0), 8, 1)));
         if (this.plates[this.char_body.getTag()].getOpacity() == 0) {
             this.displayGameOverPopup();
         } else if (this.plates[this.char_body.getTag()].getChildByTag(1) != null) {
             totalCoin++;
             this.gainCoin++;
             this.plates[this.char_body.getTag()].getChildByTag(1).setVisible(false);
             this.coin_move.setPosition(100, 320);
             this.coin_move.setScale(1.0);
             this.coin_move.runAction(cc.Sequence.create(cc.MoveTo.create(0.2, this.coin_bg.getPosition()), cc.callFunc(function() {
                 this.lbl_coin_main.setString(this.gainCoin + "");
             }.bind(this)), cc.ScaleTo.create(0, 0)));
         } else if (this.plates[this.char_body.getTag()].getChildByTag(2) != null) {
             this.plates[this.char_body.getTag()].getChildByTag(2).setVisible(false);
             this.restartTimer();
         }
     },
     createCharcter: function() {
         this.char_body = cc.Sprite.create("RES/PA/1/CH/" + char_color + "/Char.png");
         this.char_body.setPosition(100, 200);
         this.char_body.setAnchorPoint(0.5, 0.1);
         this.char_body.setScale(0.3);
         this.char_body.setTag(0);
         this.lyl_plate.addChild(this.char_body, 10);

         this.POS_char_dummy_body = cc.p(144.5, 130.5);
         this.char_dummy_body = cc.Sprite.create("RES/PA/1/CH/3/Char.png");
         this.char_dummy_body.setPosition(this.POS_char_dummy_body);
         this.char_dummy_body.setScale(1.0);
         this.char_dummy_body.setOpacity(0);
         this.char_body.addChild(this.char_dummy_body);

         this.char_eye_l = cc.Sprite.create("RES/PA/1/CH/White_Part_R.png");
         this.char_eye_l.setPosition(cc.p(94.5, 257));
         this.char_eye_l.setScale(1.0);
         this.char_dummy_body.addChild(this.char_eye_l);

         this.char_eye_r = cc.Sprite.create("RES/PA/1/CH/White_Part_R.png");
         this.char_eye_r.setPosition(cc.p(194.5, 257));
         this.char_eye_r.setScale(1.0);
         this.char_dummy_body.addChild(this.char_eye_r);

         this.char_eye_ball_l = cc.Sprite.create("RES/PA/1/CH/Eye_Ball/" + char_eye_ball + ".png");
         this.char_eye_ball_l.setPosition(cc.p(51, 56));
         this.char_eye_ball_l.setScale(1.0);
         this.char_eye_l.addChild(this.char_eye_ball_l);

         this.char_eye_ball_l.runAction(cc.RepeatForever.create(cc.Sequence.create(cc.MoveBy.create(0.05, -1, 1), cc.MoveBy.create(0.1, 2, -2), cc.MoveBy.create(0.05, -1, 1))));

         this.char_eye_ball_r = cc.Sprite.create("RES/PA/1/CH/Eye_Ball/" + char_eye_ball + ".png");
         this.char_eye_ball_r.setPosition(cc.p(51, 56));
         this.char_eye_ball_r.setScale(1.0);
         this.char_eye_r.addChild(this.char_eye_ball_r);

         this.char_eye_ball_r.runAction(cc.RepeatForever.create(cc.Sequence.create(cc.MoveBy.create(0.05, -1, 1), cc.MoveBy.create(0.1, 2, -2), cc.MoveBy.create(0.05, -1, 1))));

         this.char_eye_up_l = cc.Sprite.create("RES/PA/1/CH/White_Part_R1.png");
         this.char_eye_up_l.setPosition(cc.p(51, 56));
         this.char_eye_up_l.setScale(1.0);
         this.char_eye_l.addChild(this.char_eye_up_l);

         this.char_eye_up_r = cc.Sprite.create("RES/PA/1/CH/White_Part_R1.png");
         this.char_eye_up_r.setPosition(cc.p(51, 56));
         this.char_eye_up_r.setScale(1.0);
         this.char_eye_r.addChild(this.char_eye_up_r);

         this.char_startEyeBlink();

         this.char_Shirts = cc.Sprite.create("RES/PA/1/CH/Mustaches/" + 1 + ".png");
         this.char_Shirts.setPosition(cc.p(144.5, 74.5));
         this.char_Shirts.setScale(1.0);
         this.char_Shirts.setVisible(false);
         this.char_body.addChild(this.char_Shirts);

         if (char_shirts_type != 0 && char_shirts_color != 0) {
             this.char_Shirts.setTexture("RES/PA/1/CH/Shirts/" + char_shirts_type + "/" + char_shirts_color + ".png");
             this.char_Shirts.setVisible(true);
         }

         this.char_Coat = cc.Sprite.create("RES/PA/1/CH/Coat/" + 1 + ".png");
         this.char_Coat.setPosition(cc.p(144.5, 74.5));
         this.char_Coat.setScale(1.0);
         this.char_Coat.setVisible(false);
         this.char_body.addChild(this.char_Coat);

         if (char_coats != 0) {
             this.char_Coat.setTexture("RES/PA/1/CH/Coat/" + char_coats + ".png");
             this.char_Coat.setVisible(true);
         }

         this.char_Dust = cc.Sprite.create("RES/PA/3/Dust.png");
         this.char_Dust.setPosition(cc.p(144.5, 114.5));
         this.char_Dust.setScale(1.0);
         this.char_Dust.setOpacity(char_dirt);
         this.char_body.addChild(this.char_Dust);

         this.char_Mouth_1 = cc.Sprite.create("RES/PA/1/CH/Mouth_1.png");
         this.char_Mouth_1.setPosition(cc.p(144.5, 150.5));
         this.char_Mouth_1.setScale(1.0);
         this.char_dummy_body.addChild(this.char_Mouth_1);

         this.char_Mouth_3 = cc.Sprite.create("RES/PA/1/CH/Mouth_3.png");
         this.char_Mouth_3.setPosition(cc.p(144.5, 150.5));
         this.char_Mouth_3.setAnchorPoint(cc.p(0.5, 0.7));
         this.char_Mouth_3.setScale(0.5, 0.0);
         this.char_dummy_body.addChild(this.char_Mouth_3);

         this.char_Mouth_4 = cc.Sprite.create("RES/PA/1/CH/Mouth_4.png");
         this.char_Mouth_4.setPosition(cc.p(144.5, 150.5));
         this.char_Mouth_4.setScale(0.0);
         this.char_dummy_body.addChild(this.char_Mouth_4);

         this.char_mustaches = cc.Sprite.create("RES/PA/1/CH/Mustaches/" + 1 + ".png");
         this.char_mustaches.setPosition(cc.p(144.5, 160.5));
         this.char_mustaches.setScale(1.0);
         this.char_mustaches.setVisible(false);
         this.char_dummy_body.addChild(this.char_mustaches);

         if (char_mustaches != 0) {
             this.char_mustaches.setTexture("RES/PA/1/CH/Mustaches/" + char_mustaches + ".png");
             this.char_mustaches.setVisible(true);
             this.char_Mouth_3.setVisible(false);
             this.char_Mouth_1.setVisible(false);
         }

         this.char_glasses = cc.Sprite.create("RES/PA/1/CH/Glasses/" + 1 + ".png");
         this.char_glasses.setPosition(cc.p(144.5, 257));
         this.char_glasses.setScale(1.0);
         this.char_glasses.setVisible(false);
         this.char_dummy_body.addChild(this.char_glasses);

         if (char_glasse != 0) {
             this.char_glasses.setTexture("RES/PA/1/CH/Glasses/" + char_glasse + ".png");
             this.char_glasses.setVisible(true);
         }

         // this.move_tool = this.char_Mouth_3;   
     },
     char_startEyeBlink: function() {
         this.char_eye_up_l_animation = cc.Animation.create();
         this.char_eye_up_l_animation.addSpriteFrameWithFile("RES/PA/1/CH/" + char_color + "/Char_Eb_1.png");
         this.char_eye_up_l_animation.addSpriteFrameWithFile("RES/PA/1/CH/" + char_color + "/Char_Eb_2.png");
         this.char_eye_up_l_animation.addSpriteFrameWithFile("RES/PA/1/CH/" + char_color + "/Char_Eb_2.png");
         this.char_eye_up_l_animation.addSpriteFrameWithFile("RES/PA/1/CH/" + char_color + "/Char_Eb_2.png");
         this.char_eye_up_l_animation.addSpriteFrameWithFile("RES/PA/1/CH/" + char_color + "/Char_Eb_1.png");
         this.char_eye_up_l_animation.addSpriteFrameWithFile("RES/PA/1/CH/White_Part_R1.png");
         this.char_eye_up_l_animation.setDelayPerUnit(0.1);

         this.char_eye_up_l.setTexture("RES/PA/1/CH/White_Part_R1.png");
         this.char_eye_up_r.setTexture("RES/PA/1/CH/White_Part_R1.png");

         this.char_eye_up_l.stopAllActions();
         this.char_eye_up_l.runAction(cc.RepeatForever.create(cc.Sequence.create(cc.DelayTime.create(2.0), cc.Animate.create(this.char_eye_up_l_animation.clone()), cc.DelayTime.create(3.0))));

         this.char_eye_up_r.stopAllActions();
         this.char_eye_up_r.runAction(cc.RepeatForever.create(cc.Sequence.create(cc.DelayTime.create(2.0), cc.Animate.create(this.char_eye_up_l_animation.clone()), cc.DelayTime.create(3.0))));
     },
     createGameOverPopup: function() {
         this.lyl_GOPopup = cc.Layer.create();
         this.lyl_GOPopup.setScale(0.0);
         this.addChild(this.lyl_GOPopup, 500);

         this.bg_GOPopup1 = cc.Sprite.create(res_bedroom.night_layer);
         this.bg_GOPopup1.setPosition(comman.winSize().width / 2, comman.winSize().height / 2);
         this.bg_GOPopup1.setOpacity(150);
         this.lyl_GOPopup.addChild(this.bg_GOPopup1);

         this.bg_GOPopup = cc.Sprite.create("RES/PA/COM/NotEnoughPopup.png");
         this.bg_GOPopup.setPosition(comman.winSize().width / 2, comman.winSize().height / 2);
         this.bg_GOPopup.setScale(1.0);
         this.lyl_GOPopup.addChild(this.bg_GOPopup);

         this.bg_GOPopup_title = cc.LabelTTF.create("Game Over", "Pou", 32);
         this.bg_GOPopup_title.setPosition(cc.p(197.5, 420));
         this.bg_GOPopup_title.setColor(cc.color(255, 255, 255));
         this.bg_GOPopup_title.enableStroke(cc.color(0, 0, 0), 3);
         this.bg_GOPopup_title.setScale(1.0);
         this.bg_GOPopup.addChild(this.bg_GOPopup_title, 10);

         this.bg_GOPopup_meg1 = cc.LabelTTF.create("Pou fell!", "Pou", 30);
         this.bg_GOPopup_meg1.setPosition(cc.p(197.5, 370));
         this.bg_GOPopup_meg1.setColor(cc.color(255, 78, 106));
         this.bg_GOPopup_meg1.enableStroke(cc.color(0, 0, 0), 3);
         this.bg_GOPopup_meg1.setScale(1.0);
         this.bg_GOPopup.addChild(this.bg_GOPopup_meg1, 10);

         this.bg_GOPopup_meg2 = cc.LabelTTF.create("Score: " + this.gainScore, "Pou", 30);
         this.bg_GOPopup_meg2.setPosition(cc.p(197.5, 320));
         this.bg_GOPopup_meg2.setColor(cc.color(255, 255, 255));
         this.bg_GOPopup_meg2.enableStroke(cc.color(0, 0, 0), 3);
         this.bg_GOPopup_meg2.setScale(0.0);
         this.bg_GOPopup.addChild(this.bg_GOPopup_meg2, 10);

         this.GOPopup_coin_bg = cc.MenuItemImage.create(res_playcom.Coin_bg, res_playcom.Coin_bg, this.onNextPrvLevel, this);
         this.GOPopup_coin_bg.setScale(1.0);
         this.GOPopup_coin_bg.setPosition(cc.p(197.5, 320));
         this.bg_GOPopup.addChild(this.GOPopup_coin_bg, 5000);

         this.GOPopup_coin_main = cc.MenuItemImage.create(res_playcom.Coin, res_playcom.Coin, this.onNextPrvLevel, this);
         this.GOPopup_coin_main.setScale(1.0);
         this.GOPopup_coin_main.setPosition(cc.p(18, 18));
         this.GOPopup_coin_bg.addChild(this.GOPopup_coin_main);

         this.lbl_GOPopup_coin_main = cc.LabelTTF.create("+" + this.gainCoin + "", "Pou", 26);
         this.lbl_GOPopup_coin_main.setPosition(cc.p(66, 18));
         this.lbl_GOPopup_coin_main.setColor(cc.color(255, 255, 0));
         this.lbl_GOPopup_coin_main.enableStroke(cc.color(0, 0, 0), 3);
         this.lbl_GOPopup_coin_main.setScale(1.0);
         this.GOPopup_coin_main.addChild(this.lbl_GOPopup_coin_main);

         this.btn_Close_NEP = cc.MenuItemImage.create("RES/MG/Play_Game_2.png", "RES/MG/Play_Game_2.png", this.onGOMenuMainClick, this);
         this.btn_Close_NEP.setScale(1.0);
         this.btn_Close_NEP.setTag(1);
         this.btn_Close_NEP.setPosition(cc.p(291.5, 220));

         this.lbl_GOPopup_Close_main = cc.LabelTTF.create("Quit", "Pou", 30);
         this.lbl_GOPopup_Close_main.setPosition(cc.p(90, 33.5));
         this.lbl_GOPopup_Close_main.setColor(cc.color(0, 0, 0));
         // this.lbl_GOPopup_Close_main.enableStroke(cc.color(0, 0, 0),3);        
         this.lbl_GOPopup_Close_main.setScale(1.0);
         this.btn_Close_NEP.addChild(this.lbl_GOPopup_Close_main);

         this.btn_PlayGame_NEP = cc.MenuItemImage.create("RES/MG/Play_Game_1.png", "RES/MG/Play_Game_1.png", this.onGOMenuMainClick, this);
         this.btn_PlayGame_NEP.setScale(1.0);
         this.btn_PlayGame_NEP.setTag(2);
         this.btn_PlayGame_NEP.setPosition(cc.p(103.5, 220));

         this.lbl_GOPopup_PlayAgain_main = cc.LabelTTF.create("Play Again", "Pou", 30);
         this.lbl_GOPopup_PlayAgain_main.setPosition(cc.p(90, 33.5));
         this.lbl_GOPopup_PlayAgain_main.setColor(cc.color(0, 0, 0));
         // this.lbl_GOPopup_PlayAgain_main.enableStroke(cc.color(0, 0, 0),3);        
         this.lbl_GOPopup_PlayAgain_main.setScale(1.0);
         this.btn_PlayGame_NEP.addChild(this.lbl_GOPopup_PlayAgain_main);

         this.menu_NEP = cc.Menu.create(this.btn_Close_NEP, this.btn_PlayGame_NEP);
         this.menu_NEP.setPosition(cc.p(0, 0));
         this.bg_GOPopup.addChild(this.menu_NEP);

         // this.createLevel_1_Popup();
     },
     displayGameOverPopup: function() {
         this.isTouchOn = false;
         this.lyl_plate.stopAllActions();
         this.unschedule(this.update);
         // console.log("Update Stop");
         this.progressBar.stopAllActions();
         var startTime = this.progressBar.getPercentage();

         if (startTime <= 0) {
             this.bg_GOPopup_meg1.setString("Time's up!");
         } else {
             this.bg_GOPopup_meg1.setString("Pou fell!");
         }

         this.bg_GOPopup_meg2.setString("Score: " + this.gainScore);
         this.lbl_GOPopup_coin_main.setString("+" + this.gainCoin + "");

         this.lyl_GOPopup.setScale(1.0);
         this.btn_relatedGames.runAction(cc.Sequence.create(cc.DelayTime.create(0.0), cc.EaseBackOut.create(cc.MoveTo.create(0.5, cc.p(comman.winSize().width * 0.5, 260)))));
     },
     onGOMenuMainClick: function(sender) {
         if (sender.getNumberOfRunningActions() == 0) {
             sender.stopAllActions();
             sender.runAction(cc.Sequence.create(cc.ScaleTo.create(0.0, 1.0), cc.ScaleTo.create(0.2, 0.9), cc.ScaleTo.create(0.2, 1.0)));

             var tag = sender.getTag();
             if (tag == 1) {
                 comman.showInterstitial();
                 cc.director.runScene(PlayScene.scene());
             } else if (tag == 2) {
                 comman.showInterstitial();
                 cc.director.runScene(GameScene.scene());
             } else if (tag == 3) {
                 this.lyl_FPopup.setScale(0.0);
             }
         }
     },
     createFirstPopup: function() {
         this.lyl_FPopup = cc.Layer.create();
         this.lyl_FPopup.setScale(1.0);
         this.addChild(this.lyl_FPopup, 500);

         this.bg_FPopup1 = cc.Sprite.create(res_bedroom.night_layer);
         this.bg_FPopup1.setPosition(comman.winSize().width / 2, comman.winSize().height / 2);
         this.bg_FPopup1.setOpacity(150);
         this.lyl_FPopup.addChild(this.bg_FPopup1);

         this.bg_FPopup = cc.Sprite.create("RES/PA/COM/NotEnoughPopup.png");
         this.bg_FPopup.setPosition(comman.winSize().width / 2, comman.winSize().height / 2);
         this.bg_FPopup.setScale(1.0);
         this.lyl_FPopup.addChild(this.bg_FPopup);

         this.bg_FPopup_title = cc.LabelTTF.create("Water Hop", "Pou", 39);
         this.bg_FPopup_title.setPosition(cc.p(197.5, 420));
         this.bg_FPopup_title.setColor(cc.color(255, 255, 255));
         this.bg_FPopup_title.enableStroke(cc.color(0, 0, 0), 3);
         this.bg_FPopup_title.setScale(1.0);
         this.bg_FPopup.addChild(this.bg_FPopup_title, 10);

         this.bg_FPopup_meg1 = cc.LabelTTF.create("Tap on the left to hop, or right to double-hop! Don't fall in the water!", "Pou", 36);
         this.bg_FPopup_meg1.setPosition(cc.p(197.5, 300));
         this.bg_FPopup_meg1.setColor(cc.color(255, 78, 106));
         this.bg_FPopup_meg1.enableStroke(cc.color(0, 0, 0), 3);
         this.bg_FPopup_meg1.setScale(1.0);
         this.bg_FPopup_meg1.setDimensions(365, 150);
         this.bg_FPopup_meg1.setHorizontalAlignment(cc.TEXT_ALIGNMENT_CENTER);
         this.bg_FPopup.addChild(this.bg_FPopup_meg1, 10);

         this.btn_PlayGame_FP = cc.MenuItemImage.create("RES/MG/Play_Game_1.png", "RES/MG/Play_Game_1.png", this.onGOMenuMainClick, this);
         this.btn_PlayGame_FP.setScale(1.0);
         this.btn_PlayGame_FP.setTag(3);
         this.btn_PlayGame_FP.setPosition(cc.p(197.5, 90));

         this.lbl_FPopup_Play_main = cc.LabelTTF.create("Play", "Pou", 32);
         this.lbl_FPopup_Play_main.setPosition(cc.p(90, 33.5));
         this.lbl_FPopup_Play_main.setColor(cc.color(0, 0, 0));
         // this.lbl_FPopup_Play_main.enableStroke(cc.color(0, 0, 0),3);        
         this.lbl_FPopup_Play_main.setScale(1.0);
         this.btn_PlayGame_FP.addChild(this.lbl_FPopup_Play_main);

         this.menu_FP = cc.Menu.create(this.btn_PlayGame_FP);
         this.menu_FP.setPosition(cc.p(0, 0));
         this.bg_FPopup.addChild(this.menu_FP);

         // this.createLevel_1_Popup();
     },
     onNextScene: function(dt) {
         comman.stopAllEffect();
         // comman.showInterstitial();
         comman.NextScene = selectedcharacter + 2;
         cc.director.runScene(SplaceScene.scene());
     },
     setTouchEnable: function() {
         this.isTouchOn = true;
     },
     onTouchBegan: function(touch, event) {
         var tp = touch.getLocation();
         var self = event.getCurrentTarget();
         // var tp1 = self.spineBoy.convertToNodeSpace(tp);

         if (self.isTouchOn == false)
             return;

         if (self.lyl_plate.getNumberOfRunningActions() == 0 && self.lyl_GOPopup.getScale() == 0 && self.lyl_FPopup.getScale() == 0) {
             if (tp.x <= 252) {
                 self.moveBackLayer(1);
             } else if (tp.x > 252) {
                 self.moveBackLayer(2);
             }
         }
         return true;
     },
     onTouchMoved: function(touch, event) {
         var tp = touch.getLocation();
         var self = event.getCurrentTarget();
         var tp1 = (tp);
         if (self.isTouchOn == false)
             return;
         if (self.move_tool != null)
             self.move_tool.setPosition(tp1);
         // console.log('setPosition(cc.p(' + tp.x.toFixed(0) + ','  + tp.y.toFixed(0)+'));');
     },
     onTouchEnded: function(touch, event) {
         var tp = touch.getLocation();
         var self = event.getCurrentTarget();
         if (self.isTouchOn == false)
             return;
         var tp1 = (tp);

         // console.log('setPosition(cc.p(' + tp1.x.toFixed(0) + ','  + tp1.y.toFixed(0)+'));');
     },
     onMouseMove: function(event) {
         var tp = event.getLocation();
         var self = event.getCurrentTarget();
         // var tpItemPanel = self.Sidepanel.convertToNodeSpace(tp);
         // console.log('onMouseMove:' + tp.x.toFixed(2) + ','  + tp.y.toFixed(2));


         if (cc.rectContainsPoint(self.btn_more.getBoundingBox(), tp) && self.btn_more.getScale() == 1.0 && self.btn_more.getNumberOfRunningActions() == 0 && self.btn_more.getOpacity() == 255) {
             self.prt_Sparkle.setPosition(self.btn_more.getPosition());
             self.prt_Sparkle.resetSystem();
             self.btn_more.setScale(1.03);
             return;
         } else if (self.btn_more.getScale() == 1.03 && !cc.rectContainsPoint(self.btn_more.getBoundingBox(), tp) && self.btn_more.getNumberOfRunningActions() == 0 && self.btn_more.getOpacity() == 255) {
             self.btn_more.setScale(1.0);
             return;
         }


     },
     onMoreApp: function(sender) {
         
     },
     onMusicButton: function(sender) {
         if (sender.getNumberOfRunningActions() == 0) {
             sender.stopAllActions();
             sender.runAction(cc.Sequence.create(cc.ScaleTo.create(0.0, 1.0), cc.ScaleTo.create(0.2, 0.9), cc.ScaleTo.create(0.2, 1.0)));
             if (comman.isMusicEnable) {
                 sender.setNormalSpriteFrame(res_mainScene.btn_soundOff);
                 sender.setSelectedSpriteFrame(res_mainScene.btn_soundOff);
                 comman.setSoundEnabled(false);
             } else if (!comman.isMusicEnable) {
                 sender.setNormalSpriteFrame(res_mainScene.btn_soundOn);
                 sender.setSelectedSpriteFrame(res_mainScene.btn_soundOn);
                 comman.setSoundEnabled(true);
             }
         }
     },
     onRelatedGames: function(sender) {

     },
     createMainMenu: function() {
         this.btn_bb_icon = cc.MenuItemImage.create(res_comman.bb_icon_3, res_comman.bb_icon_3, this.onMoreApp, this);
         this.btn_bb_icon.setAnchorPoint(cc.p(0.0, 1.0));
         this.btn_bb_icon.setScale(0.8);
         this.btn_bb_icon.setPosition(cc.p(0, comman.winSize().height));

         this.btn_music = cc.MenuItemImage.create(res_mainScene.btn_soundOn, res_mainScene.btn_soundOn, this.onMusicButton, this);
         this.btn_music.setScale(1.0);
         this.btn_music.setPosition(cc.p(comman.winSize().width - this.btn_music.getContentSize().width * 0.5, comman.winSize().height - this.btn_music.getContentSize().height * 0.5));

         if (!comman.isMusicEnable) {
             this.btn_music.setNormalSpriteFrame(res_mainScene.btn_soundOff);
             this.btn_music.setSelectedSpriteFrame(res_mainScene.btn_soundOff);
         } else if (comman.isMusicEnable) {
             this.btn_music.setNormalSpriteFrame(res_mainScene.btn_soundOn);
             this.btn_music.setSelectedSpriteFrame(res_mainScene.btn_soundOn);
         }

         var relatedTag = this.getRandomInt(0,  1);
         this.btn_relatedGames = cc.MenuItemImage.create(res_comman.logo_bg, res_comman.logo_bg, this.onRelatedGames, this);
         this.btn_relatedGames.setScale(1.0);
         this.btn_relatedGames.setTag(relatedTag);
         this.btn_relatedGames.setPosition(cc.p(comman.winSize().width * 0.5, this.btn_relatedGames.getContentSize().height * -1.0));

         this.relatedGames_Img = cc.Sprite.create(res_resource[0]);
         this.relatedGames_Img.setScaleX((this.btn_relatedGames.getContentSize().width - 10) / this.relatedGames_Img.getContentSize().width);
         this.relatedGames_Img.setScaleY((this.btn_relatedGames.getContentSize().height - 10) / this.relatedGames_Img.getContentSize().width);
         this.relatedGames_Img.setPosition(this.btn_relatedGames.getContentSize().width / 2, this.btn_relatedGames.getContentSize().height / 2);
         this.btn_relatedGames.addChild(this.relatedGames_Img);

         this.MainMenu = cc.Menu.create(this.btn_bb_icon, this.btn_music, this.btn_relatedGames);
         this.MainMenu.setPosition(cc.p(0, 0));
         this.addChild(this.MainMenu, 200);
     },
     getRandomInt: function(min, max) {

         return Math.floor(Math.random() * (max - min + 1)) + min;
     }
 });
 GameScene.scene = function() {
     var scene = new cc.Scene();
     var layer = new GameScene();
     scene.addChild(layer);
     return scene;
 }