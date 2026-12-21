var canvas = document.getElementById("timelineCanvas");
var ctx = canvas.getContext("2d");

var stars = [];
for (var s = 0; s < 55; s++) {
  stars.push({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    r: Math.random() * 1.2 + 0.3,
    a: Math.random() * 0.5 + 0.15
  });
}

var mainTimeline = [];
function buildMainTimeline() {
  mainTimeline = [];
  var steps = 40;
  var midY = canvas.height / 2;
  for (var i = 0; i <= steps; i++) {
    var x = (canvas.width / steps) * i;
    var y = midY + Math.sin(i * 0.45) * 3 + (Math.random() - 0.5) * 2;
    mainTimeline.push({ x: x, y: y });
  }
}

var branches = [];

function drawEnergyLine(points, coreWidth, glowWidth, glowColor) {
  if (points.length < 2) return;

  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  for (var i = 1; i < points.length; i++) {
    ctx.lineTo(points[i].x, points[i].y);
  }
  ctx.strokeStyle = glowColor;
  ctx.lineWidth = glowWidth;
  ctx.shadowColor = glowColor;
  ctx.shadowBlur = 18;
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  for (var j = 1; j < points.length; j++) {
    ctx.lineTo(points[j].x, points[j].y);
  }
  ctx.strokeStyle = "#e8f4ff";
  ctx.lineWidth = coreWidth;
  ctx.shadowColor = "#99ccff";
  ctx.shadowBlur = 8;
  ctx.stroke();

  ctx.restore();
}

function drawTimeline() {
  ctx.fillStyle = "#03050c";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  for (var i = 0; i < stars.length; i++) {
    ctx.fillStyle = "rgba(190, 205, 255, " + stars[i].a + ")";
    ctx.beginPath();
    ctx.arc(stars[i].x, stars[i].y, stars[i].r, 0, Math.PI * 2);
    ctx.fill();
  }

  drawEnergyLine(mainTimeline, 2.2, 5.5, "#7888ff");

  for (var b = 0; b < branches.length; b++) {
    drawEnergyLine(
      branches[b].points,
      branches[b].coreWidth,
      branches[b].glowWidth,
      branches[b].color
    );
  }
}

function makeJaggedPath(startX, startY, dir, steps) {
  var pts = [{ x: startX, y: startY }];
  var cx = startX;
  var cy = startY;
  for (var i = 0; i < steps; i++) {
    cx += 6 + Math.random() * 11;
    cy += dir * (3 + Math.random() * 7) + (Math.random() - 0.5) * 9;
    if (cx > canvas.width - 4) cx = canvas.width - 4;
    if (cy < 6) cy = 6;
    if (cy > canvas.height - 6) cy = canvas.height - 6;
    pts.push({ x: cx, y: cy });
    if (cx >= canvas.width - 4 || cy <= 6 || cy >= canvas.height - 6) {
      break;
    }
  }
  return pts;
}

function addBranch() {
  var startPoint;
  var fromMain = branches.length === 0 || Math.random() < 0.55;

  if (fromMain) {
    var idx = Math.floor(Math.random() * (mainTimeline.length - 10)) + 4;
    startPoint = mainTimeline[idx];
  } else {
    var parent = branches[Math.floor(Math.random() * branches.length)];
    var pIdx = Math.floor(Math.random() * Math.max(1, parent.points.length - 3)) + 1;
    if (pIdx >= parent.points.length) {
      pIdx = parent.points.length - 1;
    }
    startPoint = parent.points[pIdx];
  }

  var dir = Math.random() < 0.5 ? -1 : 1;
  if (startPoint.y < 55) dir = 1;
  if (startPoint.y > canvas.height - 55) dir = -1;

  var steps = Math.floor(Math.random() * 12) + 12;
  var newPoints = makeJaggedPath(startPoint.x, startPoint.y, dir, steps);
  var colors = ["#6fa8ff", "#9b6bff", "#7b8cff", "#b07aff"];
  var chosenColor = colors[Math.floor(Math.random() * colors.length)];

  branches.push({
    points: newPoints,
    coreWidth: fromMain ? 1.5 : 1.0,
    glowWidth: fromMain ? 4.0 : 2.8,
    color: chosenColor
  });

  if (newPoints.length > 6) {
    var forkPoint = newPoints[Math.floor(newPoints.length / 2)];
    var subDir = Math.random() < 0.5 ? dir : -dir;
    var subPoints = makeJaggedPath(forkPoint.x, forkPoint.y, subDir, 6);
    branches.push({
      points: subPoints,
      coreWidth: 0.8,
      glowWidth: 2.2,
      color: chosenColor
    });
  }

  drawTimeline();
}

function resetTimeline() {
  branches = [];
  buildMainTimeline();
  drawTimeline();
}

buildMainTimeline();
drawTimeline();

var gameTimers = [];

function clearGameTimers() {
  for (var i = 0; i < gameTimers.length; i++) {
    clearTimeout(gameTimers[i]);
  }
  gameTimers = [];
}

function openGame() {
  var area = document.getElementById("gameArea");
  area.style.display = "block";
  resetGame();
}

function resetGame() {
  clearGameTimers();
  document.getElementById("choiceButtons").style.display = "block";
  document.getElementById("gameOutput").innerHTML = "";
  document.getElementById("playAgainBtn").style.display = "none";
}

function showLinesSequentially(lines) {
  clearGameTimers();
  document.getElementById("choiceButtons").style.display = "none";
  var output = document.getElementById("gameOutput");
  output.innerHTML = "";

  function showStep(index) {
    if (index > 0) {
      var arrow = document.createElement("div");
      arrow.className = "story-arrow";
      arrow.textContent = "↓";
      output.appendChild(arrow);
    }

    var lineEl = document.createElement("div");
    lineEl.className = "story-line";
    lineEl.textContent = lines[index];
    output.appendChild(lineEl);

    if (index + 1 < lines.length) {
      var t = setTimeout(function() {
        showStep(index + 1);
      }, 1000);
      gameTimers.push(t);
    } else {
      var endTimer = setTimeout(function() {
        document.getElementById("playAgainBtn").style.display = "inline-block";
      }, 600);
      gameTimers.push(endTimer);
    }
  }

  showStep(0);
}

function chooseStop() {
  showLinesSequentially([
    "The family survives.",
    "They eventually become kidnappers.",
    "They kidnap you.",
    "You never survived.",
    "See, the past is really confusing, isn't it?"
  ]);
}

function chooseNothing() {
  showLinesSequentially([
    "You watch quietly and change nothing.",
    "You return to the present safely. Maybe leaving the past alone is better."
  ]);
}
