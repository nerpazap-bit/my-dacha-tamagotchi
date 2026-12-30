const WORLD_WIDTH = 1200;
const WORLD_HEIGHT = 675;

export function createGame(parent, onHint) {
  class YardScene extends Phaser.Scene {
    constructor() { super("yard"); this.activity = "sniff"; this.nextDecision = 0; this.targetX = 600; this.lastAction = 0; }

    create() {
      this.drawWorld();
      this.createDog();
      this.createBowls();
      try {
        const saved = JSON.parse(localStorage.getItem("my-dog-tamagotchi-save") || "null");
        if (saved && Number.isFinite(saved.x)) this.dog.x = Phaser.Math.Clamp(saved.x, 90, 1110);
        if (saved && Number.isFinite(saved.zoom)) this.cameras.main.setZoom(Phaser.Math.Clamp(saved.zoom, 0.75, 1.5));
      } catch { /* Ignore damaged or unavailable local saves. */ }
      this.time.addEvent({ delay: 2000, loop: true, callback: () => this.saveState() });
      this.cameras.main.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
      this.cameras.main.setZoom(1);
      this.input.on("wheel", (_p, _o, _dx, dy) => {
        this.cameras.main.setZoom(Phaser.Math.Clamp(this.cameras.main.zoom - dy * 0.001, 0.75, 1.5));
      });
      this.input.on("pointerdown", (p) => {
        if (p.event.target.closest?.("button")) return;
        const point = this.cameras.main.getWorldPoint(p.x, p.y);
        this.targetX = Phaser.Math.Clamp(point.x, 90, 1110);
        this.dog.setFlipX(this.targetX < this.dog.x);
      });
      this.game.events.on("player-action", this.handleAction, this);
      this.scheduleDecision();
      onHint("Она сама выбирает, чем заняться.");
      this.scale.on("resize", () => this.cameras.main.centerOn(WORLD_WIDTH / 2, WORLD_HEIGHT / 2));
    }

    drawWorld() {
      const g = this.add.graphics();
      g.fillGradientStyle(0x9bc98b,0x9bc98b,0x79ad78,0x79ad78,1); g.fillRect(0,0,WORLD_WIDTH,WORLD_HEIGHT);
      g.fillStyle(0x6e9b66,1); g.fillEllipse(590,510,1120,280);
      g.fillStyle(0x4f7f55,1); g.fillEllipse(190,575,300,115); g.fillEllipse(1010,565,320,120);
      g.fillStyle(0x456d4c,1); g.fillRect(0,0,WORLD_WIDTH,80);
      for(let x=0;x< WORLD_WIDTH;x+=70){g.fillStyle(0xd2bd86,1);g.fillRect(x,65,7,35);g.fillRect(x+28,65,7,35);}
      g.fillStyle(0xf1d28a,0.9); g.fillCircle(1040,135,45);
      g.fillStyle(0x47724c,1); for(let i=0;i<14;i++){const x=35+i*88;g.fillCircle(x,130+(i%3)*12,30);g.fillRect(x-8,130,16,110);}
      g.fillStyle(0x668e5e,1); g.fillRoundedRect(410,445,390,125,18);
      g.fillStyle(0x8dbb87,1); g.fillRoundedRect(430,455,350,100,14);
      g.fillStyle(0xe4d4a4,1);g.fillRoundedRect(70,465,150,18,8);
      g.fillStyle(0x8a6848,1);g.fillRoundedRect(70,480,150,80,8);
      g.fillStyle(0xb7d7a2,1); for(let i=0;i<70;i++){const x=(i*137)%WORLD_WIDTH,y=180+(i*71)%440;g.fillCircle(x,y,2+(i%3));}
      g.destroy();
    }

    createDog() {
      this.dog = this.add.container(600,420);
      const s = this.add.graphics();
      // Friendly placeholder pixel-art dog; replace with the supplied dog artwork later.
      s.fillStyle(0x3a2922,1); s.fillEllipse(-12,45,30,62); s.fillEllipse(45,45,30,62);
      s.fillStyle(0x6c4935,1); s.fillEllipse(15,12,112,90);
      s.fillStyle(0x4b3026,1); s.fillEllipse(-32,-5,36,68); s.fillEllipse(61,-5,36,68);
      s.fillStyle(0x8d6349,1); s.fillEllipse(18,-28,94,80);
      s.fillStyle(0x33231e,1); s.fillEllipse(-12,-58,30,45); s.fillEllipse(49,-58,30,45);
      s.fillStyle(0x9a7158,1); s.fillEllipse(18,-50,70,58);
      s.fillStyle(0xf3e4c9,1); s.fillEllipse(18,-30,42,30);
      s.fillStyle(0x201b18,1); s.fillCircle(0,-53,5); s.fillCircle(35,-53,5); s.fillEllipse(18,-35,9,6);
      s.fillStyle(0xf5e8d2,1);s.fillCircle(20,-32,2);
      this.dog.add(s);
      this.dog.setSize(115,130);
      this.dogShadow = this.add.ellipse(615,485,130,24,0x34543b,0.25);
      this.tweens.add({targets:this.dog, y:415, duration:950, yoyo:true, repeat:-1, ease:"Sine.easeInOut"});
    }

    createBowls() {
      this.add.ellipse(300,515,92,20,0x34543b,0.25);
      this.add.ellipse(300,505,82,36,0x9b6b49,1).setStrokeStyle(4,0x5b3c2b);
      this.add.ellipse(300,498,66,22,0xc9a17b,1);
      this.add.ellipse(300,496,52,13,0xe9d8ad,1);
      this.add.text(300,540,"ЕДА",{fontFamily:"Arial",fontSize:"13px",color:"#fff2d7",stroke:"#3a503b",strokeThickness:3}).setOrigin(.5);
      this.add.ellipse(910,515,92,20,0x34543b,0.25);
      this.add.ellipse(910,505,82,36,0x638da0,1).setStrokeStyle(4,0x355a6b);
      this.add.ellipse(910,498,66,22,0x8db7c6,1);
      this.add.ellipse(910,496,52,13,0xd8f2f2,1);
      this.add.text(910,540,"ВОДА",{fontFamily:"Arial",fontSize:"13px",color:"#fff2d7",stroke:"#3a503b",strokeThickness:3}).setOrigin(.5);
    }

    saveState() {
      try {
        localStorage.setItem("my-dog-tamagotchi-save", JSON.stringify({
          x: this.dog.x,
          zoom: this.cameras.main.zoom,
          savedAt: Date.now()
        }));
      } catch { /* The game remains playable if storage is unavailable. */ }
    }

    scheduleDecision() {
      this.nextDecision = this.time.now + Phaser.Math.Between(4500, 9000);
    }

    handleAction(action) {
      // Player actions are invitations, not commands: the dog may choose to ignore them.
      if (this.time.now - this.lastAction < 1200) return;
      this.lastAction = this.time.now;
      const ignores = Math.random() < 0.28;
      if (ignores) { onHint("Она занята своими делами и пока не реагирует."); return; }
      if (action === "call") { this.targetX = Phaser.Math.Between(520,760); onHint("Она услышала зов и посмотрела в твою сторону."); }
      if (action === "pet") { this.dog.setScale(1.04); this.time.delayedCall(250,()=>this.dog.setScale(1)); onHint("Она спокойно принимает ласку."); }
      if (action === "play") { this.activity="play"; this.targetX=Phaser.Math.Between(250,950); onHint("Немного игры!"); }
      if (action === "feed") { this.activity="eat"; this.targetX=300; onHint("Она подошла к полной миске."); }
    }

    update(time, delta) {
      if (time > this.nextDecision) {
        const choices = ["sniff","wander","rest","eat","drink","play"];
        this.activity = Phaser.Utils.Array.GetRandom(choices);
        this.targetX = this.activity==="eat"?300:this.activity==="drink"?910:Phaser.Math.Between(140,1060);
        this.scheduleDecision();
        const messages={sniff:"Она увлечённо изучает интересный запах.",wander:"Она неспешно прогуливается по двору.",rest:"Она устроилась отдохнуть.",eat:"Она решила перекусить.",drink:"Она подошла попить воды.",play:"Кажется, ей захотелось немного поиграть."};
        onHint(messages[this.activity]);
      }
      if (this.activity==="rest") return;
      const dx=this.targetX-this.dog.x;
      if(Math.abs(dx)>8){this.dog.x+=Math.sign(dx)*Math.min(Math.abs(dx),delta*0.055);this.dog.setFlipX(dx<0);}
      if(this.activity==="eat" && Math.abs(dx)<20){this.activity="sniff";}
      if(this.activity==="drink" && Math.abs(dx)<20){this.activity="sniff";}
      this.dogShadow.x=this.dog.x+15;
    }

    shutdown() { this.saveState(); this.game.events.off("player-action",this.handleAction,this); }
  }

  return new Phaser.Game({
    type: Phaser.AUTO,
    parent,
    width: WORLD_WIDTH,
    height: WORLD_HEIGHT,
    backgroundColor: "#8dbb87",
    pixelArt: true,
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    scene: YardScene
  });
}
