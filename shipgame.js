const gameLayout = document.querySelector(".game-layout");
const sea = document.querySelector(".sea");
const ship = document.querySelector(".ship");
const islands = document.querySelectorAll(".island--1, .island--2");
const dangerwarning = document.querySelector(".dangerwarning");
const danger = document.querySelector(".danger")
const coin = document.querySelector(".coin");
const bigcoin = document.querySelector(".bigcoin")
const menu = document.querySelector(".menu");
const questsEl = document.querySelector(".quests")
const islandalert = document.querySelector(".islandalert")
const startBtn = document.getElementById("startBtn");
const resetBtn = document.getElementById("resetBtn");
const shipUpgradeBtn = document.getElementById("shipUpgradeBtn");
let questsListEl = document.getElementById("questsList");
let coinsCountEl = document.getElementById("coinsCount");
let shipUpgradeCostEl = document.getElementById("shipUpgradeCost");
let shipLevelEl = document.getElementById("shipLevel");
let shipSkin = document.getElementById("shipSkin");
let shipSkinName = document.getElementById("shipSkinName");
let speedAmount = document.getElementById("speedAmount");

const GameMode = {
  INTRO: "intro",        
  SAILING: "sailing",    
  DOCK_PROMPT: "dock",   
  ISLAND: "island",      
  DIALOG: "dialog",      
  FIGHT: "fight"        
};

let gameMode = GameMode.SAILING;

function setGameMode(nextMode) {
  if (gameMode === nextMode) return;

  gameMode = nextMode;
  updateModeVisuals();   
}

let quests = [
  {
    id: 1,
    title: "Собери 10 монет",
    type: "coins",
    target: 10,
    progress: 0,
    completed: false,
    reward: { coins: 5, speed: 0.5 }
  },
  {
    id: 2,
    title: "Посети Orange Island",
    type: "visit_orange",
    completed: false,
    reward: { coins: 10, speed: 0 }
  },
  {
    id: 3,
    title: "Посети Syrup Village",
    type: "visit_syrup",
    completed: false,
    reward: { coins: 10, speed: 0 }
  },
  {
  id: 4,
  title: "Выдержи 5 секунд в шторме",
  type: "storm_time",
  target: 5,
  progress: 0,
  completed: false,
  reward: { coins: 10, speed: 0.5 }
}];

function getQuestMeta(q) {
  if (q.type === "coins") {
    return {
      label: "COINS",
      icon: "🪙",
      badgeClass: "quest-badge--coins",
    };
  }

  if (q.type === "visit_orange" || q.type === "visit_syrup") {
    return {
      label: "ISLAND",
      icon: "🏝️",
      badgeClass: "quest-badge--island",
    };
  }

  if (q.type === "storm_time") {
    return {
      label: "STORM",
      icon: "🌩️",
      badgeClass: "quest-badge--storm",
    };
  }

  return {
    label: "QUEST",
    icon: "⭐",
    badgeClass: "quest-badge--default",
  };
}

let isMenuOpen = true;
let isQuestsClosed = false;

startBtn.addEventListener("click", () => {
  menu.classList.add("hidden");
  isMenuOpen = false;
  
  setGameMode(GameMode.SAILING);
  startIntroDialogue();
});

resetBtn.addEventListener("click", () => {
  localStorage.removeItem("shipGame")
  menu.classList.add("hidden");
  quests = [
  {
    id: 1,
    title: "Собери 10 монет",
    type: "coins",
    target: 10,
    progress: 0,
    completed: false,
    reward: { coins: 5, speed: 0.5 }
  },
  {
    id: 2,
    title: "Посети Orange Town",
    type: "visit_orange",
    completed: false,
    reward: { coins: 10, speed: 0 }
  },
  {
    id: 3,
    title: "Посети Syrup Village",
    type: "visit_syrup",
    completed: false,
    reward: { coins: 10, speed: 0 }
  },
  {
  id: 4,
  title: "Выдержи 5 секунд в шторме",
  type: "storm_time",
  target: 5,
  progress: 0,
  completed: false,
  reward: { coins: 10, speed: 0.5 }
}];

  x = 0;
  y = 0;
  ship.style.left = x + "px";
  ship.style.top = y + "px";
  coinsCount = 0;
  shipUpgradeCost = 5;
  shipLevel = 1;
  shipSpeedUpgrade = 1;
  shipWidth = 50;
  shipHeight = 50;
  shipSizeUpgrade = 0;
  orangeIslandVisited = false;
  syrupIslandVisited = false;
  isMenuOpen = false;
  isQuestsClosed = false;
  updateUI();
  saveGame();
  updateShipSize();
  updateShipSkin();
  renderQuests();
});

shipUpgradeBtn.addEventListener("click", () => {
  if(coinsCount >= shipUpgradeCost){
    coinsCount -= shipUpgradeCost;
    shipSpeedUpgrade += 0.5;
    shipLevel += 1;
    shipSizeUpgrade += 2;
    shipUpgradeCost += 2;
    updateUI()
    saveGame();
    updateShipSize();
    updateShipSkin();
  }
});

let coinsCount = 0;
let shipUpgradeCost = 5;
let shipLevel = 1;
let shipSpeedUpgrade = 1;

let orangeIslandVisited = false;
let syrupIslandVisited = false;

let shipWidth = 50;
let shipHeight = 50;
let shipSizeUpgrade = 0;
let lastTimestamp = 0;
let stormCoinTimer = 0;
let inDanger = false;
let x = 0;
let y = 0;
let currentWidth = shipWidth + shipSizeUpgrade;
let currentHeight = shipHeight + shipSizeUpgrade;

function renderQuests() {
  questsListEl.innerHTML = "";

  quests.forEach((q) => {
    const li = document.createElement("li");
    li.classList.add("quest-item");

    if (q.completed) {
      li.classList.add("completed");
    }

    const hasProgress = typeof q.target === "number";
    
    const meta = getQuestMeta(q);

    const header = document.createElement("div");
    header.className = "quest-header-row";

    const leftPart = document.createElement("div");
    leftPart.className = "quest-left";

    const iconEl = document.createElement("span");
    iconEl.className = "quest-icon";
    iconEl.textContent = meta.icon;

    const titleEl = document.createElement("div");
    titleEl.className = "quest-title";
    titleEl.textContent = q.title;

    leftPart.appendChild(iconEl);
    leftPart.appendChild(titleEl);

    const badgeEl = document.createElement("span");
    badgeEl.className = "quest-badge " + meta.badgeClass;
    badgeEl.textContent = meta.label;

    header.appendChild(leftPart);
    header.appendChild(badgeEl);
    li.appendChild(header);

    if (hasProgress && !q.completed) {
      const ratio = q.target ? Math.min(1, q.progress / q.target) : 0;
      const percent = Math.round(ratio * 100);
        
      const progressWrap = document.createElement("div");
      progressWrap.className = "quest-progress";

      const bar = document.createElement("div");
      bar.className = "quest-progress-bar";
      bar.style.width = percent + "%";

      const label = document.createElement("div");
      label.className = "quest-progress-label";

      if (q.type === "storm_time") {
        label.textContent = `${q.progress.toFixed(1)} / ${q.target} сек`;
      } else {
        label.textContent = `${q.progress} / ${q.target}`;
        }
        progressWrap.appendChild(bar);
        progressWrap.appendChild(label);
        li.appendChild(progressWrap);
    }

      if(q.reward && !q.completed){
      const rewards = [];
      if(q.reward.coins){ rewards.push(`${q.reward.coins} монет 🪙`) }
      if(q.reward.speed){ rewards.push(`+${q.reward.speed} к скорости 💨`) }

      if(rewards.length > 0){

      const rewardEl = document.createElement("div");
      rewardEl.className = "quest-reward"
      rewardEl.textContent = rewards.join(" ")
      
      li.appendChild(rewardEl)
    }
  }
    questsListEl.appendChild(li);
  });
}

function applyQuestsVisibility() {
  if (isQuestsClosed) {
    gameLayout.classList.add("quests-close");
  } else {
    gameLayout.classList.remove("quests-close");
  }
}

function completeQuest(q) {
  if (q.completed) return;
  q.completed = true;

  if (q.reward?.coins) {
    coinsCount += q.reward.coins;
    coinsCountEl.textContent = Math.floor(coinsCount);
    spawnFloatingText("+" + q.reward.coins, x - 5, y, "#facc15");
  }

  if (q.reward?.speed) {
    shipSpeedUpgrade += q.reward.speed;
    spawnFloatingText("+" + q.reward.speed, x + 5, y, "#22d3ee");
  }
  updateUI()
  saveGame();
}

function updateUI(){
    coinsCountEl.textContent = Math.floor(coinsCount);
    shipUpgradeCostEl.textContent = shipUpgradeCost;
    shipLevelEl.textContent = shipLevel;
}

function updateShipSkin() {
  if(shipLevel >= 15){
    ship.style.backgroundImage = "url('sunny.png')";
    shipSkin.style.backgroundImage = "url('sunny.png')";
    shipSkinName.textContent = "Sunny";
  }
  else if(shipLevel >= 7){
    ship.style.backgroundImage = "url('merry.png')";
    shipSkin.style.backgroundImage = "url('merry.png')";
    shipSkinName.textContent = "Merry";
  }
  else{
    ship.style.backgroundImage = "url('boat.png')";
    shipSkin.style.backgroundImage = "url('boat.png')";
    shipSkinName.textContent = "Boat";
  }
}

function updateShipSize() {
  currentWidth = shipWidth + shipSizeUpgrade;
  currentHeight = shipHeight + shipSizeUpgrade;
  ship.style.width = currentWidth + "px";
  ship.style.height = currentHeight + "px";
}

function spawnFloatingText(text, x, y, color) {
  const float = document.createElement("div");
  float.className = "float";
  float.textContent = text;

  float.style.left = x + "px";
  float.style.top = y + "px";

  if (color) {
    float.style.color = color;
  }

  sea.appendChild(float);
  setTimeout(() => float.remove(), 1000);
}

loadGame();
applyQuestsVisibility();
renderQuests();
updateUI()
updateShipSkin();
updateShipSize();

if (localStorage.getItem("shipGame")) {
  menu.classList.add("hidden");
  isMenuOpen = false;
}

function saveGame() {
  const data = {
    x,
    y,
    coinsCount,
    quests,
    shipUpgradeCost,
    shipLevel,
    shipSpeedUpgrade,
    shipSizeUpgrade,
    currentWidth,
    currentHeight,
    orangeIslandVisited,
    syrupIslandVisited,
    isQuestsClosed
  };
  localStorage.setItem("shipGame", JSON.stringify(data));
}

function loadGame() {
  const raw = localStorage.getItem("shipGame");
  if (!raw) return;
  const data = JSON.parse(raw);
  x = data.x;
  y = data.y;
  coinsCount = data.coinsCount;
  shipUpgradeCost = data.shipUpgradeCost;
  shipLevel = data.shipLevel;
  shipSpeedUpgrade = data.shipSpeedUpgrade
  shipSizeUpgrade = data.shipSizeUpgrade;
  currentWidth = data.currentWidth;
  currentHeight = data.currentHeight;
  orangeIslandVisited = data.orangeIslandVisited;
  syrupIslandVisited = data.syrupIslandVisited;
  isQuestsClosed = data.isQuestsClosed;

  if (data.quests) {
  quests.length = 0;
  data.quests.forEach(q => quests.push(q));
  }
  ship.style.left = x + "px";
  ship.style.top = y + "px";
  renderQuests();
  updateShipSize();
  updateUI();
}

function placeCoin(){
    let x, y;
    while (true) {
      x = Math.random() * (1300 - 30);
      y = Math.random() * (650 - 30);

    const inOrangeIsland = x > 400 && x < 560 && y > 400 && y < 500;
    const inSyrupIsland = x > 100 && x < 260 && y > 1100 && y < 1260;

    if (!inOrangeIsland && !inSyrupIsland) break;
  }

  coin.style.left = x + "px";
  coin.style.top = y + "px";
}

function placeBigCoin(){
    let x, y;
    while (true) {
      x = Math.random() * (1300 - 40);
      y = Math.random() * (650 - 40);

    const inOrangeIsland = x > 400 && x < 560 && y > 400 && y < 500;
    const inSyrupIsland = x > 100 && x < 260 && y > 1100 && y < 1260;

    if (!inOrangeIsland && !inSyrupIsland) break;
  }

  bigcoin.style.left = x + "px";
  bigcoin.style.top = y + "px";
}

function moveDangerZone(){
  let x, y;
  while (true) {
    x = Math.random() * (1300 - 150);
    y = Math.random() * (650 - 150);

    const inOrangeIsland = x > 200 && x < 360 && y > 400 && y < 500;
    const inSyrupIsland = x > 100 && x < 260 && y > 1100 && y < 1260;

    if (!inOrangeIsland && !inSyrupIsland) break;
  
  }  
  danger.style.left = x + "px";
  danger.style.top = y + "px";
}

const keys = {
  ArrowUp: false,
  ArrowDown: false,
  ArrowLeft: false,
  ArrowRight: false,
  Shift: false,
};

document.addEventListener("keydown", (event) => {
  if (event.key in keys) {
    keys[event.key] = true;
  }
  if (event.key === "Escape") {
    isMenuOpen = !isMenuOpen;
    menu.classList.toggle("hidden", !isMenuOpen);
  }
});

document.addEventListener("keyup", (event) => {
  if (event.key in keys) {
    keys[event.key] = false;
  }
   if (event.code === "KeyQ") {
    isQuestsClosed = !isQuestsClosed;
    applyQuestsVisibility();
    saveGame();
  }
});

setInterval(moveDangerZone, 15000);

moveDangerZone()
placeCoin()
placeBigCoin()

function gameLoop(timestamp) {
  
  if (!lastTimestamp) lastTimestamp = timestamp;
  const delta = (timestamp - lastTimestamp) / 1000; 
  lastTimestamp = timestamp;

  if (
    isMenuOpen ||
    gameMode === GameMode.INTRO ||
    gameMode === GameMode.DIALOG ||
    gameMode === GameMode.DOCK_PROMPT
  ) {

    requestAnimationFrame(gameLoop);
    return;

  }
  
  if (gameMode === GameMode.SAILING) {
  const shipCenterX = x + currentWidth / 2;
  const shipCenterY = y + currentHeight / 2;

  const coinX = parseInt(coin.style.left);
  const coinY = parseInt(coin.style.top);

  const bigCoinX = parseInt(bigcoin.style.left);
  const bigCoinY = parseInt(bigcoin.style.top);

  const dangerX = parseInt(danger.style.left);
  const dangerY = parseInt(danger.style.top);

  const nearCoin =
  shipCenterX > coinX - 15 && shipCenterX < coinX + currentWidth &&
  shipCenterY > coinY - 15 && shipCenterY < coinY + currentHeight;

if (nearCoin) {
  coinsCount += 1
  quests.forEach(q => {
    if (q.type === "coins" && !q.completed) {
      q.progress = Math.min(q.target, q.progress + 1);
      if (q.progress >= q.target) completeQuest(q);
    }
  });
  updateUI();
  renderQuests();
  placeCoin(); 
  saveGame();
  spawnFloatingText("+1", coinX, coinY, "#facc15");
}

const nearBigCoin =
  shipCenterX > bigCoinX - 20 && shipCenterX < bigCoinX + currentWidth &&
  shipCenterY > bigCoinY - 20 && shipCenterY < bigCoinY + currentHeight;

if (nearBigCoin) {
  coinsCount += 2;
  quests.forEach(q => {
    if (q.type === "coins" && !q.completed) {
      q.progress = Math.min(q.target, q.progress + 2);
      if (q.progress >= q.target) completeQuest(q);
    }
  });
  updateUI();
  renderQuests();
  placeBigCoin();
  saveGame();
  spawnFloatingText("+2", bigCoinX, bigCoinY, "#d14006");
}

  const nowInDanger =
    shipCenterX > dangerX && shipCenterX < dangerX + 150 &&
    shipCenterY > dangerY && shipCenterY < dangerY + 150;

  inDanger = nowInDanger; 
  
  let speed = 0 + shipSpeedUpgrade;
  if (keys.Shift) {
    speed += 1;
    speedAmount.textContent = speed;
  }

  else{
    speedAmount.textContent = shipSpeedUpgrade;
  }

  if (inDanger) {
    speed /= 10;
    speedAmount.textContent = speed.toFixed(2);
    stormCoinTimer += delta;
    while (stormCoinTimer >= 2 && coinsCount > 0) {
      coinsCount -= 1;
      stormCoinTimer -= 2;
      spawnFloatingText("-1", shipCenterX, shipCenterY - 20, "#f93c16ff"); // какой цвет хочешь
  }

  dangerwarning.textContent = "Вы в шторме! Опасность!";
    quests.forEach(q => {
      if (q.type === "storm_time" && !q.completed) {
        q.progress = Math.min(q.target, q.progress + delta);
      if (q.progress >= q.target) {
        completeQuest(q);
      }
    }
  });
  updateUI();
  renderQuests();
  saveGame();
  } 
  else{
    dangerwarning.textContent = "";
    stormCoinTimer = 0;
  }

  if (keys.ArrowUp) y -= speed;
  if (keys.ArrowDown) y += speed;
  if (keys.ArrowLeft) x -= speed;
  if (keys.ArrowRight) x += speed;

  let angle = 0;

  if (keys.ArrowUp) angle = 90;
  if (keys.ArrowDown) angle = -90;
  if (keys.ArrowLeft) angle = 0;
  ship.style.transform = `rotate(${angle}deg)`;
  
  if (keys.ArrowRight){
  angle = 180; 
  ship.style.transform = `rotate(${angle}deg) scaleY(-1)`;
  }
  const maxX = 1300 - currentWidth; 
  const maxY = 650 - currentHeight;  

  if (x < 0) x = 0;
  if (x > maxX) x = maxX;
  if (y < 0) y = 0;
  if (y > maxY) y = maxY;

  ship.style.left = x + "px";
  ship.style.top = y + "px";

  const inOrangeIslandX = shipCenterX > 200 && shipCenterX < 360;
  const inOrangeIslandY = shipCenterY > 400 && shipCenterY < 500;

  if (inOrangeIslandX && inOrangeIslandY && !orangeIslandVisited) {
    isMenuOpen = true;
    menu.classList.remove("hidden");
    orangeIslandVisited = true;
    startBtn.textContent = "Продолжить игру"
    islandalert.textContent = "Вы нашли остров! Хотите начать заново?"
    
    quests.forEach(q => {
    if (q.type === "visit_orange" && !q.completed) {
      completeQuest(q);
    }
  });
  updateUI();
  renderQuests();
  saveGame();
}


  const inSyrupIslandX = shipCenterX > 1100 && shipCenterX < 1260;
  const inSyrupIslandY = shipCenterY > 100 && shipCenterY < 200;

  if (inSyrupIslandX && inSyrupIslandY && !syrupIslandVisited) {
    isMenuOpen = true;
    menu.classList.remove("hidden");
    syrupIslandVisited = true;
    startBtn.textContent = "Продолжить игру"
    islandalert.textContent = "Вы нашли остров! Хотите начать заново?"

    quests.forEach(q => {
    if (q.type === "visit_syrup" && !q.completed) {
      completeQuest(q);
    }
  });
  updateUI();
  renderQuests();
  saveGame();
}
  }
    else if (gameMode === GameMode.ISLAND) {
  } 
    else if (gameMode === GameMode.FIGHT) {
  }

  requestAnimationFrame(gameLoop);
}

gameLoop();
