var PTM_RATIO = 32;
var b2Vec2 = Box2D.Common.Math.b2Vec2,
    b2AABB = Box2D.Collision.b2AABB,
    b2BodyDef = Box2D.Dynamics.b2BodyDef,
    b2Body = Box2D.Dynamics.b2Body,
    b2FixtureDef = Box2D.Dynamics.b2FixtureDef,
    b2Fixture = Box2D.Dynamics.b2Fixture,
    b2World = Box2D.Dynamics.b2World,
    b2MassData = Box2D.Collision.Shapes.b2MassData,
    b2PolygonShape = Box2D.Collision.Shapes.b2PolygonShape,
    b2CircleShape = Box2D.Collision.Shapes.b2CircleShape,
    b2DebugDraw = Box2D.Dynamics.b2DebugDraw,
    b2Shape = Box2D.Collision.Shapes.b2Shape,
    b2Joint = Box2D.Dynamics.Joints.b2Joint,
    b2MouseJoint = Box2D.Dynamics.Joints.b2MouseJoint,
    b2MouseJointDef = Box2D.Dynamics.Joints.b2MouseJointDef,
    b2Settings = Box2D.Common.b2Settings;

var world;
var ctx;
var canvas_width;
var canvas_height;

var PlayScene = cc.Scene.extend({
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

        this.startPos = cc.p(0, 0);
        this.endPos = cc.p(0, 0);

        selectedLevel = 1;

        this.powerMultiplier = 10;
        this.PTM_RATIO = 32.0;

        this.currentPartTouch = -1;
        this.move_tool = null;
        this.move_tool_no = 0;
        this.move_tool_s_pos = cc.p(10000, 10000);
        this.isTouchOn = false;
        this.scheduleOnce(function() {
            this.setTouchEnable();
        }, 1.0, "setTouchEnable");

        this.processCounter = 0;

        this.bg = cc.Sprite.create("RES/PA/1/BG.png");
        this.bg.setPosition(comman.winSize().width / 2, comman.winSize().height / 2);
        this.bg.setScale(1.0);
        this.addChild(this.bg);

        this.lyl_levels = [];
        this.bg_levels = [];
        this.menu_levels = [];
        this.lyl_levels_popup = [];
        this.bg_levels_popup = [];

        this.createCharcter();

        this.createLevel_1();
        this.createLevel_2();
        this.createLevel_3();
        this.createLevel_4();
        this.createLevel_5();

        this.createNotEnoughPopup();

        this.night_layer = cc.Sprite.create(res_bedroom.night_layer);
        this.night_layer.setPosition(comman.winSize().width / 2, comman.winSize().height / 2);
        this.night_layer.setVisible(false);
        this.night_layer.setOpacity(150);
        this.addChild(this.night_layer);

        this.level_name = cc.Sprite.create("RES/PA/" + selectedLevel + "/name.png");
        this.level_name.setPosition(comman.winSize().width / 2, 670);
        this.level_name.setScale(1.0);
        this.addChild(this.level_name);

        this.btn_Prv = cc.MenuItemImage.create(res_playcom.Back, res_playcom.Back, this.onNextPrvLevel, this);
        this.btn_Prv.setScale(1.0);
        this.btn_Prv.setTag(1);
        this.btn_Prv.setPosition(cc.p(50, 670));

        this.btn_Next = cc.MenuItemImage.create(res_playcom.Next, res_playcom.Next, this.onNextPrvLevel, this);
        this.btn_Next.setScale(1.0);
        this.btn_Next.setTag(2);
        this.btn_Next.setPosition(cc.p(454, 670));

        this.NextPrvMenu = cc.Menu.create(this.btn_Prv, this.btn_Next);
        this.NextPrvMenu.setPosition(cc.p(0, 0));
        this.addChild(this.NextPrvMenu);

        this.coin_bg = cc.MenuItemImage.create(res_playcom.Coin_bg, res_playcom.Coin_bg, this.onNextPrvLevel, this);
        this.coin_bg.setScale(1.0);
        this.coin_bg.setPosition(cc.p(252, 770));
        this.addChild(this.coin_bg, 5000);

        this.coin_main = cc.MenuItemImage.create(res_playcom.Coin, res_playcom.Coin, this.onNextPrvLevel, this);
        this.coin_main.setScale(1.0);
        this.coin_main.setPosition(cc.p(18, 18));
        this.coin_bg.addChild(this.coin_main);

        this.lbl_coin_main = cc.LabelTTF.create(totalCoin, "Pou", 26);
        this.lbl_coin_main.setPosition(cc.p(66, 18));
        this.lbl_coin_main.setColor(cc.color(255, 255, 255));
        this.lbl_coin_main.enableStroke(cc.color(0, 0, 0), 3);
        this.lbl_coin_main.setScale(1.0);
        this.coin_main.addChild(this.lbl_coin_main);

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
        // this.btn_more.setPosition(cc.p(this.btn_more.getContentSize().width*0.5,this.btn_more.getContentSize().height*-1.6));
        this.btn_more.setPosition(cc.p(comman.winSize().width - this.btn_more.getContentSize().width * 1.6, comman.winSize().height + this.btn_more.getContentSize().height * 0.55));
        this.btn_more.runAction(cc.Sequence.create(cc.DelayTime.create(0.25), cc.MoveTo.create(0.5, cc.p(comman.winSize().width - this.btn_more.getContentSize().width * 1.6, comman.winSize().height - this.btn_more.getContentSize().height * 0.55))));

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

        this.MainMenu = cc.Menu.create(this.btn_bb_icon, this.btn_more, this.btn_music);
        this.MainMenu.setPosition(cc.p(0, 0));
        this.addChild(this.MainMenu, 5000);

        this.prt_Sparkle = cc.ParticleSystem.create(res_comman.sparkle_1_plist);
        this.prt_Sparkle.setScale(1.5);
        this.prt_Sparkle.stopSystem();
        this.addChild(this.prt_Sparkle);
        this.prt_Sparkle.setLocalZOrder(500);

        this.showSpecificLevel(selectedLevel);

        this.unschedule(this.char_dirtCome);
        this.scheduleOnce(function() {
            this.char_dirtCome();
        }, 20.0, "char_dirtCome");
    },
    showSpecificLevel: function(levelNo) {
        this.bg.setTexture("RES/PA/" + levelNo + "/BG.png");
        this.level_name.setTexture("RES/PA/" + levelNo + "/name.png");
        this.lyl_levels[levelNo].setPosition(cc.p(0, 0));

        if (this.night_layer.isVisible() == true) {
            this.night_layer.setVisible(false);

            this.btn_Lamp.setNormalSpriteFrame("RES/PA/1/Closet_btn_1.png");
            this.btn_Lamp.setSelectedSpriteFrame("RES/PA/1/Closet_btn_1.png");

            this.char_startEyeBlink();
        }
    },
    updateCoin: function() {
        this.lbl_coin_main.setString(totalCoin);
    },
    setEnableMainMenu: function(val) {
        this.NextPrvMenu.setEnabled(val);
        this.menu_levels[1].setEnabled(val);
        this.menu_levels[2].setEnabled(val);
        this.menu_levels[4].setEnabled(val);
    },
    createCharcter: function() {
        this.lyl_charcter = cc.Layer.create();
        this.addChild(this.lyl_charcter);

        this.char_body = cc.Sprite.create("RES/PA/1/CH/" + char_color + "/Char.png");
        this.char_body.setPosition(comman.winSize().width / 2, comman.winSize().height / 2);
        this.char_body.setScale(1.0);
        this.lyl_charcter.addChild(this.char_body);

        this.POS_char_dummy_body = cc.p(comman.winSize().width / 2, comman.winSize().height / 2);
        this.char_dummy_body = cc.Sprite.create("RES/PA/1/CH/3/Char.png");
        this.char_dummy_body.setPosition(this.POS_char_dummy_body);
        this.char_dummy_body.setScale(1.0);
        this.char_dummy_body.setOpacity(0);
        this.lyl_charcter.addChild(this.char_dummy_body);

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

        // this.char_eye_up_l.stopAllActions();
        // this.char_eye_up_l.runAction(cc.RepeatForever.create(cc.Sequence.create(cc.DelayTime.create(2.0),cc.Animate.create(this.char_eye_up_l_animation),cc.DelayTime.create(3.0))));

        this.char_eye_up_r = cc.Sprite.create("RES/PA/1/CH/White_Part_R1.png");
        this.char_eye_up_r.setPosition(cc.p(51, 56));
        this.char_eye_up_r.setScale(1.0);
        this.char_eye_r.addChild(this.char_eye_up_r);

        this.char_startEyeBlink();

        // this.char_eye_up_r.stopAllActions();
        // this.char_eye_up_r.runAction(cc.RepeatForever.create(cc.Sequence.create(cc.DelayTime.create(2.0),cc.Animate.create(this.char_eye_up_l_animation),cc.DelayTime.create(3.0))));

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

        this.char_mouthOpenActionStart();

        // this.char_Mouth_3.runAction(cc.RepeatForever.create(cc.Sequence.create(cc.DelayTime.create(1.0),cc.ScaleTo.create(0.3,1.0,1.0),cc.DelayTime.create(2.0),cc.ScaleTo.create(0.3,0.5,0.0),cc.DelayTime.create(3.0))));
        // this.char_Mouth_1.runAction(cc.RepeatForever.create(cc.Sequence.create(cc.DelayTime.create(1.0),cc.ScaleTo.create(0.0,0.0,0.0),cc.DelayTime.create(2.6),cc.ScaleTo.create(0.0,1.0,1.0),cc.DelayTime.create(3.0))));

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
    char_dirtCome: function() {
        char_dirt = 255;
        this.char_Dust.setOpacity(char_dirt);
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
    char_stopEyeBlink: function() {
        this.char_eye_up_l.stopAllActions();
        this.char_eye_up_r.stopAllActions();

        this.char_eye_up_l.setTexture("RES/PA/1/CH/" + char_color + "/Char_Eb_2.png");
        this.char_eye_up_r.setTexture("RES/PA/1/CH/" + char_color + "/Char_Eb_2.png");
    },
    char_mouthOpenActionStart: function() {
        this.char_Mouth_1.setScale(1.0);
        this.char_Mouth_3.setScale(0.5, 0.0);
        this.char_Mouth_4.setScale(0.0);

        this.char_Mouth_3.stopAllActions();
        this.char_Mouth_1.stopAllActions();
        this.char_Mouth_3.runAction(cc.RepeatForever.create(cc.Sequence.create(cc.DelayTime.create(1.0), cc.ScaleTo.create(0.3, 1.0, 1.0), cc.DelayTime.create(2.0), cc.ScaleTo.create(0.3, 0.5, 0.0), cc.DelayTime.create(3.0))));
        this.char_Mouth_1.runAction(cc.RepeatForever.create(cc.Sequence.create(cc.DelayTime.create(1.0), cc.ScaleTo.create(0.0, 0.0, 0.0), cc.DelayTime.create(2.6), cc.ScaleTo.create(0.0, 1.0, 1.0), cc.DelayTime.create(3.0))));
    },
    char_mouthOpenActionEnd: function() {
        this.char_Mouth_3.stopAllActions();
        this.char_Mouth_1.stopAllActions();

        this.char_Mouth_1.setScale(1.0);
        this.char_Mouth_3.setScale(0.5, 0.0);
    },
    char_eatActionStart: function() {
        this.char_Mouth_3.stopAllActions();
        this.char_Mouth_1.stopAllActions();
        this.char_Mouth_1.setScale(0.0);
        this.char_Mouth_3.setScale(0.5, 0.0);
        this.char_Mouth_4.setScale(1.0);


        this.char_Mouth_4_animation = cc.Animation.create();
        this.char_Mouth_4_animation.addSpriteFrameWithFile("RES/PA/1/CH/Mouth_5.png");
        this.char_Mouth_4_animation.addSpriteFrameWithFile("RES/PA/1/CH/Mouth_4.png");
        this.char_Mouth_4_animation.setDelayPerUnit(0.2);

        this.char_Mouth_4.setTexture("RES/PA/1/CH/Mouth_4.png");

        this.char_Mouth_4.stopAllActions();
        this.char_Mouth_4.runAction(cc.Sequence.create(cc.Repeat.create(cc.Animate.create(this.char_Mouth_4_animation.clone()), 4), cc.callFunc(function() {
            this.char_mouthOpenActionStart();
        }.bind(this))));
    },
    moveEye: function(tp) {
        var p = cc.p((tp.x - this.POS_char_dummy_body.x), (tp.y - this.POS_char_dummy_body.y));
        if (this.char_dummy_body.getPositionX() > (this.POS_char_dummy_body.x - 10) && p.x < 0) {
            this.char_dummy_body.setPositionX(this.char_dummy_body.getPositionX() - 1);
        }
        if (this.char_dummy_body.getPositionX() < (this.POS_char_dummy_body.x + 10) && p.x > 0) {
            this.char_dummy_body.setPositionX(this.char_dummy_body.getPositionX() + 1);
        }
        if (this.char_dummy_body.getPositionY() > (this.POS_char_dummy_body.y - 10) && p.y < 0) {
            this.char_dummy_body.setPositionY(this.char_dummy_body.getPositionY() - 1);
        }
        if (this.char_dummy_body.getPositionY() < (this.POS_char_dummy_body.y + 10) && p.y > 0) {
            this.char_dummy_body.setPositionY(this.char_dummy_body.getPositionY() + 1);
        }

        if (this.char_eye_ball_l.getPositionX() > (51 - 4) && p.x < 0) {
            this.char_eye_ball_l.setPositionX(this.char_eye_ball_l.getPositionX() - 0.5);
            this.char_eye_ball_r.setPositionX(this.char_eye_ball_r.getPositionX() - 0.5);
        }
        if (this.char_eye_ball_l.getPositionX() < (51 + 4) && p.x > 0) {
            this.char_eye_ball_l.setPositionX(this.char_eye_ball_l.getPositionX() + 0.5);
            this.char_eye_ball_r.setPositionX(this.char_eye_ball_r.getPositionX() + 0.5);
        }
        if (this.char_eye_ball_l.getPositionY() > (56 - 4) && p.y < 0) {
            this.char_eye_ball_l.setPositionY(this.char_eye_ball_l.getPositionY() - 0.5);
            this.char_eye_ball_r.setPositionY(this.char_eye_ball_r.getPositionY() - 0.5);
        }
        if (this.char_eye_ball_l.getPositionY() < (56 + 4) && p.y > 0) {
            this.char_eye_ball_l.setPositionY(this.char_eye_ball_l.getPositionY() + 0.5);
            this.char_eye_ball_r.setPositionY(this.char_eye_ball_r.getPositionY() + 0.5);
        }
    },
    stopMoveEye: function() {
        this.char_dummy_body.setPosition(this.POS_char_dummy_body);
        this.char_eye_ball_l.setPosition(cc.p(51, 56));
        this.char_eye_ball_r.setPosition(cc.p(51, 56));
    },
    createNotEnoughPopup: function() {
        this.lyl_NotEnoughPopup = cc.Layer.create();
        this.lyl_NotEnoughPopup.setScale(0);
        this.addChild(this.lyl_NotEnoughPopup, 500);

        this.bg_NotEnoughPopup1 = cc.Sprite.create(res_bedroom.night_layer);
        this.bg_NotEnoughPopup1.setPosition(comman.winSize().width / 2, comman.winSize().height / 2);
        this.bg_NotEnoughPopup1.setOpacity(150);
        this.lyl_NotEnoughPopup.addChild(this.bg_NotEnoughPopup1);

        this.bg_NotEnoughPopup = cc.Sprite.create("RES/PA/COM/NotEnoughPopup.png");
        this.bg_NotEnoughPopup.setPosition(comman.winSize().width / 2, comman.winSize().height / 2);
        this.bg_NotEnoughPopup.setScale(1.0);
        this.lyl_NotEnoughPopup.addChild(this.bg_NotEnoughPopup);

        this.bg_NotEnoughPopup_title = cc.LabelTTF.create("Not enough coins!", "Pou", 28);
        this.bg_NotEnoughPopup_title.setPosition(cc.p(197.5, 420));
        this.bg_NotEnoughPopup_title.setColor(cc.color(255, 255, 255));
        this.bg_NotEnoughPopup_title.enableStroke(cc.color(255, 0, 0), 3);
        this.bg_NotEnoughPopup_title.setScale(1.0);
        this.bg_NotEnoughPopup.addChild(this.bg_NotEnoughPopup_title, 10);

        this.bg_NotEnoughPopup_meg1 = cc.LabelTTF.create("You need 10 more coins in order to buy this.", "Pou", 30);
        this.bg_NotEnoughPopup_meg1.setPosition(cc.p(197.5, 320));
        this.bg_NotEnoughPopup_meg1.setColor(cc.color(255, 251, 0));
        this.bg_NotEnoughPopup_meg1.enableStroke(cc.color(0, 0, 0), 3);
        this.bg_NotEnoughPopup_meg1.setScale(1.0);
        this.bg_NotEnoughPopup_meg1.setDimensions(365, 100);
        this.bg_NotEnoughPopup_meg1.setHorizontalAlignment(cc.TEXT_ALIGNMENT_CENTER);
        this.bg_NotEnoughPopup.addChild(this.bg_NotEnoughPopup_meg1, 10);

        this.bg_NotEnoughPopup_meg2 = cc.LabelTTF.create("Play games to collect coins.", "Pou", 30);
        this.bg_NotEnoughPopup_meg2.setPosition(cc.p(197.5, 220));
        this.bg_NotEnoughPopup_meg2.setColor(cc.color(255, 251, 0));
        this.bg_NotEnoughPopup_meg2.enableStroke(cc.color(0, 0, 0), 3);
        this.bg_NotEnoughPopup_meg2.setScale(1.0);
        this.bg_NotEnoughPopup_meg2.setDimensions(365, 100);
        this.bg_NotEnoughPopup_meg2.setHorizontalAlignment(cc.TEXT_ALIGNMENT_CENTER);
        this.bg_NotEnoughPopup.addChild(this.bg_NotEnoughPopup_meg2, 10);

        this.btn_Close_NEP = cc.MenuItemImage.create("RES/PA/COM/Cencel.png", "RES/PA/COM/Cencel.png", this.onNEPMenuMainClick, this);
        this.btn_Close_NEP.setScale(1.0);
        this.btn_Close_NEP.setTag(1);
        this.btn_Close_NEP.setPosition(cc.p(395, 468));

        this.btn_PlayGame_NEP = cc.MenuItemImage.create("RES/PA/COM/Play_Game.png", "RES/PA/COM/Play_Game.png", this.onNEPMenuMainClick, this);
        this.btn_PlayGame_NEP.setScale(1.0);
        this.btn_PlayGame_NEP.setTag(2);
        this.btn_PlayGame_NEP.setPosition(cc.p(197.5, 70));

        this.menu_NEP = cc.Menu.create(this.btn_Close_NEP, this.btn_PlayGame_NEP);
        this.menu_NEP.setPosition(cc.p(0, 0));
        this.bg_NotEnoughPopup.addChild(this.menu_NEP);

        // this.createLevel_1_Popup();
    },
    onNEPMenuMainClick: function(sender) {
        if (sender.getNumberOfRunningActions() == 0) {
            sender.stopAllActions();
            sender.runAction(cc.Sequence.create(cc.ScaleTo.create(0.0, 1.0), cc.ScaleTo.create(0.2, 0.9), cc.ScaleTo.create(0.2, 1.0)));

            var tag = sender.getTag();
            if (tag == 1) {
                this.lyl_NotEnoughPopup.setScale(0);
                this.lyl_levels_popup[selectedLevel].setScale(1.0);
            } else if (tag == 2) {
                comman.showInterstitial();
                cc.director.runScene(GameScene.scene());
            }
        }
    },
    //Level 1 (Bed Room)
    createLevel_1: function() {
        var cretedLevel = 1;

        this.lyl_levels[cretedLevel] = cc.Layer.create();
        this.lyl_levels[cretedLevel].setPosition(cc.p(504, 0));
        this.addChild(this.lyl_levels[cretedLevel]);

        // this.bg_levels[cretedLevel] = cc.Sprite.create("RES/PA/"+cretedLevel+"/BG.png");
        // this.bg_levels[cretedLevel].setPosition(comman.winSize().width/2,comman.winSize().height/2);
        // this.bg_levels[cretedLevel].setScale(1.0);
        // this.lyl_levels[cretedLevel].addChild(this.bg_levels[cretedLevel]);

        this.btn_Closet = cc.MenuItemImage.create("RES/PA/1/Closet_btn.png", "RES/PA/1/Closet_btn.png", this.onLevel1MainMenuClick, this);
        this.btn_Closet.setScale(1.0);
        this.btn_Closet.setTag(1);
        this.btn_Closet.setPosition(cc.p(70, 80));

        this.btn_Lamp = cc.MenuItemImage.create("RES/PA/1/Closet_btn_1.png", "RES/PA/1/Closet_btn_1.png", this.onLevel1MainMenuClick, this);
        this.btn_Lamp.setScale(1.0);
        this.btn_Lamp.setTag(2);
        this.btn_Lamp.setPosition(cc.p(434, 80));

        this.menu_levels[cretedLevel] = cc.Menu.create(this.btn_Closet, this.btn_Lamp);
        this.menu_levels[cretedLevel].setPosition(cc.p(0, 0));
        this.lyl_levels[cretedLevel].addChild(this.menu_levels[cretedLevel]);

        this.createLevel_1_Popup();
    },
    createLevel_1_Popup: function() {
        var cretedLevel = 1;
        this.lyl_levels_popup[cretedLevel] = cc.Layer.create();
        this.lyl_levels_popup[cretedLevel].setScale(0);
        this.addChild(this.lyl_levels_popup[cretedLevel], 50);

        this.bg_levels_popup[cretedLevel] = cc.Sprite.create(res_playcom.Popup);
        this.bg_levels_popup[cretedLevel].setPosition(comman.winSize().width / 2, comman.winSize().height / 2);
        this.bg_levels_popup[cretedLevel].setScale(1.0);
        this.lyl_levels_popup[cretedLevel].addChild(this.bg_levels_popup[cretedLevel]);

        this.bg_level_1_popup_title = cc.Sprite.create("RES/PA/1/panel/title_1.png");
        this.bg_level_1_popup_title.setPosition(comman.winSize().width / 2, 670);
        this.bg_level_1_popup_title.setScale(0.0);
        this.lyl_levels_popup[cretedLevel].addChild(this.bg_level_1_popup_title);

        this.btn_close = cc.MenuItemImage.create("RES/PA/COM/Cencel.png", "RES/PA/COM/Cencel.png", this.onLevel1MainMenuClick, this);
        this.btn_close.setScale(1.0);
        this.btn_close.setTag(-1);
        this.btn_close.setPosition(cc.p(454, 670));

        this.menu_onLevel1Close = cc.Menu.create(this.btn_close);
        this.menu_onLevel1Close.setPosition(cc.p(0, 0));
        this.bg_levels_popup[cretedLevel].addChild(this.menu_onLevel1Close);

        this.mnu_main_level_1 = [];
        for (var i = 0; i < 5; i++) {
            this.mnu_main_level_1[i] = cc.MenuItemImage.create("RES/PA/1/panel/main_" + (i + 1) + ".png", "RES/PA/1/panel/main_" + (i + 1) + ".png", this.onLevel1MenuMainClick, this);
            this.mnu_main_level_1[i].setScale(1.0);
            this.mnu_main_level_1[i].setTag((i + 1));
        }

        this.mnu_main_level_1[0].setPosition(cc.p(126, 520));
        this.mnu_main_level_1[1].setPosition(cc.p(378, 520));
        this.mnu_main_level_1[2].setPosition(cc.p(126, 300));
        this.mnu_main_level_1[3].setPosition(cc.p(378, 300));
        this.mnu_main_level_1[4].setPosition(cc.p(252, 140));

        this.menu_main_level_1 = cc.Menu.create(this.mnu_main_level_1);
        this.menu_main_level_1.setPosition(cc.p(0, 0));
        this.bg_levels_popup[cretedLevel].addChild(this.menu_main_level_1);

        this.menu_main_level_1.setScale(0);

        //Popup 1
        this.mnu_main_level_1_1 = [];
        var posX = 126;
        var posY = 520;
        for (var i = 0; i < 6; i++) {
            this.mnu_main_level_1_1[i] = cc.MenuItemImage.create("RES/PA/1/panel/main_1_" + (i + 1) + ".png", "RES/PA/1/panel/main_1_" + (i + 1) + ".png", this.onLevel1MenuMainClick, this);
            this.mnu_main_level_1_1[i].setScale(1.0);
            this.mnu_main_level_1_1[i].setTag((i + 101));
            this.mnu_main_level_1_1[i].setPosition(cc.p(posX, posY));

            if ((i + 1) % 2 == 0) {
                posX = 126;
                posY -= 125;
            } else {
                posX = 378;
            }

            var price_tmp = cc.Sprite.create("RES/PA/COM/10_Coins.png");
            price_tmp.setPosition(15, 30);
            price_tmp.setAnchorPoint(cc.p(0, 0.5));
            price_tmp.setTag(1);
            this.mnu_main_level_1_1[i].addChild(price_tmp);

            if (char_color_owned[(i + 1)] == true) {
                price_tmp.setTexture("RES/PA/COM/owned.png");
            } else {
                var lbl_price_tmp = cc.LabelTTF.create(coinRequireForBuyItem, "Pou", 42);
                lbl_price_tmp.setPosition(cc.p(74, 18));
                lbl_price_tmp.setColor(cc.color(255, 255, 255));
                lbl_price_tmp.enableStroke(cc.color(0, 0, 0), 3);
                lbl_price_tmp.setScale(1.0);
                lbl_price_tmp.setTag(2);
                price_tmp.addChild(lbl_price_tmp);
            }
        }

        this.menu_main_level_1_1 = cc.Menu.create(this.mnu_main_level_1_1);
        this.menu_main_level_1_1.setPosition(cc.p(0, 0));
        this.bg_levels_popup[cretedLevel].addChild(this.menu_main_level_1_1);

        this.menu_main_level_1_1.setScale(0);

        //Popup 3
        this.mnu_main_level_1_3 = [];
        posX = 126;
        posY = 520;
        for (var i = 0; i < 6; i++) {
            this.mnu_main_level_1_3[i] = cc.MenuItemImage.create("RES/PA/1/panel/main_3_" + (i + 1) + ".png", "RES/PA/1/panel/main_3_" + (i + 1) + ".png", this.onLevel1MenuMainClick, this);
            this.mnu_main_level_1_3[i].setScale(1.0);
            this.mnu_main_level_1_3[i].setTag((i + 301));
            this.mnu_main_level_1_3[i].setPosition(cc.p(posX, posY));

            if ((i + 1) % 2 == 0) {
                posX = 126;
                posY -= 125;
            } else {
                posX = 378;
            }

            var price_tmp = cc.Sprite.create("RES/PA/COM/10_Coins.png");
            price_tmp.setPosition(15, 30);
            price_tmp.setAnchorPoint(cc.p(0, 0.5));
            price_tmp.setTag(1);
            this.mnu_main_level_1_3[i].addChild(price_tmp);

            if (char_eye_ball_owned[(i + 1)] == true) {
                price_tmp.setTexture("RES/PA/COM/owned.png");
            } else {
                var lbl_price_tmp = cc.LabelTTF.create(coinRequireForBuyItem, "Pou", 42);
                lbl_price_tmp.setPosition(cc.p(74, 18));
                lbl_price_tmp.setColor(cc.color(255, 255, 255));
                lbl_price_tmp.enableStroke(cc.color(0, 0, 0), 3);
                lbl_price_tmp.setScale(1.0);
                lbl_price_tmp.setTag(2);
                price_tmp.addChild(lbl_price_tmp);
            }
        }

        this.menu_main_level_1_3 = cc.Menu.create(this.mnu_main_level_1_3);
        this.menu_main_level_1_3.setPosition(cc.p(0, 0));
        this.bg_levels_popup[cretedLevel].addChild(this.menu_main_level_1_3);

        this.menu_main_level_1_3.setScale(0);

        //Popup 4
        this.mnu_main_level_1_4 = [];
        posX = 126;
        posY = 520;
        for (var i = 0; i < 6; i++) {
            this.mnu_main_level_1_4[i] = cc.MenuItemImage.create("RES/PA/1/panel/main_4_" + (i + 1) + ".png", "RES/PA/1/panel/main_4_" + (i + 1) + ".png", this.onLevel1MenuMainClick, this);
            this.mnu_main_level_1_4[i].setScale(1.0);
            this.mnu_main_level_1_4[i].setTag((i + 401));
            this.mnu_main_level_1_4[i].setPosition(cc.p(posX, posY));

            if ((i + 1) % 2 == 0) {
                posX = 126;
                posY -= 185;
            } else {
                posX = 378;
            }

            var price_tmp = cc.Sprite.create("RES/PA/COM/10_Coins.png");
            price_tmp.setPosition(this.mnu_main_level_1_4[i].getContentSize().width / 2, -30);
            price_tmp.setAnchorPoint(cc.p(0.5, 0.5));
            price_tmp.setTag(1);
            this.mnu_main_level_1_4[i].addChild(price_tmp);

            if (char_eye_ball_owned[(i + 1)] == true) {
                price_tmp.setTexture("RES/PA/COM/owned.png");
            } else {
                var lbl_price_tmp = cc.LabelTTF.create(coinRequireForBuyItem, "Pou", 42);
                lbl_price_tmp.setPosition(cc.p(74, 18));
                lbl_price_tmp.setColor(cc.color(255, 255, 255));
                lbl_price_tmp.enableStroke(cc.color(0, 0, 0), 3);
                lbl_price_tmp.setScale(1.0);
                lbl_price_tmp.setTag(2);
                price_tmp.addChild(lbl_price_tmp);
            }
        }

        this.menu_main_level_1_4 = cc.Menu.create(this.mnu_main_level_1_4);
        this.menu_main_level_1_4.setPosition(cc.p(0, 0));
        this.bg_levels_popup[cretedLevel].addChild(this.menu_main_level_1_4);

        this.menu_main_level_1_4.setScale(0);

        //Popup 5
        this.mnu_main_level_1_5 = [];
        posX = 126;
        posY = 520;
        for (var i = 0; i < 6; i++) {
            this.mnu_main_level_1_5[i] = cc.MenuItemImage.create("RES/PA/1/panel/main_5_" + (i + 1) + ".png", "RES/PA/1/panel/main_5_" + (i + 1) + ".png", this.onLevel1MenuMainClick, this);
            this.mnu_main_level_1_5[i].setScale(1.0);
            this.mnu_main_level_1_5[i].setTag((i + 501));
            this.mnu_main_level_1_5[i].setPosition(cc.p(posX, posY));

            if ((i + 1) % 2 == 0) {
                posX = 126;
                posY -= 125;
            } else {
                posX = 378;
            }

            var price_tmp = cc.Sprite.create("RES/PA/COM/10_Coins.png");
            price_tmp.setPosition(15, 30);
            price_tmp.setAnchorPoint(cc.p(0, 0.5));
            price_tmp.setTag(1);
            this.mnu_main_level_1_5[i].addChild(price_tmp);

            if (char_eye_ball_owned[(i + 1)] == true) {
                price_tmp.setTexture("RES/PA/COM/owned.png");
            } else {
                var lbl_price_tmp = cc.LabelTTF.create(coinRequireForBuyItem, "Pou", 42);
                lbl_price_tmp.setPosition(cc.p(74, 18));
                lbl_price_tmp.setColor(cc.color(255, 255, 255));
                lbl_price_tmp.enableStroke(cc.color(0, 0, 0), 3);
                lbl_price_tmp.setScale(1.0);
                lbl_price_tmp.setTag(2);
                price_tmp.addChild(lbl_price_tmp);
            }
        }

        this.menu_main_level_1_5 = cc.Menu.create(this.mnu_main_level_1_5);
        this.menu_main_level_1_5.setPosition(cc.p(0, 0));
        this.bg_levels_popup[cretedLevel].addChild(this.menu_main_level_1_5);

        this.menu_main_level_1_5.setScale(0);

        //Popup 2
        {
            this.mnu_main_level_1_2 = [];
            var posX = 126;
            var posY = 520;
            for (var i = 0; i < 2; i++) {
                this.mnu_main_level_1_2[i] = cc.MenuItemImage.create("RES/PA/1/panel/main_2_" + (i + 1) + ".png", "RES/PA/1/panel/main_2_" + (i + 1) + ".png", this.onLevel1MenuMainClick, this);
                this.mnu_main_level_1_2[i].setScale(1.0);
                this.mnu_main_level_1_2[i].setTag((i + 201));
                this.mnu_main_level_1_2[i].setPosition(cc.p(posX, posY));

                if ((i + 1) % 2 == 0) {
                    posX = 126;
                    posY -= 125;
                } else {
                    posX = 378;
                }
            }

            this.menu_main_level_1_2 = cc.Menu.create(this.mnu_main_level_1_2);
            this.menu_main_level_1_2.setPosition(cc.p(0, 0));
            this.bg_levels_popup[cretedLevel].addChild(this.menu_main_level_1_2);

            this.menu_main_level_1_2.setScale(0);

            this.mnu_main_level_1_2_1 = [];
            var posX = 126;
            var posY = 520;
            for (var i = 0; i < 4; i++) {
                this.mnu_main_level_1_2_1[i] = cc.MenuItemImage.create("RES/PA/1/panel/main_2_1_" + (i + 1) + ".png", "RES/PA/1/panel/main_2_1_" + (i + 1) + ".png", this.onLevel1MenuMainClick, this);
                this.mnu_main_level_1_2_1[i].setScale(1.0);
                this.mnu_main_level_1_2_1[i].setTag((i + 211));
                this.mnu_main_level_1_2_1[i].setPosition(cc.p(posX, posY));

                if ((i + 1) % 2 == 0) {
                    posX = 126;
                    posY -= 235;
                } else {
                    posX = 378;
                }
            }

            this.menu_main_level_1_2_1 = cc.Menu.create(this.mnu_main_level_1_2_1);
            this.menu_main_level_1_2_1.setPosition(cc.p(0, 0));
            this.bg_levels_popup[cretedLevel].addChild(this.menu_main_level_1_2_1);

            this.menu_main_level_1_2_1.setScale(0);

            this.mnu_main_level_1_2_1_1 = [];
            var posX = 126;
            var posY = 550;
            for (var i = 0; i < 6; i++) {
                this.mnu_main_level_1_2_1_1[i] = cc.MenuItemImage.create("RES/PA/1/panel/main_2_1_1_" + (i + 1) + ".png", "RES/PA/1/panel/main_2_1_1_" + (i + 1) + ".png", this.onLevel1MenuMainClick, this);
                this.mnu_main_level_1_2_1_1[i].setScale(1.0);
                this.mnu_main_level_1_2_1_1[i].setTag((i + 1001));
                this.mnu_main_level_1_2_1_1[i].setPosition(cc.p(posX, posY));

                if ((i + 1) % 2 == 0) {
                    posX = 126;
                    posY -= 205;
                } else {
                    posX = 378;
                }

                var price_tmp = cc.Sprite.create("RES/PA/COM/10_Coins.png");
                price_tmp.setPosition(this.mnu_main_level_1_2_1_1[i].getContentSize().width / 2, -30);
                price_tmp.setTag(1);
                this.mnu_main_level_1_2_1_1[i].addChild(price_tmp);

                if (char_shirts_owned[1][(i + 1)] == true) {
                    price_tmp.setTexture("RES/PA/COM/owned.png");
                } else {
                    var lbl_price_tmp = cc.LabelTTF.create(coinRequireForBuyItem, "Pou", 42);
                    lbl_price_tmp.setPosition(cc.p(74, 18));
                    lbl_price_tmp.setColor(cc.color(255, 255, 255));
                    lbl_price_tmp.enableStroke(cc.color(0, 0, 0), 3);
                    lbl_price_tmp.setScale(1.0);
                    lbl_price_tmp.setTag(2);
                    price_tmp.addChild(lbl_price_tmp);
                }
            }

            this.menu_main_level_1_2_1_1 = cc.Menu.create(this.mnu_main_level_1_2_1_1);
            this.menu_main_level_1_2_1_1.setPosition(cc.p(0, 0));
            this.bg_levels_popup[cretedLevel].addChild(this.menu_main_level_1_2_1_1);

            this.menu_main_level_1_2_1_1.setScale(0);

            this.mnu_main_level_1_2_1 = [];
            var posX = 126;
            var posY = 520;
            for (var i = 0; i < 4; i++) {
                this.mnu_main_level_1_2_1[i] = cc.MenuItemImage.create("RES/PA/1/panel/main_2_1_" + (i + 1) + ".png", "RES/PA/1/panel/main_2_1_" + (i + 1) + ".png", this.onLevel1MenuMainClick, this);
                this.mnu_main_level_1_2_1[i].setScale(1.0);
                this.mnu_main_level_1_2_1[i].setTag((i + 211));
                this.mnu_main_level_1_2_1[i].setPosition(cc.p(posX, posY));

                if ((i + 1) % 2 == 0) {
                    posX = 126;
                    posY -= 235;
                } else {
                    posX = 378;
                }
            }

            this.menu_main_level_1_2_1 = cc.Menu.create(this.mnu_main_level_1_2_1);
            this.menu_main_level_1_2_1.setPosition(cc.p(0, 0));
            this.bg_levels_popup[cretedLevel].addChild(this.menu_main_level_1_2_1);

            this.menu_main_level_1_2_1.setScale(0);

            this.mnu_main_level_1_2_1_2 = [];
            var posX = 126;
            var posY = 550;
            for (var i = 0; i < 6; i++) {
                this.mnu_main_level_1_2_1_2[i] = cc.MenuItemImage.create("RES/PA/1/panel/main_2_1_2_" + (i + 1) + ".png", "RES/PA/1/panel/main_2_1_2_" + (i + 1) + ".png", this.onLevel1MenuMainClick, this);
                this.mnu_main_level_1_2_1_2[i].setScale(1.0);
                this.mnu_main_level_1_2_1_2[i].setTag((i + 1011));
                this.mnu_main_level_1_2_1_2[i].setPosition(cc.p(posX, posY));

                if ((i + 1) % 2 == 0) {
                    posX = 126;
                    posY -= 205;
                } else {
                    posX = 378;
                }

                var price_tmp = cc.Sprite.create("RES/PA/COM/10_Coins.png");
                price_tmp.setPosition(this.mnu_main_level_1_2_1_2[i].getContentSize().width / 2, -30);
                price_tmp.setTag(1);
                this.mnu_main_level_1_2_1_2[i].addChild(price_tmp);

                if (char_shirts_owned[2][(i + 1)] == true) {
                    price_tmp.setTexture("RES/PA/COM/owned.png");
                } else {
                    var lbl_price_tmp = cc.LabelTTF.create(coinRequireForBuyItem, "Pou", 42);
                    lbl_price_tmp.setPosition(cc.p(74, 18));
                    lbl_price_tmp.setColor(cc.color(255, 255, 255));
                    lbl_price_tmp.enableStroke(cc.color(0, 0, 0), 3);
                    lbl_price_tmp.setScale(1.0);
                    lbl_price_tmp.setTag(2);
                    price_tmp.addChild(lbl_price_tmp);
                }
            }

            this.menu_main_level_1_2_1_2 = cc.Menu.create(this.mnu_main_level_1_2_1_2);
            this.menu_main_level_1_2_1_2.setPosition(cc.p(0, 0));
            this.bg_levels_popup[cretedLevel].addChild(this.menu_main_level_1_2_1_2);

            this.menu_main_level_1_2_1_2.setScale(0);

            this.mnu_main_level_1_2_1_3 = [];
            var posX = 126;
            var posY = 550;
            for (var i = 0; i < 6; i++) {
                this.mnu_main_level_1_2_1_3[i] = cc.MenuItemImage.create("RES/PA/1/panel/main_2_1_3_" + (i + 1) + ".png", "RES/PA/1/panel/main_2_1_3_" + (i + 1) + ".png", this.onLevel1MenuMainClick, this);
                this.mnu_main_level_1_2_1_3[i].setScale(1.0);
                this.mnu_main_level_1_2_1_3[i].setTag((i + 1021));
                this.mnu_main_level_1_2_1_3[i].setPosition(cc.p(posX, posY));

                if ((i + 1) % 2 == 0) {
                    posX = 126;
                    posY -= 205;
                } else {
                    posX = 378;
                }

                var price_tmp = cc.Sprite.create("RES/PA/COM/10_Coins.png");
                price_tmp.setPosition(this.mnu_main_level_1_2_1_3[i].getContentSize().width / 2, -30);
                price_tmp.setTag(1);
                this.mnu_main_level_1_2_1_3[i].addChild(price_tmp);

                if (char_shirts_owned[3][(i + 1)] == true) {
                    price_tmp.setTexture("RES/PA/COM/owned.png");
                } else {
                    var lbl_price_tmp = cc.LabelTTF.create(coinRequireForBuyItem, "Pou", 42);
                    lbl_price_tmp.setPosition(cc.p(74, 18));
                    lbl_price_tmp.setColor(cc.color(255, 255, 255));
                    lbl_price_tmp.enableStroke(cc.color(0, 0, 0), 3);
                    lbl_price_tmp.setScale(1.0);
                    lbl_price_tmp.setTag(2);
                    price_tmp.addChild(lbl_price_tmp);
                }
            }

            this.menu_main_level_1_2_1_3 = cc.Menu.create(this.mnu_main_level_1_2_1_3);
            this.menu_main_level_1_2_1_3.setPosition(cc.p(0, 0));
            this.bg_levels_popup[cretedLevel].addChild(this.menu_main_level_1_2_1_3);

            this.menu_main_level_1_2_1_3.setScale(0);

            this.mnu_main_level_1_2_1_4 = [];
            var posX = 126;
            var posY = 550;
            for (var i = 0; i < 6; i++) {
                this.mnu_main_level_1_2_1_4[i] = cc.MenuItemImage.create("RES/PA/1/panel/main_2_1_4_" + (i + 1) + ".png", "RES/PA/1/panel/main_2_1_4_" + (i + 1) + ".png", this.onLevel1MenuMainClick, this);
                this.mnu_main_level_1_2_1_4[i].setScale(1.0);
                this.mnu_main_level_1_2_1_4[i].setTag((i + 1031));
                this.mnu_main_level_1_2_1_4[i].setPosition(cc.p(posX, posY));

                if ((i + 1) % 2 == 0) {
                    posX = 126;
                    posY -= 205;
                } else {
                    posX = 378;
                }

                var price_tmp = cc.Sprite.create("RES/PA/COM/10_Coins.png");
                price_tmp.setPosition(this.mnu_main_level_1_2_1_4[i].getContentSize().width / 2, -30);
                price_tmp.setTag(1);
                this.mnu_main_level_1_2_1_4[i].addChild(price_tmp);

                if (char_shirts_owned[4][(i + 1)] == true) {
                    price_tmp.setTexture("RES/PA/COM/owned.png");
                } else {
                    var lbl_price_tmp = cc.LabelTTF.create(coinRequireForBuyItem, "Pou", 42);
                    lbl_price_tmp.setPosition(cc.p(74, 18));
                    lbl_price_tmp.setColor(cc.color(255, 255, 255));
                    lbl_price_tmp.enableStroke(cc.color(0, 0, 0), 3);
                    lbl_price_tmp.setScale(1.0);
                    lbl_price_tmp.setTag(2);
                    price_tmp.addChild(lbl_price_tmp);
                }
            }

            this.menu_main_level_1_2_1_4 = cc.Menu.create(this.mnu_main_level_1_2_1_4);
            this.menu_main_level_1_2_1_4.setPosition(cc.p(0, 0));
            this.bg_levels_popup[cretedLevel].addChild(this.menu_main_level_1_2_1_4);

            this.menu_main_level_1_2_1_4.setScale(0);

            this.mnu_main_level_1_2_2 = [];
            var posX = 126;
            var posY = 550;
            for (var i = 0; i < 6; i++) {
                this.mnu_main_level_1_2_2[i] = cc.MenuItemImage.create("RES/PA/1/panel/main_2_2_" + (i + 1) + ".png", "RES/PA/1/panel/main_2_2_" + (i + 1) + ".png", this.onLevel1MenuMainClick, this);
                this.mnu_main_level_1_2_2[i].setScale(1.0);
                this.mnu_main_level_1_2_2[i].setTag((i + 221));
                this.mnu_main_level_1_2_2[i].setPosition(cc.p(posX, posY));

                if ((i + 1) % 2 == 0) {
                    posX = 126;
                    posY -= 205;
                } else {
                    posX = 378;
                }

                var price_tmp = cc.Sprite.create("RES/PA/COM/10_Coins.png");
                price_tmp.setPosition(this.mnu_main_level_1_2_2[i].getContentSize().width / 2, -30);
                price_tmp.setTag(1);
                this.mnu_main_level_1_2_2[i].addChild(price_tmp);

                if (char_coats_owned[(i + 1)] == true) {
                    price_tmp.setTexture("RES/PA/COM/owned.png");
                } else {
                    var lbl_price_tmp = cc.LabelTTF.create(coinRequireForBuyItem, "Pou", 42);
                    lbl_price_tmp.setPosition(cc.p(74, 18));
                    lbl_price_tmp.setColor(cc.color(255, 255, 255));
                    lbl_price_tmp.enableStroke(cc.color(0, 0, 0), 3);
                    lbl_price_tmp.setScale(1.0);
                    lbl_price_tmp.setTag(2);
                    price_tmp.addChild(lbl_price_tmp);
                }
            }

            this.menu_main_level_1_2_2 = cc.Menu.create(this.mnu_main_level_1_2_2);
            this.menu_main_level_1_2_2.setPosition(cc.p(0, 0));
            this.bg_levels_popup[cretedLevel].addChild(this.menu_main_level_1_2_2);

            this.menu_main_level_1_2_2.setScale(0);
        }
    },
    changeCharColor: function() {
        this.char_body.setTexture("RES/PA/1/CH/" + char_color + "/Char.png");
        if (this.night_layer.isVisible() == false)
            this.char_startEyeBlink();
    },
    onLevel1MenuMainClick: function(sender) {
        if (sender.getNumberOfRunningActions() == 0) {
            sender.stopAllActions();
            sender.runAction(cc.Sequence.create(cc.ScaleTo.create(0.0, 1.0), cc.ScaleTo.create(0.2, 0.9), cc.ScaleTo.create(0.2, 1.0)));

            var tag = sender.getTag();
            if (tag >= 1 && tag <= 5) {
                if (tag == 1) {
                    this.bg_level_1_popup_title.setTexture("RES/PA/1/panel/title_1.png");
                    this.bg_level_1_popup_title.setScale(1.0);
                    this.menu_main_level_1.setScale(0.0);
                    this.menu_main_level_1_1.setScale(1.0);
                } else if (tag == 2) {
                    this.menu_main_level_1.setScale(0.0);
                    this.menu_main_level_1_2.setScale(1.0);
                } else if (tag == 3) {
                    this.bg_level_1_popup_title.setTexture("RES/PA/1/panel/title_3.png");
                    this.bg_level_1_popup_title.setScale(1.0);
                    this.menu_main_level_1.setScale(0.0);
                    this.menu_main_level_1_3.setScale(1.0);
                } else if (tag == 4) {
                    this.bg_level_1_popup_title.setTexture("RES/PA/1/panel/title_4.png");
                    this.bg_level_1_popup_title.setScale(0.8);
                    this.menu_main_level_1.setScale(0.0);
                    this.menu_main_level_1_4.setScale(1.0);
                } else if (tag == 5) {
                    this.bg_level_1_popup_title.setTexture("RES/PA/1/panel/title_5.png");
                    this.bg_level_1_popup_title.setScale(0.75);
                    this.menu_main_level_1.setScale(0.0);
                    this.menu_main_level_1_5.setScale(1.0);
                }
            } else if (tag >= 101 && tag <= 106) {
                var tag_1 = (tag - 100);
                if (char_color_owned[tag_1] == true) {
                    char_color = tag_1;
                    this.changeCharColor();
                    this.lyl_levels_popup[1].setScale(0.0);
                    this.setEnableMainMenu(true);
                } else if (char_color_owned[tag_1] == false) {
                    if (coinRequireForBuyItem <= totalCoin) {
                        totalCoin -= coinRequireForBuyItem;
                        this.updateCoin();
                        char_color_owned[tag_1] = true;
                        sender.getChildByTag(1).setTexture("RES/PA/COM/owned.png");
                        sender.getChildByTag(1).getChildByTag(2).setScale(0);
                        char_color = tag_1;
                        this.changeCharColor();
                        this.lyl_levels_popup[1].setScale(0.0);
                        this.setEnableMainMenu(true);
                    } else {
                        this.bg_NotEnoughPopup_meg1.setString("You need " + (coinRequireForBuyItem - totalCoin) + " more coins in order to buy this.");
                        this.lyl_levels_popup[1].setScale(0.0);
                        this.lyl_NotEnoughPopup.setScale(1.0);
                    }
                }
            } else if (tag >= 201 && tag <= 202) {
                var tag_1 = (tag - 200);
                if (tag_1 == 1) {
                    this.menu_main_level_1_2.setScale(0.0);
                    this.menu_main_level_1_2_1.setScale(1.0);
                } else if (tag_1 == 2) {
                    this.bg_level_1_popup_title.setTexture("RES/PA/1/panel/title_2.png");
                    this.bg_level_1_popup_title.setScale(1.0);
                    this.menu_main_level_1_2.setScale(0.0);
                    this.menu_main_level_1_2_2.setScale(1.0);
                }
            } else if (tag >= 211 && tag <= 214) {
                var tag_1 = (tag - 210);
                if (tag_1 == 1) {
                    this.bg_level_1_popup_title.setTexture("RES/PA/1/panel/title_2_1.png");
                    this.bg_level_1_popup_title.setScale(1.0);
                    this.menu_main_level_1_2_1.setScale(0.0);
                    this.menu_main_level_1_2_1_1.setScale(1.0);
                } else if (tag_1 == 2) {
                    this.bg_level_1_popup_title.setTexture("RES/PA/1/panel/title_2_2.png");
                    this.bg_level_1_popup_title.setScale(1.0);
                    this.menu_main_level_1_2_1.setScale(0.0);
                    this.menu_main_level_1_2_1_2.setScale(1.0);
                } else if (tag_1 == 3) {
                    this.bg_level_1_popup_title.setTexture("RES/PA/1/panel/title_2_3.png");
                    this.bg_level_1_popup_title.setScale(1.0);
                    this.menu_main_level_1_2_1.setScale(0.0);
                    this.menu_main_level_1_2_1_3.setScale(1.0);
                } else if (tag_1 == 4) {
                    this.bg_level_1_popup_title.setTexture("RES/PA/1/panel/title_2_4.png");
                    this.bg_level_1_popup_title.setScale(1.0);
                    this.menu_main_level_1_2_1.setScale(0.0);
                    this.menu_main_level_1_2_1_4.setScale(1.0);
                }
            } else if (tag >= 221 && tag <= 226) {
                var tag_1 = (tag - 220);
                if (char_coats_owned[tag_1] == true) {
                    char_coats = tag_1;
                    if (char_coats != 0) {
                        this.char_Coat.setTexture("RES/PA/1/CH/Coat/" + char_coats + ".png");
                        this.char_Coat.setVisible(true);

                        char_shirts_type = 0;
                        char_shirts_color = 0;
                        this.char_Shirts.setVisible(false);
                    }

                    this.lyl_levels_popup[1].setScale(0.0);
                    this.setEnableMainMenu(true);
                } else if (char_coats_owned[tag_1] == false) {
                    if (coinRequireForBuyItem <= totalCoin) {
                        totalCoin -= coinRequireForBuyItem;
                        this.updateCoin();
                        char_coats_owned[tag_1] = true;
                        sender.getChildByTag(1).setTexture("RES/PA/COM/owned.png");
                        sender.getChildByTag(1).getChildByTag(2).setScale(0);
                        char_coats = tag_1;
                        if (char_coats != 0) {
                            this.char_Coat.setTexture("RES/PA/1/CH/Coat/" + char_coats + ".png");
                            this.char_Coat.setVisible(true);

                            char_shirts_type = 0;
                            char_shirts_color = 0;
                            this.char_Shirts.setVisible(false);
                        }
                        this.lyl_levels_popup[1].setScale(0.0);
                        this.setEnableMainMenu(true);
                    } else {
                        this.bg_NotEnoughPopup_meg1.setString("You need " + (coinRequireForBuyItem - totalCoin) + " more coins in order to buy this.");
                        this.lyl_levels_popup[1].setScale(0.0);
                        this.lyl_NotEnoughPopup.setScale(1.0);
                    }
                }
            } else if (tag >= 1001 && tag <= 1006) {
                var tag_1 = (tag - 1000);
                if (char_shirts_owned[1][tag_1] == true) {
                    char_shirts_type = 1;
                    char_shirts_color = tag_1;
                    if (char_shirts_type != 0 && char_shirts_color != 0) {
                        this.char_Shirts.setTexture("RES/PA/1/CH/Shirts/" + char_shirts_type + "/" + char_shirts_color + ".png");
                        this.char_Shirts.setVisible(true);

                        char_coats = 0;
                        this.char_Coat.setVisible(false);
                    }

                    this.lyl_levels_popup[1].setScale(0.0);
                    this.setEnableMainMenu(true);
                } else if (char_shirts_owned[1][tag_1] == false) {
                    if (coinRequireForBuyItem <= totalCoin) {
                        totalCoin -= coinRequireForBuyItem;
                        this.updateCoin();
                        char_shirts_owned[1][tag_1] = true;
                        sender.getChildByTag(1).setTexture("RES/PA/COM/owned.png");
                        sender.getChildByTag(1).getChildByTag(2).setScale(0);
                        char_shirts_type = 1;
                        char_shirts_color = tag_1;
                        if (char_shirts_type != 0 && char_shirts_color != 0) {
                            this.char_Shirts.setTexture("RES/PA/1/CH/Shirts/" + char_shirts_type + "/" + char_shirts_color + ".png");
                            this.char_Shirts.setVisible(true);

                            char_coats = 0;
                            this.char_Coat.setVisible(false);
                        }
                        this.lyl_levels_popup[1].setScale(0.0);
                        this.setEnableMainMenu(true);
                    } else {
                        this.bg_NotEnoughPopup_meg1.setString("You need " + (coinRequireForBuyItem - totalCoin) + " more coins in order to buy this.");
                        this.lyl_levels_popup[1].setScale(0.0);
                        this.lyl_NotEnoughPopup.setScale(1.0);
                    }
                }
            } else if (tag >= 1011 && tag <= 1016) {
                var tag_1 = (tag - 1010);
                if (char_shirts_owned[2][tag_1] == true) {
                    char_shirts_type = 2;
                    char_shirts_color = tag_1;
                    if (char_shirts_type != 0 && char_shirts_color != 0) {
                        this.char_Shirts.setTexture("RES/PA/1/CH/Shirts/" + char_shirts_type + "/" + char_shirts_color + ".png");
                        this.char_Shirts.setVisible(true);

                        char_coats = 0;
                        this.char_Coat.setVisible(false);
                    }

                    this.lyl_levels_popup[1].setScale(0.0);
                    this.setEnableMainMenu(true);
                } else if (char_shirts_owned[2][tag_1] == false) {
                    if (coinRequireForBuyItem <= totalCoin) {
                        totalCoin -= coinRequireForBuyItem;
                        this.updateCoin();
                        char_shirts_owned[2][tag_1] = true;
                        sender.getChildByTag(1).setTexture("RES/PA/COM/owned.png");
                        sender.getChildByTag(1).getChildByTag(2).setScale(0);
                        char_shirts_type = 2;
                        char_shirts_color = tag_1;
                        if (char_shirts_type != 0 && char_shirts_color != 0) {
                            this.char_Shirts.setTexture("RES/PA/1/CH/Shirts/" + char_shirts_type + "/" + char_shirts_color + ".png");
                            this.char_Shirts.setVisible(true);

                            char_coats = 0;
                            this.char_Coat.setVisible(false);
                        }
                        this.lyl_levels_popup[1].setScale(0.0);
                        this.setEnableMainMenu(true);
                    } else {
                        this.bg_NotEnoughPopup_meg1.setString("You need " + (coinRequireForBuyItem - totalCoin) + " more coins in order to buy this.");
                        this.lyl_levels_popup[1].setScale(0.0);
                        this.lyl_NotEnoughPopup.setScale(1.0);
                    }
                }
            } else if (tag >= 1021 && tag <= 1026) {
                var tag_1 = (tag - 1020);
                if (char_shirts_owned[3][tag_1] == true) {
                    char_shirts_type = 3;
                    char_shirts_color = tag_1;
                    if (char_shirts_type != 0 && char_shirts_color != 0) {
                        this.char_Shirts.setTexture("RES/PA/1/CH/Shirts/" + char_shirts_type + "/" + char_shirts_color + ".png");
                        this.char_Shirts.setVisible(true);

                        char_coats = 0;
                        this.char_Coat.setVisible(false);
                    }

                    this.lyl_levels_popup[1].setScale(0.0);
                    this.setEnableMainMenu(true);
                } else if (char_shirts_owned[3][tag_1] == false) {
                    if (coinRequireForBuyItem <= totalCoin) {
                        totalCoin -= coinRequireForBuyItem;
                        this.updateCoin();
                        char_shirts_owned[3][tag_1] = true;
                        sender.getChildByTag(1).setTexture("RES/PA/COM/owned.png");
                        sender.getChildByTag(1).getChildByTag(2).setScale(0);
                        char_shirts_type = 3;
                        char_shirts_color = tag_1;
                        if (char_shirts_type != 0 && char_shirts_color != 0) {
                            this.char_Shirts.setTexture("RES/PA/1/CH/Shirts/" + char_shirts_type + "/" + char_shirts_color + ".png");
                            this.char_Shirts.setVisible(true);

                            char_coats = 0;
                            this.char_Coat.setVisible(false);
                        }
                        this.lyl_levels_popup[1].setScale(0.0);
                        this.setEnableMainMenu(true);
                    } else {
                        this.bg_NotEnoughPopup_meg1.setString("You need " + (coinRequireForBuyItem - totalCoin) + " more coins in order to buy this.");
                        this.lyl_levels_popup[1].setScale(0.0);
                        this.lyl_NotEnoughPopup.setScale(1.0);
                    }
                }
            } else if (tag >= 1031 && tag <= 1036) {
                var tag_1 = (tag - 1030);
                if (char_shirts_owned[4][tag_1] == true) {
                    char_shirts_type = 4;
                    char_shirts_color = tag_1;
                    if (char_shirts_type != 0 && char_shirts_color != 0) {
                        this.char_Shirts.setTexture("RES/PA/1/CH/Shirts/" + char_shirts_type + "/" + char_shirts_color + ".png");
                        this.char_Shirts.setVisible(true);

                        char_coats = 0;
                        this.char_Coat.setVisible(false);
                    }

                    this.lyl_levels_popup[1].setScale(0.0);
                    this.setEnableMainMenu(true);
                } else if (char_shirts_owned[4][tag_1] == false) {
                    if (coinRequireForBuyItem <= totalCoin) {
                        totalCoin -= coinRequireForBuyItem;
                        this.updateCoin();
                        char_shirts_owned[4][tag_1] = true;
                        sender.getChildByTag(1).setTexture("RES/PA/COM/owned.png");
                        sender.getChildByTag(1).getChildByTag(2).setScale(0);
                        char_shirts_type = 4;
                        char_shirts_color = tag_1;
                        if (char_shirts_type != 0 && char_shirts_color != 0) {
                            this.char_Shirts.setTexture("RES/PA/1/CH/Shirts/" + char_shirts_type + "/" + char_shirts_color + ".png");
                            this.char_Shirts.setVisible(true);

                            char_coats = 0;
                            this.char_Coat.setVisible(false);
                        }
                        this.lyl_levels_popup[1].setScale(0.0);
                        this.setEnableMainMenu(true);
                    } else {
                        this.bg_NotEnoughPopup_meg1.setString("You need " + (coinRequireForBuyItem - totalCoin) + " more coins in order to buy this.");
                        this.lyl_levels_popup[1].setScale(0.0);
                        this.lyl_NotEnoughPopup.setScale(1.0);
                    }
                }
            } else if (tag >= 301 && tag <= 306) {
                var tag_1 = (tag - 300);
                if (char_eye_ball_owned[tag_1] == true) {
                    char_eye_ball = tag_1;
                    this.char_eye_ball_l.setTexture("RES/PA/1/CH/Eye_Ball/" + char_eye_ball + ".png");
                    this.char_eye_ball_r.setTexture("RES/PA/1/CH/Eye_Ball/" + char_eye_ball + ".png");
                    this.lyl_levels_popup[1].setScale(0.0);
                    this.setEnableMainMenu(true);
                } else if (char_eye_ball_owned[tag_1] == false) {
                    if (coinRequireForBuyItem <= totalCoin) {
                        totalCoin -= coinRequireForBuyItem;
                        this.updateCoin();
                        char_eye_ball_owned[tag_1] = true;
                        sender.getChildByTag(1).setTexture("RES/PA/COM/owned.png");
                        sender.getChildByTag(1).getChildByTag(2).setScale(0);
                        char_eye_ball = tag_1;
                        this.char_eye_ball_l.setTexture("RES/PA/1/CH/Eye_Ball/" + char_eye_ball + ".png");
                        this.char_eye_ball_r.setTexture("RES/PA/1/CH/Eye_Ball/" + char_eye_ball + ".png");
                        this.lyl_levels_popup[1].setScale(0.0);
                        this.setEnableMainMenu(true);
                    } else {
                        this.bg_NotEnoughPopup_meg1.setString("You need " + (coinRequireForBuyItem - totalCoin) + " more coins in order to buy this.");
                        this.lyl_levels_popup[1].setScale(0.0);
                        this.lyl_NotEnoughPopup.setScale(1.0);
                    }
                }
            } else if (tag >= 401 && tag <= 406) {
                var tag_1 = (tag - 400);
                if (char_glasse_owned[tag_1] == true) {
                    char_glasse = tag_1;
                    this.char_glasses.setTexture("RES/PA/1/CH/Glasses/" + char_glasse + ".png");
                    this.char_glasses.setVisible(true);
                    this.lyl_levels_popup[1].setScale(0.0);
                    this.setEnableMainMenu(true);
                } else if (char_glasse_owned[tag_1] == false) {
                    if (coinRequireForBuyItem <= totalCoin) {
                        totalCoin -= coinRequireForBuyItem;
                        this.updateCoin();
                        char_glasse_owned[tag_1] = true;
                        sender.getChildByTag(1).setTexture("RES/PA/COM/owned.png");
                        sender.getChildByTag(1).getChildByTag(2).setScale(0);
                        char_glasse = tag_1;
                        this.char_glasses.setTexture("RES/PA/1/CH/Glasses/" + char_glasse + ".png");
                        this.char_glasses.setVisible(true);
                        this.lyl_levels_popup[1].setScale(0.0);
                        this.setEnableMainMenu(true);
                    } else {
                        this.bg_NotEnoughPopup_meg1.setString("You need " + (coinRequireForBuyItem - totalCoin) + " more coins in order to buy this.");
                        this.lyl_levels_popup[1].setScale(0.0);
                        this.lyl_NotEnoughPopup.setScale(1.0);
                    }
                }
            } else if (tag >= 501 && tag <= 506) {
                var tag_1 = (tag - 500);
                if (char_mustaches_owned[tag_1] == true) {
                    char_mustaches = tag_1;
                    if (char_mustaches != 0) {
                        this.char_mustaches.setTexture("RES/PA/1/CH/Mustaches/" + char_mustaches + ".png");
                        this.char_mustaches.setVisible(true);
                        this.char_Mouth_3.setVisible(false);
                        this.char_Mouth_1.setVisible(false);
                    }
                    this.lyl_levels_popup[1].setScale(0.0);
                    this.setEnableMainMenu(true);
                } else if (char_mustaches_owned[tag_1] == false) {
                    if (coinRequireForBuyItem <= totalCoin) {
                        totalCoin -= coinRequireForBuyItem;
                        this.updateCoin();
                        char_mustaches_owned[tag_1] = true;
                        sender.getChildByTag(1).setTexture("RES/PA/COM/owned.png");
                        sender.getChildByTag(1).getChildByTag(2).setScale(0);
                        char_mustaches = tag_1;
                        if (char_mustaches != 0) {
                            this.char_mustaches.setTexture("RES/PA/1/CH/Mustaches/" + char_mustaches + ".png");
                            this.char_mustaches.setVisible(true);
                            this.char_Mouth_3.setVisible(false);
                            this.char_Mouth_1.setVisible(false);
                        }
                        this.lyl_levels_popup[1].setScale(0.0);
                        this.setEnableMainMenu(true);
                    } else {
                        this.bg_NotEnoughPopup_meg1.setString("You need " + (coinRequireForBuyItem - totalCoin) + " more coins in order to buy this.");
                        this.lyl_levels_popup[1].setScale(0.0);
                        this.lyl_NotEnoughPopup.setScale(1.0);
                    }
                }
            }
        }
    },
    onLevel1MainMenuClick: function(sender) {
        if (sender.getNumberOfRunningActions() == 0) {
            sender.stopAllActions();
            sender.runAction(cc.Sequence.create(cc.ScaleTo.create(0.0, 1.0), cc.ScaleTo.create(0.2, 0.9), cc.ScaleTo.create(0.2, 1.0)));
            if (sender.getTag() == 1) {
                this.setEnableMainMenu(false);
                this.lyl_levels_popup[1].setScale(1.0);

                this.bg_level_1_popup_title.setScale(0.0);
                this.menu_main_level_1.setScale(1.0);
                this.menu_main_level_1_1.setScale(0.0);
                this.menu_main_level_1_2.setScale(0.0);
                this.menu_main_level_1_2_1.setScale(0);
                this.menu_main_level_1_2_1_1.setScale(0);
                this.menu_main_level_1_2_1_2.setScale(0);
                this.menu_main_level_1_2_1_3.setScale(0);
                this.menu_main_level_1_2_1_4.setScale(0);
                this.menu_main_level_1_2_2.setScale(0);
                this.menu_main_level_1_3.setScale(0.0);
                this.menu_main_level_1_4.setScale(0.0);
                this.menu_main_level_1_5.setScale(0.0);
            } else if (sender.getTag() == 2) {
                if (this.night_layer.isVisible() == false) {
                    this.night_layer.setVisible(true);
                    this.btn_Lamp.setNormalSpriteFrame("RES/PA/1/Closet_btn_2.png");
                    this.btn_Lamp.setSelectedSpriteFrame("RES/PA/1/Closet_btn_2.png");

                    this.char_stopEyeBlink();
                } else if (this.night_layer.isVisible() == true) {
                    this.night_layer.setVisible(false);

                    this.btn_Lamp.setNormalSpriteFrame("RES/PA/1/Closet_btn_1.png");
                    this.btn_Lamp.setSelectedSpriteFrame("RES/PA/1/Closet_btn_1.png");

                    this.char_startEyeBlink();
                }
            } else if (sender.getTag() == -1) {
                this.lyl_levels_popup[1].setScale(0.0);
                this.setEnableMainMenu(true);
            }
        }
    },
    //Level 2 Kitchen
    createLevel_2: function() {
        var cretedLevel = 2;

        this.lyl_levels[cretedLevel] = cc.Layer.create();
        this.lyl_levels[cretedLevel].setPosition(cc.p(504, 0));
        this.addChild(this.lyl_levels[cretedLevel]);

        this.btn_fridge = cc.MenuItemImage.create("RES/PA/2/fridge.png", "RES/PA/2/fridge.png", this.onLevel2MainMenuClick, this);
        this.btn_fridge.setScale(1.0);
        this.btn_fridge.setTag(1);
        this.btn_fridge.setPosition(cc.p(70, 80));

        this.btn_K_Prv = cc.MenuItemImage.create(res_playcom.Back, res_playcom.Back, this.onLevel2MainMenuClick, this);
        this.btn_K_Prv.setScale(0.7);
        this.btn_K_Prv.setTag(3);
        this.btn_K_Prv.setPosition(cc.p(212, 100));

        this.btn_K_Next = cc.MenuItemImage.create(res_playcom.Next, res_playcom.Next, this.onLevel2MainMenuClick, this);
        this.btn_K_Next.setScale(0.7);
        this.btn_K_Next.setTag(4);
        this.btn_K_Next.setPosition(cc.p(452, 100));

        this.menu_levels[cretedLevel] = cc.Menu.create(this.btn_fridge, this.btn_K_Prv, this.btn_K_Next);
        this.menu_levels[cretedLevel].setPosition(cc.p(0, 0));
        this.lyl_levels[cretedLevel].addChild(this.menu_levels[cretedLevel]);

        this.lbl_K_Message = cc.LabelTTF.create("Fridge is empty!", "Pou", 26);
        this.lbl_K_Message.setPosition(cc.p(332, 30));
        this.lbl_K_Message.setColor(cc.color(255, 255, 255));
        this.lbl_K_Message.enableStroke(cc.color(0, 0, 0), 3);
        this.lbl_K_Message.setScale(1.0);
        this.lyl_levels[cretedLevel].addChild(this.lbl_K_Message);

        this.K_Item_ForEat = [];
        for (var j = 1; j < 7; j++) {
            this.K_Item_ForEat[j] = [];
            for (var i = 1; i < 7; i++) {
                this.K_Item_ForEat[j][i] = cc.Sprite.create("RES/PA/2/item/item_" + j + "_" + i + ".png");
                this.K_Item_ForEat[j][i].setPosition(cc.p(332, 100));
                this.K_Item_ForEat[j][i].setScale(0.0);
                this.lyl_levels[2].addChild(this.K_Item_ForEat[j][i]);
            }
        }

        this.createLevel_2_Popup();
        this.updateLevel_2Item();
    },
    updateLevel_2Item: function() {
        if (total_kitchen_item_owned == 0) {
            this.lbl_K_Message.setString("Fridge is empty!");
            this.btn_K_Prv.setScale(0.0);
            this.btn_K_Next.setScale(0.0);
        } else {
            if (kitchen_selected_main_item != 0 && kitchen_selected_sub_item != 0) {
                this.changeLevel_2Item();
            } else {
                for (var j = 1; j < 7; j++) {
                    var isFound = false;
                    for (var i = 1; i < 7; i++) {
                        if (kitchen_item_owned[j][i] > 0) {
                            kitchen_selected_main_item = j;
                            kitchen_selected_sub_item = i;
                            isFound = true;
                            break;
                        }
                    }

                    if (isFound == true)
                        break;
                }
                this.K_Item_ForEat[kitchen_selected_main_item][kitchen_selected_sub_item].setScale(1.0);
                this.lbl_K_Message.setString(kitchen_item_owned_name[kitchen_selected_main_item][kitchen_selected_sub_item] + " x" + kitchen_item_owned[kitchen_selected_main_item][kitchen_selected_sub_item]);
                this.K_Item_ForEat[kitchen_selected_main_item][kitchen_selected_sub_item].setPosition(cc.p(332, 100));
                this.changeLevel_2Item();
            }
        }
    },
    changeLevel_2Item: function() {
        for (var j = 1; j < 7; j++) {
            for (var i = 1; i < 7; i++) {
                this.K_Item_ForEat[j][i].setScale(0.0);
                this.K_Item_ForEat[j][i].setPosition(cc.p(332, 100));
            }
        }
        if (total_kitchen_item_owned > 0) {
            if (kitchen_item_owned[kitchen_selected_main_item][kitchen_selected_sub_item] <= 0) {
                var isFound = false;

                for (var i = (kitchen_selected_sub_item + 1); i < 7; i++) {
                    if (kitchen_item_owned[kitchen_selected_main_item][i] > 0) {
                        kitchen_selected_sub_item = i;
                        isFound = true;
                        break;
                    }
                }

                if (isFound == false) {
                    for (var j = (kitchen_selected_main_item + 1); j < 7; j++) {
                        for (var i = 1; i < 7; i++) {
                            if (kitchen_item_owned[j][i] > 0) {
                                kitchen_selected_main_item = j;
                                kitchen_selected_sub_item = i;
                                isFound = true;
                                break;
                            }
                        }
                        if (isFound == true) {
                            break;
                        }
                    }

                    if (isFound == false) {
                        for (var j = 1; j <= 6; j++) {
                            for (var i = 1; i < 7; i++) {
                                if (kitchen_item_owned[j][i] > 0) {
                                    kitchen_selected_main_item = j;
                                    kitchen_selected_sub_item = i;
                                    isFound = true;
                                    break;
                                }
                            }
                            if (isFound == true) {
                                break;
                            }
                        }
                    }
                }
            }
            this.K_Item_ForEat[kitchen_selected_main_item][kitchen_selected_sub_item].setScale(1.0);
            this.lbl_K_Message.setString(kitchen_item_owned_name[kitchen_selected_main_item][kitchen_selected_sub_item] + " x" + kitchen_item_owned[kitchen_selected_main_item][kitchen_selected_sub_item]);

            var total_k_item_count = 0;
            for (var j = 0; j < 10; j++) {
                for (var i = 0; i < 10; i++) {
                    if (kitchen_item_owned[j][i] > 0) {
                        total_k_item_count++;
                    }
                }
            }

            if (total_k_item_count <= 1) {
                this.btn_K_Prv.stopAllActions();
                this.btn_K_Prv.setScale(0.0);
                this.btn_K_Next.stopAllActions();
                this.btn_K_Next.setScale(0.0);
            } else {
                this.btn_K_Prv.stopAllActions();
                this.btn_K_Prv.setScale(1.0);
                this.btn_K_Next.stopAllActions();
                this.btn_K_Next.setScale(1.0);
            }
        } else {
            this.lbl_K_Message.setString("Fridge is empty!");
            this.btn_K_Prv.setScale(0.0);
            this.btn_K_Next.setScale(0.0);
            kitchen_selected_main_item = 0;
            kitchen_selected_sub_item = 0;
        }
    },
    changeLevel_2Item1: function() {
        for (var j = 1; j < 7; j++) {
            for (var i = 1; i < 7; i++) {
                this.K_Item_ForEat[j][i].setScale(0.0);
                this.K_Item_ForEat[j][i].setPosition(cc.p(332, 100));
            }
        }
        if (total_kitchen_item_owned > 0) {
            if (kitchen_item_owned[kitchen_selected_main_item][kitchen_selected_sub_item] <= 0) {
                var isFound = false;

                for (var i = (kitchen_selected_sub_item - 1); i > 0; i--) {
                    if (kitchen_item_owned[kitchen_selected_main_item][i] > 0) {
                        kitchen_selected_sub_item = i;
                        isFound = true;
                        break;
                    }
                }

                if (isFound == false) {
                    for (var j = (kitchen_selected_main_item - 1); j > 0; j--) {
                        for (var i = 6; i > 0; i--) {
                            if (kitchen_item_owned[j][i] > 0) {
                                kitchen_selected_main_item = j;
                                kitchen_selected_sub_item = i;
                                isFound = true;
                                break;
                            }
                        }
                        if (isFound == true) {
                            break;
                        }
                    }

                    if (isFound == false) {
                        for (var j = 6; j >= 1; j--) {
                            for (var i = 6; i > 0; i--) {
                                if (kitchen_item_owned[j][i] > 0) {
                                    kitchen_selected_main_item = j;
                                    kitchen_selected_sub_item = i;
                                    isFound = true;
                                    break;
                                }
                            }
                            if (isFound == true) {
                                break;
                            }
                        }
                    }
                }
            }
            this.K_Item_ForEat[kitchen_selected_main_item][kitchen_selected_sub_item].setScale(1.0);
            this.lbl_K_Message.setString(kitchen_item_owned_name[kitchen_selected_main_item][kitchen_selected_sub_item] + " x" + kitchen_item_owned[kitchen_selected_main_item][kitchen_selected_sub_item]);

            var total_k_item_count = 0;
            for (var j = 0; j < 10; j++) {
                for (var i = 0; i < 10; i++) {
                    if (kitchen_item_owned[j][i] > 0) {
                        total_k_item_count++;
                    }
                }
            }

            if (total_k_item_count <= 1) {
                this.btn_K_Prv.stopAllActions();
                this.btn_K_Prv.setScale(0.0);
                this.btn_K_Next.stopAllActions();
                this.btn_K_Next.setScale(0.0);
            } else {
                this.btn_K_Prv.stopAllActions();
                this.btn_K_Prv.setScale(1.0);
                this.btn_K_Next.stopAllActions();
                this.btn_K_Next.setScale(1.0);
            }
        } else {
            this.lbl_K_Message.setString("Fridge is empty!");
            this.btn_K_Prv.setScale(0.0);
            this.btn_K_Next.setScale(0.0);
            kitchen_selected_main_item = 0;
            kitchen_selected_sub_item = 0;
        }
    },
    createLevel_2_Popup: function() {
        var cretedLevel = 2;
        this.lyl_levels_popup[cretedLevel] = cc.Layer.create();
        this.lyl_levels_popup[cretedLevel].setScale(0);
        this.addChild(this.lyl_levels_popup[cretedLevel], 50);

        this.bg_levels_popup[cretedLevel] = cc.Sprite.create(res_playcom.Popup);
        this.bg_levels_popup[cretedLevel].setPosition(comman.winSize().width / 2, comman.winSize().height / 2);
        this.bg_levels_popup[cretedLevel].setScale(1.0);
        this.lyl_levels_popup[cretedLevel].addChild(this.bg_levels_popup[cretedLevel]);

        this.bg_level_2_popup_title = cc.Sprite.create("RES/PA/2/panel/title_1.png");
        this.bg_level_2_popup_title.setPosition(comman.winSize().width / 2, 670);
        this.bg_level_2_popup_title.setScale(0.0);
        this.lyl_levels_popup[cretedLevel].addChild(this.bg_level_2_popup_title);

        this.btn_close = cc.MenuItemImage.create("RES/PA/COM/Cencel.png", "RES/PA/COM/Cencel.png", this.onLevel2MainMenuClick, this);
        this.btn_close.setScale(1.0);
        this.btn_close.setTag(-1);
        this.btn_close.setPosition(cc.p(454, 670));

        this.menu_onLevel2Close = cc.Menu.create(this.btn_close);
        this.menu_onLevel2Close.setPosition(cc.p(0, 0));
        this.bg_levels_popup[cretedLevel].addChild(this.menu_onLevel2Close);

        this.mnu_main_level_2 = [];
        for (var i = 0; i < 6; i++) {
            this.mnu_main_level_2[i] = cc.MenuItemImage.create("RES/PA/2/panel/main_" + (i + 1) + ".png", "RES/PA/2/panel/main_" + (i + 1) + ".png", this.onLevel2MenuMainClick, this);
            this.mnu_main_level_2[i].setScale(1.0);
            this.mnu_main_level_2[i].setTag((i + 1));
        }

        this.mnu_main_level_2[0].setPosition(cc.p(126, 520));
        this.mnu_main_level_2[1].setPosition(cc.p(378, 520));
        this.mnu_main_level_2[2].setPosition(cc.p(126, 330));
        this.mnu_main_level_2[3].setPosition(cc.p(378, 330));
        this.mnu_main_level_2[4].setPosition(cc.p(126, 140));
        this.mnu_main_level_2[5].setPosition(cc.p(378, 140));

        this.menu_main_level_2 = cc.Menu.create(this.mnu_main_level_2);
        this.menu_main_level_2.setPosition(cc.p(0, 0));
        this.bg_levels_popup[cretedLevel].addChild(this.menu_main_level_2);

        this.menu_main_level_2.setScale(0);

        this.mnu_main_level_2_sub = [];
        this.menu_main_level_2_sub = [];

        for (var j = 0; j < 6; j++) {
            this.mnu_main_level_2_sub[j] = [];
            var posX = 126;
            var posY = 570;
            for (var i = 0; i < 6; i++) {
                this.mnu_main_level_2_sub[j][i] = cc.MenuItemImage.create("RES/PA/2/panel/main_" + (j + 1) + "_" + (i + 1) + ".png", "RES/PA/2/panel/main_" + (j + 1) + "_" + (i + 1) + ".png", this.onLevel2MenuMainClick, this);
                this.mnu_main_level_2_sub[j][i].setScale(1.0);
                this.mnu_main_level_2_sub[j][i].setTag((i + (100 * (j + 1)) + 1));
                this.mnu_main_level_2_sub[j][i].setPosition(cc.p(posX, posY));

                if ((i + 1) % 2 == 0) {
                    posX = 126;
                    posY -= 205;
                } else {
                    posX = 378;
                }

                var price_tmp = cc.Sprite.create("RES/PA/COM/10_Coins.png");
                price_tmp.setPosition(this.mnu_main_level_2_sub[j][i].getContentSize().width / 2, -30);
                price_tmp.setTag(1);
                this.mnu_main_level_2_sub[j][i].addChild(price_tmp);

                if (i <= 2) {
                    price_tmp.setTag(2);
                    price_tmp.setTexture("RES/PA/COM/owned.png");
                } else {
                    var lbl_price_tmp = cc.LabelTTF.create(coinRequireForBuyItem, "Pou", 42);
                    lbl_price_tmp.setPosition(cc.p(74, 18));
                    lbl_price_tmp.setColor(cc.color(255, 255, 255));
                    lbl_price_tmp.enableStroke(cc.color(0, 0, 0), 3);
                    lbl_price_tmp.setScale(1.0);
                    price_tmp.addChild(lbl_price_tmp);
                }
            }

            this.menu_main_level_2_sub[j] = cc.Menu.create(this.mnu_main_level_2_sub[j]);
            this.menu_main_level_2_sub[j].setPosition(cc.p(0, 0));
            this.bg_levels_popup[cretedLevel].addChild(this.menu_main_level_2_sub[j]);

            this.menu_main_level_2_sub[j].setScale(0);
        }
    },
    onLevel2MenuMainClick: function(sender) {
        if (sender.getNumberOfRunningActions() == 0) {
            sender.stopAllActions();
            sender.runAction(cc.Sequence.create(cc.ScaleTo.create(0.0, 1.0), cc.ScaleTo.create(0.2, 0.9), cc.ScaleTo.create(0.2, 1.0)));

            var tag = sender.getTag();
            if (tag >= 1 && tag <= 6) {
                this.bg_level_2_popup_title.setTexture("RES/PA/2/panel/title_" + tag + ".png");
                this.bg_level_2_popup_title.setScale(1.0);
                this.menu_main_level_2.setScale(0.0);
                this.menu_main_level_2_sub[tag - 1].setScale(1.0);
            } else if (tag >= 101 && tag <= 106) {
                var tag_1 = (tag - 100);

                if (sender.getChildByTag(2) != null) {
                    kitchen_item_owned[1][tag_1] = kitchen_item_owned[1][tag_1] + 1;
                    total_kitchen_item_owned = total_kitchen_item_owned + 1;
                } else {
                    if (coinRequireForBuyItem <= totalCoin) {
                        totalCoin -= coinRequireForBuyItem;
                        this.updateCoin();
                        kitchen_item_owned[1][tag_1] = kitchen_item_owned[1][tag_1] + 1;
                        total_kitchen_item_owned = total_kitchen_item_owned + 1;
                    } else {
                        this.bg_NotEnoughPopup_meg1.setString("You need " + (coinRequireForBuyItem - totalCoin) + " more coins in order to buy this.");
                        this.lyl_levels_popup[1].setScale(0.0);
                        this.lyl_NotEnoughPopup.setScale(1.0);
                    }
                }
            } else if (tag >= 201 && tag <= 206) {
                var tag_1 = (tag - 200);
                if (sender.getChildByTag(2) != null) {
                    kitchen_item_owned[2][tag_1] = kitchen_item_owned[2][tag_1] + 1;
                    total_kitchen_item_owned = total_kitchen_item_owned + 1;
                } else {
                    if (coinRequireForBuyItem <= totalCoin) {
                        totalCoin -= coinRequireForBuyItem;
                        this.updateCoin();
                        kitchen_item_owned[2][tag_1] = kitchen_item_owned[2][tag_1] + 1;
                        total_kitchen_item_owned = total_kitchen_item_owned + 1;
                    } else {
                        this.bg_NotEnoughPopup_meg1.setString("You need " + (coinRequireForBuyItem - totalCoin) + " more coins in order to buy this.");
                        this.lyl_levels_popup[1].setScale(0.0);
                        this.lyl_NotEnoughPopup.setScale(1.0);
                    }
                }

            } else if (tag >= 301 && tag <= 306) {
                var tag_1 = (tag - 300);
                if (sender.getChildByTag(2) != null) {
                    kitchen_item_owned[3][tag_1] = kitchen_item_owned[3][tag_1] + 1;
                    total_kitchen_item_owned = total_kitchen_item_owned + 1;
                } else {
                    if (coinRequireForBuyItem <= totalCoin) {
                        totalCoin -= coinRequireForBuyItem;
                        this.updateCoin();
                        kitchen_item_owned[3][tag_1] = kitchen_item_owned[3][tag_1] + 1;
                        total_kitchen_item_owned = total_kitchen_item_owned + 1;
                    } else {
                        this.bg_NotEnoughPopup_meg1.setString("You need " + (coinRequireForBuyItem - totalCoin) + " more coins in order to buy this.");
                        this.lyl_levels_popup[1].setScale(0.0);
                        this.lyl_NotEnoughPopup.setScale(1.0);
                    }
                }

            } else if (tag >= 401 && tag <= 406) {
                var tag_1 = (tag - 400);
                if (sender.getChildByTag(2) != null) {
                    kitchen_item_owned[4][tag_1] = kitchen_item_owned[4][tag_1] + 1;
                    total_kitchen_item_owned = total_kitchen_item_owned + 1;
                } else {
                    if (coinRequireForBuyItem <= totalCoin) {
                        totalCoin -= coinRequireForBuyItem;
                        this.updateCoin();
                        kitchen_item_owned[4][tag_1] = kitchen_item_owned[4][tag_1] + 1;
                        total_kitchen_item_owned = total_kitchen_item_owned + 1;
                    } else {
                        this.bg_NotEnoughPopup_meg1.setString("You need " + (coinRequireForBuyItem - totalCoin) + " more coins in order to buy this.");
                        this.lyl_levels_popup[1].setScale(0.0);
                        this.lyl_NotEnoughPopup.setScale(1.0);
                    }
                }

            } else if (tag >= 501 && tag <= 506) {
                var tag_1 = (tag - 500);
                if (sender.getChildByTag(2) != null) {
                    kitchen_item_owned[5][tag_1] = kitchen_item_owned[5][tag_1] + 1;
                    total_kitchen_item_owned = total_kitchen_item_owned + 1;
                } else {
                    if (coinRequireForBuyItem <= totalCoin) {
                        totalCoin -= coinRequireForBuyItem;
                        this.updateCoin();
                        kitchen_item_owned[5][tag_1] = kitchen_item_owned[5][tag_1] + 1;
                        total_kitchen_item_owned = total_kitchen_item_owned + 1;
                    } else {
                        this.bg_NotEnoughPopup_meg1.setString("You need " + (coinRequireForBuyItem - totalCoin) + " more coins in order to buy this.");
                        this.lyl_levels_popup[1].setScale(0.0);
                        this.lyl_NotEnoughPopup.setScale(1.0);
                    }
                }

            } else if (tag >= 601 && tag <= 606) {
                var tag_1 = (tag - 600);
                if (sender.getChildByTag(2) != null) {
                    kitchen_item_owned[6][tag_1] = kitchen_item_owned[6][tag_1] + 1;
                    total_kitchen_item_owned = total_kitchen_item_owned + 1;
                } else {
                    if (coinRequireForBuyItem <= totalCoin) {
                        totalCoin -= coinRequireForBuyItem;
                        this.updateCoin();
                        kitchen_item_owned[6][tag_1] = kitchen_item_owned[6][tag_1] + 1;
                        total_kitchen_item_owned = total_kitchen_item_owned + 1;
                    } else {
                        this.bg_NotEnoughPopup_meg1.setString("You need " + (coinRequireForBuyItem - totalCoin) + " more coins in order to buy this.");
                        this.lyl_levels_popup[1].setScale(0.0);
                        this.lyl_NotEnoughPopup.setScale(1.0);
                    }
                }

            }
        }
    },
    onLevel2MainMenuClick: function(sender) {
        if (sender.getNumberOfRunningActions() == 0) {
            sender.stopAllActions();
            sender.runAction(cc.Sequence.create(cc.ScaleTo.create(0.2, sender.getScale() - 0.1), cc.ScaleTo.create(0.2, sender.getScale())));
            if (sender.getTag() == 1) {
                this.setEnableMainMenu(false);
                this.lyl_levels_popup[2].setScale(1.0);
                this.bg_level_2_popup_title.setScale(0.0);
                this.menu_main_level_2.setScale(1.0);
                for (var i = 0; i < 6; i++) {
                    this.menu_main_level_2_sub[i].setScale(0.0);
                }
            } else if (sender.getTag() == 3) //Prv
            {
                // console.log("PRv Button Click : "+kitchen_selected_main_item+","+kitchen_selected_sub_item);
                if (kitchen_selected_sub_item > 1) {
                    kitchen_selected_sub_item--;
                } else if (kitchen_selected_main_item > 1) {
                    kitchen_selected_main_item--;
                    kitchen_selected_sub_item = 7;
                } else {
                    kitchen_selected_main_item = 6;
                    kitchen_selected_sub_item = 6;
                }
                this.changeLevel_2Item1();
            } else if (sender.getTag() == 4) //Next
            {
                if (kitchen_selected_sub_item < 6) {
                    kitchen_selected_sub_item++;
                } else if (kitchen_selected_main_item < 6) {
                    kitchen_selected_main_item++;
                    kitchen_selected_sub_item = 1;
                } else {
                    kitchen_selected_main_item = 1;
                    kitchen_selected_sub_item = 1;
                }
                this.changeLevel_2Item();
            } else if (sender.getTag() == -1) {
                this.updateLevel_2Item();
                this.lyl_levels_popup[2].setScale(0.0);
                this.setEnableMainMenu(true);
            }
        }
    },
    //Level 3 Bathroom
    createLevel_3: function() {
        var cretedLevel = 3;

        this.lyl_levels[cretedLevel] = cc.Layer.create();
        this.lyl_levels[cretedLevel].setPosition(cc.p(504, 0));
        this.addChild(this.lyl_levels[cretedLevel]);

        this.sp_bubble = [];
        for (var a = 1; a <= 16; a++) {
            this.sp_bubble[a] = cc.Sprite.create("RES/PA/3/bubble.png");
            this.sp_bubble[a].setPosition(10000, 10000);
            this.sp_bubble[a].setScale(0.0);
            this.sp_bubble[a].setTag(1);
            this.lyl_levels[cretedLevel].addChild(this.sp_bubble[a]);
        }
        this.sp_bubble[1].setPosition(cc.p(165, 308));
        this.sp_bubble[2].setPosition(cc.p(242, 452));
        this.sp_bubble[3].setPosition(cc.p(311, 444));
        this.sp_bubble[4].setPosition(cc.p(348, 407));
        this.sp_bubble[5].setPosition(cc.p(370, 350));
        this.sp_bubble[6].setPosition(cc.p(280, 395));
        this.sp_bubble[7].setPosition(cc.p(311, 348));
        this.sp_bubble[8].setPosition(cc.p(342, 305));
        this.sp_bubble[9].setPosition(cc.p(179, 442));
        this.sp_bubble[10].setPosition(cc.p(220, 394));
        this.sp_bubble[11].setPosition(cc.p(146, 394));
        this.sp_bubble[12].setPosition(cc.p(253, 336));
        this.sp_bubble[13].setPosition(cc.p(191, 347));
        this.sp_bubble[14].setPosition(cc.p(281, 286));
        this.sp_bubble[15].setPosition(cc.p(222, 289));
        this.sp_bubble[16].setPosition(cc.p(129, 340));

        this.Shower_tool = cc.Sprite.create(res_bathroom.Shower_1);
        this.Shower_tool.setPosition(cc.p(71, 70));
        this.Shower_tool.setScale(1.0);
        this.lyl_levels[cretedLevel].addChild(this.Shower_tool);

        this.Soap_tool = cc.Sprite.create(res_bathroom.Soap1);
        this.Soap_tool.setPosition(cc.p(435, 72));
        this.Soap_tool.setScale(1.0);
        this.lyl_levels[cretedLevel].addChild(this.Soap_tool);

        this.Shower_move = cc.Sprite.create(res_bathroom.Shower1);
        this.Shower_move.setPosition(cc.p(53, 37));
        this.Shower_move.setAnchorPoint(cc.p(0.2, 0.3));
        this.Shower_move.setScale(0.0);
        this.lyl_levels[cretedLevel].addChild(this.Shower_move);

        this.Shower_move_animation = cc.Animation.create();
        this.Shower_move_animation.addSpriteFrameWithFile(res_bathroom.Shower1);
        this.Shower_move_animation.addSpriteFrameWithFile(res_bathroom.Shower2);
        this.Shower_move_animation.addSpriteFrameWithFile(res_bathroom.Shower3);
        this.Shower_move_animation.addSpriteFrameWithFile(res_bathroom.Shower4);
        this.Shower_move_animation.setDelayPerUnit(0.1);

        this.Shower_move.runAction(cc.RepeatForever.create(cc.Animate.create(this.Shower_move_animation)));

        this.Soap_move = cc.Sprite.create(res_bathroom.soap_Move);
        this.Soap_move.setPosition(cc.p(435, 95));
        this.Soap_move.setScale(0.0);
        this.lyl_levels[cretedLevel].addChild(this.Soap_move);

        this.move_dummy = cc.Sprite.create("RES/PA/3/bubble.png");
        this.move_dummy.setPosition(cc.p(10000, 10000));
        this.move_dummy.setScale(1.0);
        this.move_dummy.setOpacity(0);
        this.lyl_levels[cretedLevel].addChild(this.move_dummy);
    },
    //Level 4 Lab
    createLevel_4: function() {
        var cretedLevel = 4;

        this.lyl_levels[cretedLevel] = cc.Layer.create();
        this.lyl_levels[cretedLevel].setPosition(cc.p(504, 0));
        this.addChild(this.lyl_levels[cretedLevel]);

        this.btn_closet = cc.MenuItemImage.create("RES/PA/4/Closet.png", "RES/PA/2/fridge.png", this.onLevel4MainMenuClick, this);
        this.btn_closet.setScale(1.0);
        this.btn_closet.setTag(1);
        this.btn_closet.setPosition(cc.p(70, 80));

        this.btn_L_Prv = cc.MenuItemImage.create(res_playcom.Back, res_playcom.Back, this.onLevel4MainMenuClick, this);
        this.btn_L_Prv.setScale(0.7);
        this.btn_L_Prv.setTag(3);
        this.btn_L_Prv.setPosition(cc.p(212, 100));

        this.btn_L_Next = cc.MenuItemImage.create(res_playcom.Next, res_playcom.Next, this.onLevel4MainMenuClick, this);
        this.btn_L_Next.setScale(0.7);
        this.btn_L_Next.setTag(4);
        this.btn_L_Next.setPosition(cc.p(452, 100));

        this.menu_levels[cretedLevel] = cc.Menu.create(this.btn_closet, this.btn_L_Prv, this.btn_L_Next);
        this.menu_levels[cretedLevel].setPosition(cc.p(0, 0));
        this.lyl_levels[cretedLevel].addChild(this.menu_levels[cretedLevel]);

        this.lbl_L_Message = cc.LabelTTF.create("Shelf is empty!", "Pou", 26);
        this.lbl_L_Message.setPosition(cc.p(332, 30));
        this.lbl_L_Message.setColor(cc.color(255, 255, 255));
        this.lbl_L_Message.enableStroke(cc.color(0, 0, 0), 3);
        this.lbl_L_Message.setScale(1.0);
        this.lyl_levels[cretedLevel].addChild(this.lbl_L_Message);

        this.L_Item_ForEat = [];
        for (var j = 1; j < 7; j++) {
            this.L_Item_ForEat[j] = cc.Sprite.create("RES/PA/4/item/item_" + j + ".png");
            this.L_Item_ForEat[j].setPosition(cc.p(332, 100));
            this.L_Item_ForEat[j].setScale(0.0);
            this.lyl_levels[4].addChild(this.L_Item_ForEat[j]);
        }

        this.createLevel_4_Popup();
        this.updateLevel_4Item();
    },
    updateLevel_4Item: function() {
        if (total_lab_item_owned == 0) {
            this.lbl_L_Message.setString("Shelf is empty!");
            this.btn_L_Prv.setScale(0.0);
            this.btn_L_Next.setScale(0.0);
        } else {
            if (lab_selected_item != 0) {
                this.changeLevel_4Item();
            } else {
                for (var j = 1; j < 7; j++) {
                    if (lab_item_owned[j] > 0) {
                        lab_selected_item = j;
                        break;
                    }
                }
                this.L_Item_ForEat[lab_selected_item].setScale(1.0);
                this.lbl_L_Message.setString(lab_item_owned_name[lab_selected_item] + " x" + lab_item_owned[lab_selected_item]);
                this.L_Item_ForEat[lab_selected_item].setPosition(cc.p(332, 100));
                this.changeLevel_4Item();
            }
        }
    },
    changeLevel_4Item: function() {
        // console.log("changeLevel_4Item Call ");
        for (var j = 1; j < 7; j++) {
            this.L_Item_ForEat[j].setScale(0.0);
            this.L_Item_ForEat[j].setPosition(cc.p(332, 100));
        }
        if (total_lab_item_owned > 0) {
            if (lab_item_owned[lab_selected_item] <= 0) {
                var isFound = false;

                for (var j = (lab_selected_item + 1); j < 7; j++) {
                    if (lab_item_owned[j] > 0) {
                        lab_selected_item = j;
                        // console.log("isFound Item "+lab_selected_item);
                        isFound = true;
                        break;
                    }
                }

                if (isFound == false) {
                    for (var j = 1; j <= 6; j++) {
                        if (lab_item_owned[j] > 0) {
                            lab_selected_item = j;
                            // console.log("isFound Item1 "+lab_selected_item);
                            isFound = true;
                            break;
                        }
                    }
                }
            }
            this.L_Item_ForEat[lab_selected_item].setScale(1.0);
            this.lbl_L_Message.setString(lab_item_owned_name[lab_selected_item] + " x" + lab_item_owned[lab_selected_item]);

            var total_l_item_count = 0;
            for (var j = 1; j < 7; j++) {
                if (lab_item_owned[j] > 0) {
                    total_l_item_count++;
                }
            }

            if (total_l_item_count <= 1) {
                this.btn_L_Prv.stopAllActions();
                this.btn_L_Prv.setScale(0.0);
                this.btn_L_Next.stopAllActions();
                this.btn_L_Next.setScale(0.0);
            } else {
                this.btn_L_Prv.stopAllActions();
                this.btn_L_Prv.setScale(1.0);
                this.btn_L_Next.stopAllActions();
                this.btn_L_Next.setScale(1.0);
            }
        } else {
            this.lbl_L_Message.setString("Shelf is empty!");
            this.btn_L_Prv.setScale(0.0);
            this.btn_L_Next.setScale(0.0);
            lab_selected_item = 0;
        }
    },
    changeLevel_4Item1: function() {
        for (var j = 1; j < 7; j++) {
            this.L_Item_ForEat[j].setScale(0.0);
            this.L_Item_ForEat[j].setPosition(cc.p(332, 100));
        }
        if (total_lab_item_owned > 0) {
            if (lab_item_owned[lab_selected_item] <= 0) {
                var isFound = false;

                for (var j = (lab_selected_item - 1); j > 0; j--) {
                    if (lab_item_owned[j] > 0) {
                        lab_selected_item = j;
                        isFound = true;
                        break;
                    }
                }

                if (isFound == false) {
                    for (var j = 6; j > 0; j--) {
                        if (lab_item_owned[j] > 0) {
                            lab_selected_item = j;
                            isFound = true;
                            break;
                        }
                    }
                }
            }
            this.L_Item_ForEat[lab_selected_item].setScale(1.0);
            this.lbl_L_Message.setString(lab_item_owned_name[lab_selected_item] + " x" + lab_item_owned[lab_selected_item]);

            var total_l_item_count = 0;
            for (var j = 0; j < 10; j++) {
                if (lab_item_owned[j] > 0) {
                    total_l_item_count++;
                }
            }

            if (total_l_item_count <= 1) {
                this.btn_L_Prv.stopAllActions();
                this.btn_L_Prv.setScale(0.0);
                this.btn_L_Next.stopAllActions();
                this.btn_L_Next.setScale(0.0);
            } else {
                this.btn_L_Prv.stopAllActions();
                this.btn_L_Prv.setScale(1.0);
                this.btn_L_Next.stopAllActions();
                this.btn_L_Next.setScale(1.0);
            }
        } else {
            this.lbl_L_Message.setString("Shelf is empty!");
            this.btn_L_Prv.setScale(0.0);
            this.btn_L_Next.setScale(0.0);
            lab_selected_item = 0;
        }
    },
    createLevel_4_Popup: function() {
        var cretedLevel = 4;
        this.lyl_levels_popup[cretedLevel] = cc.Layer.create();
        this.lyl_levels_popup[cretedLevel].setScale(0);
        this.addChild(this.lyl_levels_popup[cretedLevel], 50);

        this.bg_levels_popup[cretedLevel] = cc.Sprite.create(res_playcom.Popup);
        this.bg_levels_popup[cretedLevel].setPosition(comman.winSize().width / 2, comman.winSize().height / 2);
        this.bg_levels_popup[cretedLevel].setScale(1.0);
        this.lyl_levels_popup[cretedLevel].addChild(this.bg_levels_popup[cretedLevel]);

        this.bg_level_4_popup_title = cc.Sprite.create("RES/PA/4/panel/title.png");
        this.bg_level_4_popup_title.setPosition(comman.winSize().width / 2, 670);
        this.lyl_levels_popup[cretedLevel].addChild(this.bg_level_4_popup_title);

        this.btn_close = cc.MenuItemImage.create("RES/PA/COM/Cencel.png", "RES/PA/COM/Cencel.png", this.onLevel4MainMenuClick, this);
        this.btn_close.setScale(1.0);
        this.btn_close.setTag(-1);
        this.btn_close.setPosition(cc.p(454, 670));

        this.menu_onLevel4Close = cc.Menu.create(this.btn_close);
        this.menu_onLevel4Close.setPosition(cc.p(0, 0));
        this.bg_levels_popup[cretedLevel].addChild(this.menu_onLevel4Close);

        this.mnu_main_level_4 = [];
        var pos_y = 580;
        for (var i = 0; i < 6; i++) {
            this.mnu_main_level_4[i] = cc.MenuItemImage.create("RES/PA/4/panel/main_" + (i + 1) + ".png", "RES/PA/4/panel/main_" + (i + 1) + ".png", this.onLevel4MenuMainClick, this);
            this.mnu_main_level_4[i].setScale(1.0);
            this.mnu_main_level_4[i].setTag((i + 1));
            this.mnu_main_level_4[i].setPosition(cc.p(252, pos_y));

            pos_y -= 105;

            var price_tmp = cc.Sprite.create("RES/PA/COM/10_Coins.png");
            price_tmp.setPosition(140, 30);
            price_tmp.setAnchorPoint(0, 0.5);
            price_tmp.setTag(1);
            this.mnu_main_level_4[i].addChild(price_tmp);

            if (i <= 2) {
                price_tmp.setTag(2);
                price_tmp.setTexture("RES/PA/COM/owned.png");
            } else {
                var lbl_price_tmp = cc.LabelTTF.create(coinRequireForBuyItem, "Pou", 42);
                lbl_price_tmp.setPosition(cc.p(74, 18));
                lbl_price_tmp.setColor(cc.color(255, 255, 255));
                lbl_price_tmp.enableStroke(cc.color(0, 0, 0), 3);
                lbl_price_tmp.setScale(1.0);
                price_tmp.addChild(lbl_price_tmp);
            }
        }

        this.menu_main_level_4 = cc.Menu.create(this.mnu_main_level_4);
        this.menu_main_level_4.setPosition(cc.p(0, 0));
        this.bg_levels_popup[cretedLevel].addChild(this.menu_main_level_4);

        this.menu_main_level_4.setScale(0);
    },
    onLevel4MenuMainClick: function(sender) {
        if (sender.getNumberOfRunningActions() == 0) {
            sender.stopAllActions();
            sender.runAction(cc.Sequence.create(cc.ScaleTo.create(0.0, 1.0), cc.ScaleTo.create(0.2, 0.9), cc.ScaleTo.create(0.2, 1.0)));

            var tag = sender.getTag();
            if (tag >= 1 && tag <= 6) {
                var tag_1 = (tag);

                if (sender.getChildByTag(2) != null) {
                    lab_item_owned[tag_1] = lab_item_owned[tag_1] + 1;
                    total_lab_item_owned = total_lab_item_owned + 1;
                } else {
                    if (coinRequireForBuyItem <= totalCoin) {
                        totalCoin -= coinRequireForBuyItem;
                        this.updateCoin();
                        lab_item_owned[tag_1] = lab_item_owned[tag_1] + 1;
                        total_lab_item_owned = total_lab_item_owned + 1;
                    } else {
                        this.bg_NotEnoughPopup_meg1.setString("You need " + (coinRequireForBuyItem - totalCoin) + " more coins in order to buy this.");
                        this.lyl_levels_popup[1].setScale(0.0);
                        this.lyl_NotEnoughPopup.setScale(1.0);
                    }
                }
            }
        }
    },
    onLevel4MainMenuClick: function(sender) {
        if (sender.getNumberOfRunningActions() == 0) {
            sender.stopAllActions();
            sender.runAction(cc.Sequence.create(cc.ScaleTo.create(0.2, sender.getScale() - 0.1), cc.ScaleTo.create(0.2, sender.getScale())));
            if (sender.getTag() == 1) {
                this.setEnableMainMenu(false);
                this.lyl_levels_popup[4].setScale(1.0);
                this.menu_main_level_4.setScale(1.0);
            } else if (sender.getTag() == 3) //Prv
            {
                // console.log("PRv Button Click : "+kitchen_selected_main_item+","+kitchen_selected_sub_item);
                if (lab_selected_item > 1) {
                    lab_selected_item--;
                } else {
                    lab_selected_item = 6;
                }
                this.changeLevel_4Item1();
            } else if (sender.getTag() == 4) //Next
            {
                if (lab_selected_item < 6) {
                    lab_selected_item++;
                } else {
                    lab_selected_item = 1;
                }
                this.changeLevel_4Item();
            } else if (sender.getTag() == -1) {
                this.updateLevel_4Item();
                this.lyl_levels_popup[4].setScale(0.0);
                this.setEnableMainMenu(true);
            }
        }
    },
    //Level 5 Hall
    createLevel_5: function() {
        var cretedLevel = 5;
        this.isBallMove = false;

        this.lyl_levels[cretedLevel] = cc.Layer.create();
        this.lyl_levels[cretedLevel].setPosition(cc.p(504, 0));
        this.addChild(this.lyl_levels[cretedLevel]);

        this.btn_Out_Side = cc.MenuItemImage.create("RES/PA/5/Out_Side.png", "RES/PA/5/Out_Side.png", this.onLevel5MainMenuClick, this);
        this.btn_Out_Side.setScale(1.0);
        this.btn_Out_Side.setTag(1);
        this.btn_Out_Side.setPosition(cc.p(70, 80));

        this.menu_levels[cretedLevel] = cc.Menu.create(this.btn_Out_Side);
        this.menu_levels[cretedLevel].setPosition(cc.p(0, 0));
        this.lyl_levels[cretedLevel].addChild(this.menu_levels[cretedLevel]);

        this.schedule(this.update);

        this.Ball_Sprite = cc.Sprite.create("RES/PA/5/ball.png");
        this.Ball_Sprite.setPosition(comman.winSize().width / 2, 88);
        this.Ball_Sprite.setScale(1.0);
        this.lyl_levels[cretedLevel].addChild(this.Ball_Sprite);

        ////////////////////

        var gravity = new b2Vec2(0, 0);
        world = new b2World(gravity, true);

        this.ballShape = new b2CircleShape();
        this.ballBodyDef = new b2BodyDef();
        this.mouse_joint = false;

        this.defineBall();


        this.addWall(comman.winSize().width, 10, (comman.winSize().height / 2), 0); //Bottom
        this.addWall(10, comman.winSize().height, 0, (comman.winSize().height / 2)); //Left
        this.addWall(10, comman.winSize().height, comman.winSize().width, (comman.winSize().height / 2)); //Right
        this.addWall(comman.winSize().width, 10, (comman.winSize().height / 2), comman.winSize().height); //Up


    },
    onLevel5MainMenuClick: function(sender) {
        if (sender.getNumberOfRunningActions() == 0) {
            sender.stopAllActions();
            sender.runAction(cc.Sequence.create(cc.ScaleTo.create(0.2, sender.getScale() - 0.1), cc.ScaleTo.create(0.2, sender.getScale())));
            if (sender.getTag() == 1) {
                this.setEnableMainMenu(false);
                comman.showInterstitial();
                cc.director.runScene(GameScene.scene());
            }
        }
    },
    addWall: function(w, h, px, py) {
        //b2PolygonShape floorShape;

        //var floorShape = Box2D.Collision.Shapes.b2PolygonShape;
        var floorShape = new b2PolygonShape();
        floorShape.SetAsBox(w / PTM_RATIO, h / PTM_RATIO);

        var floorFixture = new b2FixtureDef();

        floorFixture.density = 0;
        floorFixture.friction = 10;
        floorFixture.restitution = 0.5;
        floorFixture.shape = floorShape;

        var floorBodyDef = new b2BodyDef();
        floorBodyDef.position.Set(px / PTM_RATIO, py / PTM_RATIO);

        this.floorBody = world.CreateBody(floorBodyDef);
        this.floorBody.CreateFixture(floorFixture);
    },

    defineBall: function() {
        this.ballShape.m_radius = 38 / PTM_RATIO;

        var ballFixture = new b2FixtureDef();
        ballFixture.density = 10;
        ballFixture.friction = 0.8;
        ballFixture.restitution = 0.6;
        ballFixture.shape = this.ballShape;

        this.ballBodyDef.type = b2Body.b2_dynamicBody;

        this.ballBodyDef.userData = this.Ball_Sprite;
        this.ballBodyDef.position.Set(this.Ball_Sprite.getPosition().x / PTM_RATIO, this.Ball_Sprite.getPosition().y / PTM_RATIO);

        this.ballBody = world.CreateBody(this.ballBodyDef);
        this.ballBody.CreateFixture(ballFixture);
        this.ballBody.SetGravity = 10;

    },

    update: function(dt) {
        //It is recommended that a fixed time step is used with Box2D for stability
        //of the simulation, however, we are using a variable time step here.
        //You need to make an informed choice, the following URL is useful
        //http://gafferongames.com/game-physics/fix-your-timestep/

        var velocityIterations = 8;
        var positionIterations = 1;

        // Instruct the world to perform a single step of simulation. It is
        // generally best to keep the time step and iterations fixed.

        world.Step(dt, velocityIterations, positionIterations);

        //Iterate over the bodies in the physics world
        for (var b = world.GetBodyList(); b; b = b.GetNext()) {
            if (b.GetUserData() != null) {

                b.GetUserData().setPosition(cc.p(b.GetPosition().x * PTM_RATIO, b.GetPosition().y * PTM_RATIO));
                b.GetUserData().setRotation(-1 * cc.radiansToDegrees(b.GetAngle()));
                if (selectedLevel == 5)
                    this.moveEye(b.GetUserData().getPosition());
            }
        }
        world.DrawDebugData();
        world.ClearForces();
    },
    onNextPrvLevel: function(sender) {
        if (sender.getNumberOfRunningActions() == 0) {
            sender.stopAllActions();
            sender.runAction(cc.Sequence.create(cc.ScaleTo.create(0.2, sender.getScale() - 0.1), cc.ScaleTo.create(0.2, sender.getScale())));

            if (sender.getTag() == 1) {
                this.lyl_levels[selectedLevel].setPosition(cc.p(504, 0));
                selectedLevel--;
                if (selectedLevel == 0)
                    selectedLevel = 5;

                this.stopMoveEye();
                comman.showInterstitial();
                this.showSpecificLevel(selectedLevel);
            } else if (sender.getTag() == 2) {
                this.lyl_levels[selectedLevel].setPosition(cc.p(504, 0));
                selectedLevel++;
                if (selectedLevel == 6)
                    selectedLevel = 1;

                this.stopMoveEye();
                comman.showInterstitial();
                this.showSpecificLevel(selectedLevel);
            }
        }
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
        self.startPos = tp;

        self.moveEye(tp);


        if (selectedLevel == 2) {
            if (self.move_tool == null && kitchen_selected_main_item > 0 && kitchen_selected_sub_item > 0) {
                if (cc.rectContainsPoint(self.K_Item_ForEat[kitchen_selected_main_item][kitchen_selected_sub_item].getBoundingBox(), tp) && self.K_Item_ForEat[kitchen_selected_main_item][kitchen_selected_sub_item].getNumberOfRunningActions() == 0) {
                    self.move_tool = self.K_Item_ForEat[kitchen_selected_main_item][kitchen_selected_sub_item];
                    self.move_tool_s_pos = self.K_Item_ForEat[kitchen_selected_main_item][kitchen_selected_sub_item].getPosition();
                }
            }
        } else if (selectedLevel == 3) {
            if (self.move_tool == null && self.move_tool_no == 0) {
                if (cc.rectContainsPoint(self.Soap_tool.getBoundingBox(), tp) && self.Soap_tool.getNumberOfRunningActions() == 0 && self.Soap_tool.getOpacity() == 255) {
                    self.move_tool = self.Soap_move;
                    self.move_tool_s_pos = self.Soap_move.getPosition();
                    self.move_tool_no = 1;
                    self.Soap_move.setScale(1.0);
                    self.Soap_tool.setTexture(res_bathroom.Soap2);
                } else if (cc.rectContainsPoint(self.Shower_tool.getBoundingBox(), tp) && self.Shower_tool.getNumberOfRunningActions() == 0) {
                    self.move_tool = self.Shower_move;
                    self.move_tool_s_pos = self.Shower_move.getPosition();
                    self.move_tool_no = 2;
                    self.Shower_move.setScale(1.0);
                    self.Shower_tool.setTexture(res_bathroom.Shower_2);

                    if (self.sp_bubble[1].getTag() == 2 || self.sp_bubble[2].getTag() == 2 || self.sp_bubble[3].getTag() == 2 || self.sp_bubble[4].getTag() == 2 || self.sp_bubble[5].getTag() == 2 || self.sp_bubble[6].getTag() == 2 || self.sp_bubble[7].getTag() == 2 || self.sp_bubble[8].getTag() == 2 || self.sp_bubble[9].getTag() == 2 || self.sp_bubble[10].getTag() == 2 || self.sp_bubble[11].getTag() == 2 || self.sp_bubble[12].getTag() == 2 || self.sp_bubble[13].getTag() == 2 || self.sp_bubble[14].getTag() == 2 || self.sp_bubble[15].getTag() == 2 || self.sp_bubble[16].getTag() == 2) {
                        self.Shower_move.setOpacity(254);
                    } else {
                        self.Shower_move.setOpacity(255);
                    }
                }
            }
        } else if (selectedLevel == 4) {
            if (self.move_tool == null && lab_selected_item > 0) {
                if (cc.rectContainsPoint(self.L_Item_ForEat[lab_selected_item].getBoundingBox(), tp) && self.L_Item_ForEat[lab_selected_item].getNumberOfRunningActions() == 0) {
                    self.move_tool = self.L_Item_ForEat[lab_selected_item];
                    self.move_tool_s_pos = self.L_Item_ForEat[lab_selected_item].getPosition();
                }
            }
        } else if (selectedLevel == 5) {
            if (cc.rectContainsPoint(self.Ball_Sprite.getBoundingBox(), tp)) {
                var locationWorld = new b2Vec2();
                // locationWorld.x = b2Vec2(tp.x/PTM_RATIO, tp.y/PTM_RATIO);

                locationWorld.x = tp.x / PTM_RATIO;
                locationWorld.y = tp.y / PTM_RATIO;

                var def = new b2MouseJointDef();
                def.bodyA = self.floorBody; //this.floorBody
                def.bodyB = self.ballBody;
                def.target = locationWorld;

                def.collideConnected = true;
                def.maxForce = 10000 * self.ballBody.GetMass();
                def.dampingRatio = 0;

                self.mouse_joint = world.CreateJoint(def);

                self.ballBody.SetAwake(true);

                self.isBallMove = true;
            }
        }

        return true;
    },
    onTouchMoved: function(touch, event) {
        var tp = touch.getLocation();
        var self = event.getCurrentTarget();
        var tp1 = (tp);
        if (self.move_tool != null)
            self.move_tool.setPosition(tp1);

        if (selectedLevel == 2) {
            if (self.move_tool != null) {
                self.K_Item_ForEat[kitchen_selected_main_item][kitchen_selected_sub_item].setPosition(tp);

                if (cc.rectContainsPoint(self.K_Item_ForEat[kitchen_selected_main_item][kitchen_selected_sub_item].getBoundingBox(), cc.p(255, 419)) && self.K_Item_ForEat[kitchen_selected_main_item][kitchen_selected_sub_item].getNumberOfRunningActions() == 0) {
                    self.isTouchOn = false;
                    self.unschedule(self.setTouchEnable);
                    self.scheduleOnce(function() {
                        self.setTouchEnable();
                    }, 0.5, "setTouchEnable");
                    self.char_eatActionStart();
                    kitchen_item_owned[kitchen_selected_main_item][kitchen_selected_sub_item]--;
                    total_kitchen_item_owned--;
                    self.K_Item_ForEat[kitchen_selected_main_item][kitchen_selected_sub_item].runAction(cc.Sequence.create(cc.MoveTo.create(0.1, cc.p(255, 419)), cc.ScaleTo.create(0.0, 0), cc.callFunc(function() {
                        self.changeLevel_2Item();
                    })));
                    self.move_tool = null;
                }
            }
        } else if (selectedLevel == 3) {
            if (self.move_tool != null && self.move_tool_no == 1) {
                self.move_dummy.setPosition(tp);
                if (cc.rectContainsPoint(self.move_dummy.getBoundingBox(), self.sp_bubble[1].getPosition()) && self.sp_bubble[1].getTag() == 1) {
                    self.sp_bubble[1].setTag(2);
                    self.sp_bubble[1].runAction(cc.ScaleTo.create(0.2, 1.0));
                }
                if (cc.rectContainsPoint(self.move_dummy.getBoundingBox(), self.sp_bubble[2].getPosition()) && self.sp_bubble[2].getTag() == 1) {
                    self.sp_bubble[2].setTag(2);
                    self.sp_bubble[2].runAction(cc.ScaleTo.create(0.2, 1.0));
                }
                if (cc.rectContainsPoint(self.move_dummy.getBoundingBox(), self.sp_bubble[3].getPosition()) && self.sp_bubble[3].getTag() == 1) {
                    self.sp_bubble[3].setTag(2);
                    self.sp_bubble[3].runAction(cc.ScaleTo.create(0.2, 1.0));
                }
                if (cc.rectContainsPoint(self.move_dummy.getBoundingBox(), self.sp_bubble[4].getPosition()) && self.sp_bubble[4].getTag() == 1) {
                    self.sp_bubble[4].setTag(2);
                    self.sp_bubble[4].runAction(cc.ScaleTo.create(0.2, 1.0));
                }
                if (cc.rectContainsPoint(self.move_dummy.getBoundingBox(), self.sp_bubble[5].getPosition()) && self.sp_bubble[5].getTag() == 1) {
                    self.sp_bubble[5].setTag(2);
                    self.sp_bubble[5].runAction(cc.ScaleTo.create(0.2, 1.0));
                }
                if (cc.rectContainsPoint(self.move_dummy.getBoundingBox(), self.sp_bubble[6].getPosition()) && self.sp_bubble[6].getTag() == 1) {
                    self.sp_bubble[6].setTag(2);
                    self.sp_bubble[6].runAction(cc.ScaleTo.create(0.2, 1.0));
                }
                if (cc.rectContainsPoint(self.move_dummy.getBoundingBox(), self.sp_bubble[7].getPosition()) && self.sp_bubble[7].getTag() == 1) {
                    self.sp_bubble[7].setTag(2);
                    self.sp_bubble[7].runAction(cc.ScaleTo.create(0.2, 1.0));
                }
                if (cc.rectContainsPoint(self.move_dummy.getBoundingBox(), self.sp_bubble[8].getPosition()) && self.sp_bubble[8].getTag() == 1) {
                    self.sp_bubble[8].setTag(2);
                    self.sp_bubble[8].runAction(cc.ScaleTo.create(0.2, 1.0));
                }
                if (cc.rectContainsPoint(self.move_dummy.getBoundingBox(), self.sp_bubble[9].getPosition()) && self.sp_bubble[9].getTag() == 1) {
                    self.sp_bubble[9].setTag(2);
                    self.sp_bubble[9].runAction(cc.ScaleTo.create(0.2, 1.0));
                }
                if (cc.rectContainsPoint(self.move_dummy.getBoundingBox(), self.sp_bubble[10].getPosition()) && self.sp_bubble[10].getTag() == 1) {
                    self.sp_bubble[10].setTag(2);
                    self.sp_bubble[10].runAction(cc.ScaleTo.create(0.2, 1.0));
                }
                if (cc.rectContainsPoint(self.move_dummy.getBoundingBox(), self.sp_bubble[11].getPosition()) && self.sp_bubble[11].getTag() == 1) {
                    self.sp_bubble[11].setTag(2);
                    self.sp_bubble[11].runAction(cc.ScaleTo.create(0.2, 1.0));
                }
                if (cc.rectContainsPoint(self.move_dummy.getBoundingBox(), self.sp_bubble[12].getPosition()) && self.sp_bubble[12].getTag() == 1) {
                    self.sp_bubble[12].setTag(2);
                    self.sp_bubble[12].runAction(cc.ScaleTo.create(0.2, 1.0));
                }
                if (cc.rectContainsPoint(self.move_dummy.getBoundingBox(), self.sp_bubble[13].getPosition()) && self.sp_bubble[13].getTag() == 1) {
                    self.sp_bubble[13].setTag(2);
                    self.sp_bubble[13].runAction(cc.ScaleTo.create(0.2, 1.0));
                }
                if (cc.rectContainsPoint(self.move_dummy.getBoundingBox(), self.sp_bubble[14].getPosition()) && self.sp_bubble[14].getTag() == 1) {
                    self.sp_bubble[14].setTag(2);
                    self.sp_bubble[14].runAction(cc.ScaleTo.create(0.2, 1.0));
                }
                if (cc.rectContainsPoint(self.move_dummy.getBoundingBox(), self.sp_bubble[15].getPosition()) && self.sp_bubble[15].getTag() == 1) {
                    self.sp_bubble[15].setTag(2);
                    self.sp_bubble[15].runAction(cc.ScaleTo.create(0.2, 1.0));
                }
                if (cc.rectContainsPoint(self.move_dummy.getBoundingBox(), self.sp_bubble[16].getPosition()) && self.sp_bubble[16].getTag() == 1) {
                    self.sp_bubble[16].setTag(2);
                    self.sp_bubble[16].runAction(cc.ScaleTo.create(0.2, 1.0));
                }

                if (self.sp_bubble[1].getTag() == 2 && self.sp_bubble[2].getTag() == 2 && self.sp_bubble[3].getTag() == 2 && self.sp_bubble[4].getTag() == 2 && self.sp_bubble[5].getTag() == 2 && self.sp_bubble[6].getTag() == 2 && self.sp_bubble[7].getTag() == 2 && self.sp_bubble[8].getTag() == 2 && self.sp_bubble[9].getTag() == 2 && self.sp_bubble[10].getTag() == 2 && self.sp_bubble[11].getTag() == 2 && self.sp_bubble[12].getTag() == 2 && self.sp_bubble[13].getTag() == 2 && self.sp_bubble[14].getTag() == 2 && self.sp_bubble[15].getTag() == 2 && self.sp_bubble[16].getTag() == 2) {
                    self.move_dummy.setPosition(cc.p(10000, 10000));
                    self.isTouchOn = false;
                    self.unschedule(self.setTouchEnable);
                    self.scheduleOnce(function() {
                        self.setTouchEnable();
                    }, 0.5, "setTouchEnable");
                    self.Soap_move.runAction(cc.Sequence.create(cc.MoveTo.create(0.3, self.move_tool_s_pos), cc.ScaleTo.create(0, 0)));
                    self.Soap_tool.runAction(cc.Sequence.create(cc.DelayTime.create(0.3), cc.callFunc(function() {
                        self.Soap_tool.setTexture(res_bathroom.Soap1);
                    })));

                    self.move_tool = null;
                    self.move_tool_no = 0;

                    char_dirt = 0;
                    self.char_Dust.setOpacity(char_dirt);
                    self.Soap_tool.setOpacity(150);

                    self.unschedule(self.char_dirtCome);
                    self.scheduleOnce(function() {
                        self.char_dirtCome();
                    }, 20.0, "char_dirtCome");
                }
            } else if (self.move_tool != null && self.move_tool_no == 2 && self.Shower_move.getOpacity() == 254) {
                self.move_dummy.setPosition(cc.p(tp.x + 70, tp.y + 50));
                if (cc.rectContainsPoint(self.move_dummy.getBoundingBox(), self.sp_bubble[1].getPosition()) && self.sp_bubble[1].getTag() == 2) {
                    self.sp_bubble[1].setTag(1);
                    self.sp_bubble[1].runAction(cc.ScaleTo.create(0.2, 0.0));
                }
                if (cc.rectContainsPoint(self.move_dummy.getBoundingBox(), self.sp_bubble[2].getPosition()) && self.sp_bubble[2].getTag() == 2) {
                    self.sp_bubble[2].setTag(1);
                    self.sp_bubble[2].runAction(cc.ScaleTo.create(0.2, 0.0));
                }
                if (cc.rectContainsPoint(self.move_dummy.getBoundingBox(), self.sp_bubble[3].getPosition()) && self.sp_bubble[3].getTag() == 2) {
                    self.sp_bubble[3].setTag(1);
                    self.sp_bubble[3].runAction(cc.ScaleTo.create(0.2, 0.0));
                }
                if (cc.rectContainsPoint(self.move_dummy.getBoundingBox(), self.sp_bubble[4].getPosition()) && self.sp_bubble[4].getTag() == 2) {
                    self.sp_bubble[4].setTag(1);
                    self.sp_bubble[4].runAction(cc.ScaleTo.create(0.2, 0.0));
                }
                if (cc.rectContainsPoint(self.move_dummy.getBoundingBox(), self.sp_bubble[5].getPosition()) && self.sp_bubble[5].getTag() == 2) {
                    self.sp_bubble[5].setTag(1);
                    self.sp_bubble[5].runAction(cc.ScaleTo.create(0.2, 0.0));
                }
                if (cc.rectContainsPoint(self.move_dummy.getBoundingBox(), self.sp_bubble[6].getPosition()) && self.sp_bubble[6].getTag() == 2) {
                    self.sp_bubble[6].setTag(1);
                    self.sp_bubble[6].runAction(cc.ScaleTo.create(0.2, 0.0));
                }
                if (cc.rectContainsPoint(self.move_dummy.getBoundingBox(), self.sp_bubble[7].getPosition()) && self.sp_bubble[7].getTag() == 2) {
                    self.sp_bubble[7].setTag(1);
                    self.sp_bubble[7].runAction(cc.ScaleTo.create(0.2, 0.0));
                }
                if (cc.rectContainsPoint(self.move_dummy.getBoundingBox(), self.sp_bubble[8].getPosition()) && self.sp_bubble[8].getTag() == 2) {
                    self.sp_bubble[8].setTag(1);
                    self.sp_bubble[8].runAction(cc.ScaleTo.create(0.2, 0.0));
                }
                if (cc.rectContainsPoint(self.move_dummy.getBoundingBox(), self.sp_bubble[9].getPosition()) && self.sp_bubble[9].getTag() == 2) {
                    self.sp_bubble[9].setTag(1);
                    self.sp_bubble[9].runAction(cc.ScaleTo.create(0.2, 0.0));
                }
                if (cc.rectContainsPoint(self.move_dummy.getBoundingBox(), self.sp_bubble[10].getPosition()) && self.sp_bubble[10].getTag() == 2) {
                    self.sp_bubble[10].setTag(1);
                    self.sp_bubble[10].runAction(cc.ScaleTo.create(0.2, 0.0));
                }
                if (cc.rectContainsPoint(self.move_dummy.getBoundingBox(), self.sp_bubble[11].getPosition()) && self.sp_bubble[11].getTag() == 2) {
                    self.sp_bubble[11].setTag(1);
                    self.sp_bubble[11].runAction(cc.ScaleTo.create(0.2, 0.0));
                }
                if (cc.rectContainsPoint(self.move_dummy.getBoundingBox(), self.sp_bubble[12].getPosition()) && self.sp_bubble[12].getTag() == 2) {
                    self.sp_bubble[12].setTag(1);
                    self.sp_bubble[12].runAction(cc.ScaleTo.create(0.2, 0.0));
                }
                if (cc.rectContainsPoint(self.move_dummy.getBoundingBox(), self.sp_bubble[13].getPosition()) && self.sp_bubble[13].getTag() == 2) {
                    self.sp_bubble[13].setTag(1);
                    self.sp_bubble[13].runAction(cc.ScaleTo.create(0.2, 0.0));
                }
                if (cc.rectContainsPoint(self.move_dummy.getBoundingBox(), self.sp_bubble[14].getPosition()) && self.sp_bubble[14].getTag() == 2) {
                    self.sp_bubble[14].setTag(1);
                    self.sp_bubble[14].runAction(cc.ScaleTo.create(0.2, 0.0));
                }
                if (cc.rectContainsPoint(self.move_dummy.getBoundingBox(), self.sp_bubble[15].getPosition()) && self.sp_bubble[15].getTag() == 2) {
                    self.sp_bubble[15].setTag(1);
                    self.sp_bubble[15].runAction(cc.ScaleTo.create(0.2, 0.0));
                }
                if (cc.rectContainsPoint(self.move_dummy.getBoundingBox(), self.sp_bubble[16].getPosition()) && self.sp_bubble[16].getTag() == 2) {
                    self.sp_bubble[16].setTag(1);
                    self.sp_bubble[16].runAction(cc.ScaleTo.create(0.2, 0.0));
                }

                if (self.sp_bubble[1].getTag() == 1 && self.sp_bubble[2].getTag() == 1 && self.sp_bubble[3].getTag() == 1 && self.sp_bubble[4].getTag() == 1 && self.sp_bubble[5].getTag() == 1 && self.sp_bubble[6].getTag() == 1 && self.sp_bubble[7].getTag() == 1 && self.sp_bubble[8].getTag() == 1 && self.sp_bubble[9].getTag() == 1 && self.sp_bubble[10].getTag() == 1 && self.sp_bubble[11].getTag() == 1 && self.sp_bubble[12].getTag() == 1 && self.sp_bubble[13].getTag() == 1 && self.sp_bubble[14].getTag() == 1 && self.sp_bubble[15].getTag() == 1 && self.sp_bubble[16].getTag() == 1) {
                    self.move_dummy.setPosition(cc.p(10000, 10000));
                    self.isTouchOn = false;
                    self.unschedule(self.setTouchEnable);
                    self.scheduleOnce(function() {
                        self.setTouchEnable();
                    }, 0.5, "setTouchEnable");
                    self.Shower_move.runAction(cc.Sequence.create(cc.MoveTo.create(0.3, self.move_tool_s_pos), cc.ScaleTo.create(0, 0)));
                    self.Shower_tool.runAction(cc.Sequence.create(cc.DelayTime.create(0.3), cc.callFunc(function() {
                        self.Shower_tool.setTexture(res_bathroom.Shower_1);
                    })));

                    self.move_tool = null;
                    self.move_tool_no = 0;

                    self.Soap_tool.setOpacity(255);
                }
            }
        } else if (selectedLevel == 4) {
            if (self.move_tool != null) {
                self.L_Item_ForEat[lab_selected_item].setPosition(tp);

                if (cc.rectContainsPoint(self.L_Item_ForEat[lab_selected_item].getBoundingBox(), cc.p(255, 419)) && self.L_Item_ForEat[lab_selected_item].getNumberOfRunningActions() == 0) {
                    self.isTouchOn = false;
                    self.unschedule(self.setTouchEnable);
                    self.scheduleOnce(function() {
                        self.setTouchEnable();
                    }, 0.5, "setTouchEnable");
                    self.char_eatActionStart();
                    lab_item_owned[lab_selected_item]--;
                    total_lab_item_owned--;
                    self.L_Item_ForEat[lab_selected_item].runAction(cc.Sequence.create(cc.MoveTo.create(0.1, cc.p(255, 419)), cc.ScaleTo.create(0.0, 0), cc.callFunc(function() {
                        self.changeLevel_4Item();
                    })));
                    self.move_tool = null;
                }
            }
        } else if (selectedLevel == 5) {
            if (self.isBallMove == true) {
                var locationWorld = new b2Vec2();
                // locationWorld.x = b2Vec2(tp.x/PTM_RATIO, tp.y/PTM_RATIO);

                locationWorld.x = tp.x / PTM_RATIO;
                locationWorld.y = tp.y / PTM_RATIO;

                // self.mouse_joint = world.CreateJoint(def);
                self.mouse_joint.SetTarget(locationWorld);
            }
        }
        self.moveEye(tp);
    },
    onTouchEnded: function(touch, event) {
        var tp = touch.getLocation();
        var self = event.getCurrentTarget();

        var tp1 = (tp);

        self.endPos = tp;

        self.stopMoveEye();

        if (selectedLevel == 2) {
            if (self.move_tool != null) {
                self.isTouchOn = false;
                self.unschedule(self.setTouchEnable);
                self.scheduleOnce(function() {
                    self.setTouchEnable();
                }, 0.5, "setTouchEnable");
                self.K_Item_ForEat[kitchen_selected_main_item][kitchen_selected_sub_item].runAction(cc.Sequence.create(cc.MoveTo.create(0.3, self.move_tool_s_pos)));

                self.move_tool = null;
            }
        } else if (selectedLevel == 3) {
            if (self.move_tool != null && self.move_tool_no == 1) {
                self.move_dummy.setPosition(cc.p(10000, 10000));
                self.isTouchOn = false;
                self.unschedule(self.setTouchEnable);
                self.scheduleOnce(function() {
                    self.setTouchEnable();
                }, 0.5, "setTouchEnable");
                self.Soap_move.runAction(cc.Sequence.create(cc.MoveTo.create(0.3, self.move_tool_s_pos), cc.ScaleTo.create(0, 0)));
                self.Soap_tool.runAction(cc.Sequence.create(cc.DelayTime.create(0.3), cc.callFunc(function() {
                    self.Soap_tool.setTexture(res_bathroom.Soap1);
                })));

                self.move_tool = null;
                self.move_tool_no = 0;
            } else if (self.move_tool != null && self.move_tool_no == 2) {
                self.move_dummy.setPosition(cc.p(10000, 10000));
                self.isTouchOn = false;
                self.unschedule(self.setTouchEnable);
                self.scheduleOnce(function() {
                    self.setTouchEnable();
                }, 0.5, "setTouchEnable");
                self.Shower_move.runAction(cc.Sequence.create(cc.MoveTo.create(0.3, self.move_tool_s_pos), cc.ScaleTo.create(0, 0)));
                self.Shower_tool.runAction(cc.Sequence.create(cc.DelayTime.create(0.3), cc.callFunc(function() {
                    self.Shower_tool.setTexture(res_bathroom.Shower_1);
                })));

                self.move_tool = null;
                self.move_tool_no = 0;
            }
        } else if (selectedLevel == 4) {
            if (self.move_tool != null) {
                self.isTouchOn = false;
                self.unschedule(self.setTouchEnable);
                self.scheduleOnce(function() {
                    self.setTouchEnable();
                }, 0.5, "setTouchEnable");
                self.L_Item_ForEat[lab_selected_item].runAction(cc.Sequence.create(cc.MoveTo.create(0.3, self.move_tool_s_pos)));

                self.move_tool = null;
            }
        } else if (selectedLevel == 5) {
            if (self.isBallMove == true) {
                if (self.mouse_joint != null) {
                    world.DestroyJoint(self.mouse_joint);
                    self.mouse_joint = null;
                }
                self.isBallMove = false;
            }
        }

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

        this.MainMenu = cc.Menu.create(this.btn_bb_icon, this.btn_music);
        this.MainMenu.setPosition(cc.p(0, 0));
        this.addChild(this.MainMenu, 200);
    },
});
PlayScene.scene = function() {
    var scene = new cc.Scene();
    var layer = new PlayScene();
    scene.addChild(layer);
    return scene;
}