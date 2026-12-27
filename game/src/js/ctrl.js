function mkCtl(go, dm, dck,thm) {
  //local controller
  const ctl = {
    go: go,
    dm: dm,
    init: function() {
      let df = document.importNode(document.querySelector('#Ctl_tem').content, true);
      this.el = df.querySelector('div.ctltop');
      this.crdsel = df.querySelector('div.crds');
      this.crdsel.setAttribute('aria-label', tth[thm].n + ' cards');
      this.el.classList.toggle('human', !!dm.human);
      df.querySelector('div.pname').innerHTML=tth[thm].n;
      this.el.classList.add("team" + go.team);
      document.getElementById('full').appendChild(this.el);
      this.deck = dck;
      this.drawCard();
      this.drawCard();
      this.drawCard();
      this.drawCard();
      this.drawCard();
      this.drawCard();
      this.drawCard();
    },
    kill: function() {
      this.el.remove();
    },
    drawCard: function() {
      this.addCard(this.deck.charAt(0));
      this.deck = this.deck.substring(1);
    },
    addCard: function(cc) {
      let cd = cds[cc];
      let df = document.importNode(document.querySelector('#Card_tem').content, true);
      let e = df.querySelector('.card');
      e.gameAction = cc;
      let n = df.querySelector('span.name');
      if (curves[cc]) {
        let p = df.querySelector('path');
        p.setAttribute('d', decodeCurve(curves[cc][1].curve));
        // Centre small spells and movement symbols in the same icon area.
        const bounds = {B: '-34 20 48 40', S: '-29 12 56 56', D: '-45 16 84 84', J: '-45 16 90 90'};
        if (bounds[cc]) df.querySelector('svg').setAttribute('viewBox', bounds[cc]);
      } else {
        // The tutor's oration has no combat sprite.
        const bubble = df.querySelector('path');
        bubble.setAttribute('class', 'speech');
        bubble.setAttribute('d', 'M-22 70Q-42 65 -41 41Q-40 16 1 16Q40 15 41 41Q42 69 4 72L-27 88Z M-19 44h2 M-1 44h2 M17 44h2');
      }
      n.innerHTML = cd.t;
      e.onclick = () => {
        if (dm.activeRes) {
          dm.activeRes(e);
        }
      }
      this.crdsel.appendChild(e);
    },
    req: function(responder) { //game asks you for a move
      this.setCs();
      if (this.cardOut) {
        this.cardOut.remove();
        this.drawCard();
        this.cardOut = null;
      }
      this.el.classList.add('active');
      let ops = Array.from(this.crdsel.children).slice(0, 4);
      if (dm.human) ops.forEach(card => card.disabled = false);
      dm.choose(ops, (e) => {
        if (!this.el.isConnected) return;
        ops.forEach(card => card.disabled = true);
        e.classList.add("used");
        this.cardOut = e;
        this.el.classList.remove('active');
        responder(e.gameAction);
        gs.hint();
      });
    },
    setCs: function() { //set variables for controls
      const health = Math.max(0, this.go.health);
      this.el.style.setProperty("--hth", health + '%');
      this.el.querySelector('.health').textContent = 'Health ' + health;
    }
  };
  ctl.init();
  return ctl;
}

function mkUserDm() {
  return {
    human: true,
    choose: function(ops, res) {
      this.activeRes = (e) => {
        this.activeRes = null;
        this.activeKey = null;
        res(e);
      }
      this.activeKey = (i) => {
        this.activeRes = null;
        this.activeKey = null;
        res(ops[i]);
      }
    },
    activeRes: null,
    activeKey: null,
  }
}

let MZt=[
  "Welcome, apprentice. Choose a card to move your mage.",
  "Good. Try moving forward, jumping or ducking.",
  "Stay on the platform. Fall off the back and you lose!",
  "Now try dodging my magic bolts!",
  "Cast a shield now to block a bolt next round.",
  "Try casting your own bolts to attack me.",

  "Move in close to give me less time to dodge.",
  "Blasts spread up and down at close range.",
  "Time your shields carefully to block a blast.",
  "Push your opponent off the platform to win.",
  "Come at me. Let’s see what you’ve learned!"
];

function mkMZDm(off) {
  let ai=0;
  return {
    choose: function(ops, res) {
      setTimeout(() => {
        if (!ops[0].isConnected) return;
        res(ops[0]);
        if (ops[0].gameAction=='1') {
          msg(MZt[ai+off],15000,"tut");
          ai+=1;
        }
      }, Math.random() * 200);
    },
  }
}
function mkAIDm(air, aif, ais, aia) {
  return {
    choose: function(ops, res) {
      setTimeout(() => {
        if (!ops[0].isConnected) return;
        res(this.think(ops, res));
      }, Math.random() * 600);
    },
    think: function(ops, res) {
      let list = ops.map(o => ({
        o: o,
        a: o.gameAction,
        sc: this.evalOp(o.gameAction)
      })).sort((a, b) => (b.sc - a.sc));
      console.log(list);
      return list[0].o;
    },
    evalOp: function(ga) {
      let sc = Math.random() * air; //we have some random thinking
      let p = this.go.pos;
      let v = this.go.vpos;
      let p2 = gs.p1.go.pos;
      let d = p - p2;

      switch (ga) {
        case 'F':
          sc += aif + (p > 700 ? 2 + 5 * ais : 0) + (p2 < 400 ? 3 * aif + 3 * aia : 0) +(d > 500 ? 3 * aif: 0) ;
          break;
        case 'B':
          sc += aia + (d > 350 ? aia : 0);
          sc -= this.countGOs('S', 300, v, v) * 5 + this.countGOs('S', 1000, v, v) * 2;
          break;
        case 'C':
          sc += (d < 300 ? aia * 2 + aif : 0) + (d < 250 ? aia * 5 + aif : 0);
          sc -= this.countGOs('S', 300, v, v) * 5;
          break;
        case 'J':
          sc += aif + this.countGOs('B', 500, 1, 2) * ais * 2 + this.countGOs('C', 300, 1, 1) * ais * 4;
          sc -= this.countGOs('B', 300, 4, 4) * ais * 2;
          break;
        case 'D':
          sc += aif + this.countGOs('B', 500, 2, 2) * ais * 2 + this.countGOs('C', 300, 4, 4) * ais * 4;
          sc -= this.countGOs('B', 300, 1, 1) * ais * 2;
          break;
        case 'S':
          sc += ais * 2 + this.countGOs('B', 800, v, v) * ais + this.countGOs('B', 500, v, v) * ais * 3 + this.countGOs('C', 400, v, v) * ais * 5;
          break;
      }
      return sc;
    },
    countGOs:function (ty,dist,vs,ve) {
      let c=0;
      gs.go.forEach(go=>{
        if (go.team) return; //not p2 side
        if (go.ty!=ty) return; //not the rigth kind
        if (dist<(this.go.pos-go.pos)) return;
        if (vs>go.vpos) return;
        if (ve<go.vpos) return;
        c+=1;
      })
      return c;
    },

    activeRes: null,
  }
}
