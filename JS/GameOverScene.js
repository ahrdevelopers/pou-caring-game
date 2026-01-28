var GameOverScene = cc.Scene.extend({

    ctor: function() {
        this._super();
        this.init();
    },
    init: function() {
        this._super();

        this.currentPartTouch = -1;

        this.bg = cc.Sprite.create(res_mainScene.bg);
        this.bg.setPosition(comman.winSize().width / 2, comman.winSize().height / 2);
        this.bg.setScale(1.0);
        this.addChild(this.bg);

        this.createMainMenu();

        this.spineBoy = new sp.SkeletonAnimation("RES/CHOOSE/start.json", "RES/CHOOSE/start.atlas", 0.6);
        this.spineBoy.setPosition(cc.p(246, 230));
        this.spineBoy.setScale(1.0);
        this.addChild(this.spineBoy);

        this.spineBoy.setAnimation(1, 'idle', true);

        this.spineAniBtn = [];
        for (var i = 0; i <= 4; i++) {
            this.spineAniBtn[i] = cc.Sprite.create(res_selction.btn_1);
            this.spineAniBtn[i].setPosition(comman.winSize().width / 2, comman.winSize().height / 2);
            this.spineAniBtn[i].setScale(0.8);
            this.spineAniBtn[i].setVisible(false);
            this.spineBoy.addChild(this.spineAniBtn[i]);
        }

        this.spineAniBtn[0].setPosition(cc.p(-94, -42));
        this.spineAniBtn[1].setPosition(cc.p(95, -39));
        this.spineAniBtn[2].setPosition(cc.p(-83, 55));
        this.spineAniBtn[3].setPosition(cc.p(89, 57));
        this.spineAniBtn[4].setPosition(cc.p(0, 229));
        this.spineAniBtn[4].setScale(2.3);

        this.scheduleOnce(function() {
            this.onDoneScreen()
        }, 1.0, "onDoneScreen");

        this.prt_Sparkle = cc.ParticleSystem.create(res_comman.sparkle_1_plist);
        this.prt_Sparkle.setScale(1.0);
        this.prt_Sparkle.stopSystem();
        this.addChild(this.prt_Sparkle, 11);
    },
    setIdelAnimation: function() {
        this.currentPartTouch = -1;
        this.spineBoy.setToSetupPose();
        this.spineBoy.setAnimation(1, 'idle', true);

        this.startWaitingAni();
    },
    startWaitingAni: function() {
        this.schedule(this.playWaitingAni, 10.0);
    },
    stopWaitingAni: function() {
        this.unschedule(this.playWaitingAni);
    },
    playWaitingAni: function() {
        var a = comman.getRandomInt(1, 2);
        if (a == 1) {
            this.spineBoy.setToSetupPose();
            this.spineBoy.setAnimation(1, 'waiting', false);
            this.runAction(cc.Sequence.create(cc.DelayTime.create(comman.GetAnimatonDuration(this.spineBoy, 'waiting')), cc.callFunc(function() {
                this.setIdelAnimation();
            }, this)));

            comman.stopAllEffect();
            comman.playEffect(res_sound.waiting);
        } else if (a == 2) {
            comman.stopAllEffect();
            comman.playEffect(res_sound.joy);

            this.spineBoy.setToSetupPose();
            this.spineBoy.addAnimation(1, 'Happy', false);
            this.runAction(cc.Sequence.create(cc.DelayTime.create(comman.GetAnimatonDuration(this.spineBoy, 'Happy')), cc.callFunc(function() {
                this.setIdelAnimation();
            }, this)));
        }
    },
    onDoneScreen: function() {
        this.btn_replay.stopAllActions();
        this.btn_more.stopAllActions();
        this.btn_relatedGames.stopAllActions();
        this.btn_more.runAction(cc.Sequence.create(cc.DelayTime.create(0.0), cc.EaseBackOut.create(cc.MoveTo.create(0.5, cc.p(this.btn_more.getContentSize().width * 0.6, 80)))));
        this.btn_replay.runAction(cc.Sequence.create(cc.DelayTime.create(0.0), cc.EaseBackOut.create(cc.MoveTo.create(0.5, cc.p(comman.winSize().width - this.btn_replay.getContentSize().width * 0.6, 80)))));
        this.btn_relatedGames.runAction(cc.Sequence.create(cc.DelayTime.create(0.0), cc.EaseBackOut.create(cc.MoveTo.create(0.5, cc.p(comman.winSize().width * 0.5, 80)))));
    },
    onTouchBegan: function(touch, event) {
        var tp = touch.getLocation();
        var self = event.getCurrentTarget();
        var tp1 = self.spineBoy.convertToNodeSpace(tp); {
            if (cc.rectContainsPoint(self.spineAniBtn[0].getBoundingBox(), tp1) && self.currentPartTouch != 0) {
                self.stopWaitingAni();
                self.stopAllActions();
                self.runAction(cc.Sequence.create(cc.DelayTime.create(comman.GetAnimatonDuration(self.spineBoy, 'leg_left')), cc.callFunc(function() {
                    self.setIdelAnimation();
                }, self)));

                self.spineBoy.setToSetupPose();
                self.spineBoy.setAnimation(1, 'leg_left', false);

                self.currentPartTouch = 0;
                comman.stopAllEffect();
                comman.playEffect(res_sound.leg);
            } else if (cc.rectContainsPoint(self.spineAniBtn[1].getBoundingBox(), tp1) && self.currentPartTouch != 1) {
                self.stopWaitingAni();
                self.stopAllActions();
                self.runAction(cc.Sequence.create(cc.DelayTime.create(comman.GetAnimatonDuration(self.spineBoy, 'leg_right')), cc.callFunc(function() {
                    self.setIdelAnimation();
                }, self)));

                self.spineBoy.setToSetupPose();
                self.spineBoy.setAnimation(1, 'leg_right', false);

                self.currentPartTouch = 1;
                comman.stopAllEffect();
                comman.playEffect(res_sound.leg);
            } else if (cc.rectContainsPoint(self.spineAniBtn[2].getBoundingBox(), tp1) && self.currentPartTouch != 2) {
                self.stopWaitingAni();
                self.stopAllActions();
                self.runAction(cc.Sequence.create(cc.DelayTime.create(comman.GetAnimatonDuration(self.spineBoy, 'hand_left')), cc.callFunc(function() {
                    self.setIdelAnimation();
                }, self)));

                self.spineBoy.setToSetupPose();
                self.spineBoy.setAnimation(1, 'hand_left', false);

                self.currentPartTouch = 2;
                comman.stopAllEffect();
                comman.playEffect(res_sound.hand);
            } else if (cc.rectContainsPoint(self.spineAniBtn[3].getBoundingBox(), tp1) && self.currentPartTouch != 3) {
                self.stopWaitingAni();
                self.stopAllActions();
                self.runAction(cc.Sequence.create(cc.DelayTime.create(comman.GetAnimatonDuration(self.spineBoy, 'hand_right')), cc.callFunc(function() {
                    self.setIdelAnimation();
                }, self)));

                self.spineBoy.setToSetupPose();
                self.spineBoy.setAnimation(1, 'hand_right', false);

                self.currentPartTouch = 3;
                comman.stopAllEffect();
                comman.playEffect(res_sound.hand);
            } else if (cc.rectContainsPoint(self.spineAniBtn[4].getBoundingBox(), tp1) && self.currentPartTouch != 4) {
                self.stopWaitingAni();
                self.stopAllActions();
                self.runAction(cc.Sequence.create(cc.DelayTime.create(comman.GetAnimatonDuration(self.spineBoy, 'head')), cc.callFunc(function() {
                    self.setIdelAnimation();
                }, self)));

                self.spineBoy.setToSetupPose();
                self.spineBoy.setAnimation(1, 'head', false);

                self.currentPartTouch = 4;
                comman.stopAllEffect();
                comman.playEffect(res_sound.head);
            }
        }

        return true;
    },
    onTouchMoved: function(touch, event) {
        var tp = touch.getLocation();
        var self = event.getCurrentTarget();
        // self.Anna.setPosition(tp.x,tp.y);
        // console.log('setPosition(cc.p(' + tp.x.toFixed(0) + ','  + tp.y.toFixed(0)+'));');
    },
    onTouchEnded: function(touch, event) {
        var tp = touch.getLocation();
        var self = event.getCurrentTarget();
    },
    onNextScene: function() {
        comman.stopAllEffect();
        completedLevels[1] = false;
        completedLevels[2] = false;
        completedLevels[3] = false;
        completedLevels[4] = false;

        comman.NextScene = 2;
        cc.director.runScene(SplaceScene.scene());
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
    onMouseMove: function(event) {
        var tp = event.getLocation();
        var self = event.getCurrentTarget();

        if (cc.rectContainsPoint(self.btn_more.getBoundingBox(), tp) && self.btn_more.getScale() == 1.0 && self.btn_more.getNumberOfRunningActions() == 0) {
            self.prt_Sparkle.setPosition(self.btn_more.getPosition());
            self.prt_Sparkle.resetSystem();
            self.btn_more.setScale(1.1);
        } else if (self.btn_more.getScale() == 1.1 && !cc.rectContainsPoint(self.btn_more.getBoundingBox(), tp) && self.btn_more.getNumberOfRunningActions() == 0) {
            self.btn_more.setScale(1.0);
        } else if (cc.rectContainsPoint(self.btn_replay.getBoundingBox(), tp) && self.btn_replay.getScale() == 1.0 && self.btn_replay.getNumberOfRunningActions() == 0) {
            self.prt_Sparkle.setPosition(self.btn_replay.getPosition());
            self.prt_Sparkle.resetSystem();
            self.btn_replay.setScale(1.1);
        } else if (self.btn_replay.getScale() == 1.1 && !cc.rectContainsPoint(self.btn_replay.getBoundingBox(), tp) && self.btn_replay.getNumberOfRunningActions() == 0) {
            self.btn_replay.setScale(1.0);
        }
    },
    onMoreApp: function(sender) {
        
    },
    onRelatedGames: function(sender) {
    },
    onReplayButton: function(sender) {
        if (this.isTouchOn == false) {
            return;
        }
        if (sender.getNumberOfRunningActions() == 0) {
            sender.setEnabled(false);
            this.scheduleOnce(function() {
                this.onNextScene()
            }, 0.1, "onNextScene");
        }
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

        this.btn_more = cc.MenuItemImage.create(res_mainScene.btn_more, res_mainScene.btn_more, this.onMoreApp, this);
        this.btn_more.setScale(1.0);
        this.btn_more.setTag(101);
        this.btn_more.setPosition(cc.p(this.btn_more.getContentSize().width * 0.5, this.btn_more.getContentSize().height * -1.0));

        this.btn_replay = cc.MenuItemImage.create(res_mainScene.btn_replay, res_mainScene.btn_replay, this.onReplayButton, this);
        this.btn_replay.setScale(1.0);
        this.btn_replay.setPosition(cc.p(comman.winSize().width - this.btn_replay.getContentSize().width * 0.5, this.btn_replay.getContentSize().height * -1.0));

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

        var relatedTag = this.getRandomInt(0, 1);
        this.btn_relatedGames = cc.MenuItemImage.create(res_comman.logo_bg, res_comman.logo_bg, this.onRelatedGames, this);
        this.btn_relatedGames.setScale(1.0);
        this.btn_relatedGames.setTag(relatedTag);
        this.btn_relatedGames.setPosition(cc.p(comman.winSize().width * 0.5, this.btn_relatedGames.getContentSize().height * -1.0));

        this.relatedGames_Img = cc.Sprite.create(res_resource[0]);
        this.relatedGames_Img.setScaleX((this.btn_relatedGames.getContentSize().width - 10) / this.relatedGames_Img.getContentSize().width);
        this.relatedGames_Img.setScaleY((this.btn_relatedGames.getContentSize().height - 10) / this.relatedGames_Img.getContentSize().width);
        this.relatedGames_Img.setPosition(this.btn_relatedGames.getContentSize().width / 2, this.btn_relatedGames.getContentSize().height / 2);
        this.btn_relatedGames.addChild(this.relatedGames_Img);

        this.MainMenu = cc.Menu.create(this.btn_bb_icon, this.btn_more, this.btn_replay, this.btn_music, this.btn_relatedGames);
        this.MainMenu.setPosition(cc.p(0, 0));
        this.addChild(this.MainMenu, 10);
    },
    getRandomInt: function(min, max) {

        return Math.floor(Math.random() * (max - min + 1)) + min;
    }
});
GameOverScene.scene = function() {
    var scene = new cc.Scene();
    var layer = new GameOverScene();
    scene.addChild(layer);
    return scene;
}