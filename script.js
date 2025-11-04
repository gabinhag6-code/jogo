const MUSIC_URL = "https://cdn.pixabay.com/download/audio/2022/03/15/audio_187a8f969a.mp3?filename=carnival-marchinha-10931.mp3";
const MUSIC_VOLUME = 0.5;
const perguntas = [
  {q:"Qual é o grupo funcional do álcool?", a:["–OH","–COOH","–NH₂"], c:0},
  {q:"Qual é o grupo funcional do ácido carboxílico?", a:["–OH","–COOH","–CHO"], c:1},
  {q:"O que se forma quando um álcool reage com um ácido carboxílico?", a:["Éster","Amida","Aldeído"], c:0},
  {q:"O etanol é um tipo de:", a:["Álcool","Ácido","Éster"], c:0},
  {q:"O ácido acético está presente em:", a:["Vinagre","Perfume","Açúcar"], c:0},
  {q:"Qual dos itens é exemplo de ácido carboxílico?", a:["Ácido acético","Etanol","Propanona"], c:0},
  {q:"Qual grupo confere sabor azedo às frutas?", a:["–COOH","–OH","–NH₂"], c:0}
];

let idx=0, score=0, timer=30, tid=null;
let cards={alcohol:0,acid:0,ester:0,water:0}; let player="",school="";
const qTot=perguntas.length;
const el=(id)=>document.getElementById(id);
const els={qTot:el("qTot"),qIdx:el("qIdx"),q:el("question"),a:el("answers"),msg:el("messageArea"),start:el("startBtn"),restart:el("restartBtn"),play:el("playBtn"),score:el("score"),time:el("timeLeft"),bar:el("timerBar"),pInput:el("playerInput"),sInput:el("schoolInput"),save:el("saveNames"),pName:el("playerNameDisplay"),sName:el("schoolName"),rank:el("rankList"),clear:el("clearRank"),cA:el("cAlc"),cAc:el("cAcid"),cE:el("cEster"),cW:el("cWater")};
els.qTot.textContent=qTot;
let audio=null;

async function setupAudio(){
  try{
    audio=new Audio(MUSIC_URL);
    audio.loop=true;
    audio.volume=MUSIC_VOLUME;
    // autoplay may be blocked; set play button text appropriately
    await audio.play().then(()=>els.play.textContent="⏸️ Parar marchinha").catch(()=>els.play.textContent="▶️ Tocar marchinha");
  }catch(e){
    els.play.textContent="▶️ Tocar marchinha";
  }
}
els.play.addEventListener("click",async()=>{
  if(!audio){await setupAudio();return;}
  if(audio.paused){await audio.play();els.play.textContent="⏸️ Parar marchinha";}else{audio.pause();els.play.textContent="▶️ Tocar marchinha";}
});

function renderAnswers(p){els.a.innerHTML="";p.a.forEach((alt,i)=>{const b=document.createElement("button");b.className="alt";b.textContent=`${["A","B","C"][i]} — ${alt}`;b.onclick=()=>handle(i);els.a.appendChild(b);});}

function start(){if(!player){alert("Salve o nome do jogador antes!");return;}idx=0;score=0;cards={alcohol:0,acid:0,ester:0,water:0};els.score.textContent=score;els.start.style.display="none";els.restart.style.display="inline-block";show();}

function show(){if(idx>=perguntas.length)return end();els.qIdx.textContent=idx+1;els.q.textContent=perguntas[idx].q;renderAnswers(perguntas[idx]);timer=30;els.time.textContent=timer;els.bar.style.width="100%";clearInterval(tid);tid=setInterval(()=>{timer--;els.time.textContent=timer;els.bar.style.width=(timer/30*100)+"%";if(timer<=0){clearInterval(tid);msg("⏰ Tempo esgotado! Pegue uma bala azeda.","#b00020");idx++;setTimeout(show,1200);}},1000);}

function msg(t,c){els.msg.style.color=c;els.msg.textContent=t;}
function handle(ch){clearInterval(tid);const c=perguntas[idx].c;if(ch===c){score+=10;els.score.textContent=score;["alcohol","acid","ester","water"][idx%4]&&cards[["alcohol","acid","ester","water"][idx%4]]++;msg("✅ Arrasou, folião químico! 🎉","#007a1f");}else msg("❌ Quase lá — continue sambando! 💃","#b00020");setTimeout(()=>{idx++;show();},1000);}

function end(){els.q.textContent=`Fim! Você fez ${score} pontos.`;els.a.innerHTML="";let m=score>=70?"✨ Você brilhou como um éster de carnaval! ✨":score>=40?"🎊 Continue sambando no conhecimento!":"😅 Continue praticando — você consegue!";els.msg.innerHTML=m;els.start.style.display="inline-block";salvarPontuacao();}

els.save.onclick=()=>{school=els.sInput.value.trim();player=els.pInput.value.trim();if(!player){alert("Digite o nome do jogador.");return;}els.sName.textContent=school||"—";els.pName.textContent=player;};

els.restart.onclick=()=>{if(confirm("Reiniciar?"))start();};

async function atualizarRanking(){
  try{
    const res = await fetch('/ranking');
    const data = await res.json();
    const list = els.rank;
    list.innerHTML = '';
    data.forEach(r=>{
      const li = document.createElement('li');
      li.textContent = `${r.jogador} (${r.escola||'—'}) — ${r.pontos} pts (${r.data})`;
      list.appendChild(li);
    });
  }catch(e){}
}

async function salvarPontuacao(){
  try{
    await fetch('/salvar_pontuacao', {
      method: 'POST',
      headers: {'Content-Type':'application/json'},
      body: JSON.stringify({ jogador: player, escola: school, pontos: score })
    });
    atualizarRanking();
  }catch(e){}
}

window.onload=()=>{setupAudio();atualizarRanking();};
