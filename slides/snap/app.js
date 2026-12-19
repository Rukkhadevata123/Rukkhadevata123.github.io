const $ = selector => document.querySelector(selector);
const slides = [...document.querySelectorAll(".slide")];
const panel = $("#panel");
const topics = $("#topics");
const script = $("#script");
const pad = n => String(n).padStart(2, "0");
let page = 0;

function fromHash() {
  const n = Number(location.hash.slice(1));
  return Number.isInteger(n) && n >= 1 && n <= slides.length ? n - 1 : 0;
}

function show(index, changeHash = true) {
  page = Math.max(0, Math.min(slides.length - 1, index));
  slides.forEach((slide, i) => {
    slide.hidden = page !== i;
    topics.children[i].setAttribute("aria-current", page === i ? "page" : "false");
  });
  const position = pad(page + 1) + " / " + pad(slides.length);
  $("#counter").textContent = position;
  $("#status").textContent = position + "　" + slides[page].dataset.title;
  $("#prev").disabled = page === 0;
  $("#next").disabled = page === slides.length - 1;
  document.documentElement.style.setProperty("--progress", 100 * (page + 1) / slides.length + "%");
  if (changeHash) history.replaceState(null, "", "#" + (page + 1));
  window.scrollTo(0, 0);
  if (panel.open && !script.hidden) showScript();
}

function showScript() {
  const slide = slides[page];
  $("#panelTitle").textContent = "讲稿　/　" + pad(page + 1);
  const title = document.createElement("h3");
  title.textContent = slide.dataset.title;
  const text = document.createElement("p");
  text.textContent = slide.querySelector("aside").textContent;
  script.replaceChildren(title, text);
  const link = slide.querySelector(".source a");
  if (link) script.append(link.cloneNode(true));
  panel.scrollTop = 0;
}

function openPanel(overview) {
  if (panel.open && topics.hidden !== overview) {
    panel.close();
    return;
  }
  topics.hidden = !overview;
  script.hidden = overview;
  if (overview) $("#panelTitle").textContent = "总览";
  else showScript();
  if (!panel.open) panel.showModal();
  if (overview) {
    topics.children[page].focus();
    topics.children[page].scrollIntoView({ block: "center" });
  } else {
    $("#close").focus();
  }
}

slides.forEach((slide, i) => {
  const button = document.createElement("button");
  const number = document.createElement("b");
  number.textContent = pad(i + 1);
  const section = document.createElement("span");
  section.textContent = slide.dataset.section;
  button.append(number, section, slide.dataset.title);
  button.addEventListener("click", () => {
    panel.close();
    show(i);
  });
  topics.append(button);
});

function applyTheme(dark) {
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  $("#theme").setAttribute("aria-pressed", String(dark));
}

function toggleTheme() {
  applyTheme(document.documentElement.dataset.theme !== "dark");
  try { localStorage.setItem("systems-theme", document.documentElement.dataset.theme); } catch {}
}

async function toggleFullscreen() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {
    $("#status").textContent = "此浏览器未允许全屏播放";
  }
}

$("#overview").onclick = () => openPanel(true);
$("#notes").onclick = () => openPanel(false);
$("#close").onclick = () => panel.close();
// Close the modal when clicking directly on its backdrop outside the content box.
panel.addEventListener("click", event => {
  if (event.target === panel) panel.close();
});
$("#prev").onclick = () => show(page - 1);
$("#next").onclick = () => show(page + 1);
$("#theme").onclick = toggleTheme;
$("#full").onclick = toggleFullscreen;
$("#full").hidden = !document.fullscreenEnabled;
document.addEventListener("fullscreenchange", () => {
  $("#full").setAttribute("aria-pressed", String(Boolean(document.fullscreenElement)));
});
window.addEventListener("hashchange", () => show(fromHash(), false));

document.addEventListener("keydown", event => {
  if (event.ctrlKey || event.altKey || event.metaKey || event.isComposing) return;
  const key = event.key.toLowerCase();
  if (key === "o" || key === "n") return openPanel(key === "o");
  if (panel.open && !topics.hidden) return;
  if (event.target.matches("input") && !panel.open && !["pagedown", "pageup"].includes(key)) return;
  if (key === " " && event.target.closest("button, a")) return;
  if (key === "t") return toggleTheme();
  if (key === "f" && !panel.open) return toggleFullscreen();
  if (["arrowright", "arrowdown", "pagedown", " "].includes(key)) show(page + 1);
  else if (["arrowleft", "arrowup", "pageup"].includes(key)) show(page - 1);
  else if (key === "home") show(0);
  else if (key === "end") show(slides.length - 1);
  else return;
  event.preventDefault();
});

let start;
$("#deck").addEventListener("touchstart", event => {
  start = event.touches.length === 1 && !event.target.closest("input, button, a, #curve")
    ? event.touches[0] : null;
}, { passive: true });
$("#deck").addEventListener("touchend", event => {
  if (!start) return;
  const end = event.changedTouches[0];
  const dx = end.clientX - start.clientX;
  const dy = end.clientY - start.clientY;
  if (Math.abs(dx) > Math.max(50, Math.abs(dy) * 1.5)) show(page + (dx < 0 ? 1 : -1));
  start = null;
}, { passive: true });

// Slide 6. This demonstration only changes the two failed entries.
function makeGrid(node) {
  for (let i = 0; i < 100; i++) node.append(document.createElement("i"));
  return [...node.children];
}

const photos = makeGrid($(".photo-grid"));
const errors = [...document.querySelectorAll(".files div:not(:first-child) dd")];
const reasons = errors.map(item => item.textContent);
const copyStatus = $("#copyStatus");
const assumption = copyStatus.textContent;
photos[41].className = "skipped";

function showRetry(done) {
  $(".photos").classList.toggle("retried", done);
  [77, 99].forEach((index, i) => {
    photos[index].classList.toggle("error", !done);
    errors[i].textContent = done ? "已补拷" : reasons[i];
  });
  $("#copied").textContent = done ? 99 : 97;
  $("#failed").textContent = done ? 0 : 2;
  copyStatus.textContent = done ? "99 张已复制。第 42 张仍由用户决定是否覆盖。" : assumption;
  $("#retry").textContent = done ? "重置示例" : "重试失败的 2 张";
}
showRetry(false);
$("#retry").onclick = () => showRetry(!$(".photos").classList.contains("retried"));

// Slide 7. Transform the pointer from CSS pixels into SVG coordinates.
const curve = $("#curve");
const handle = $("#handle");
const height = $("#height");
let x = 225;
function setPoint(y) {
  const point = x + " " + y;
  handle.setAttribute("transform", "translate(" + point + ")");
  $(".arc").setAttribute("d", "M36 230 Q" + point + " 404 199");
  $(".guide").setAttribute("d", "M36 230 L" + point + " 404 199");
  height.value = 270 - y;
  $("#point").value = "Q " + point;
}
height.oninput = () => setPoint(270 - Number(height.value));
handle.onpointerdown = event => {
  event.preventDefault();
  handle.setPointerCapture(event.pointerId);
};
handle.onpointermove = event => {
  if (!handle.hasPointerCapture(event.pointerId)) return;
  const p = new DOMPoint(event.clientX, event.clientY).matrixTransform(curve.getScreenCTM().inverse());
  x = Math.round(Math.max(24, Math.min(416, p.x)));
  setPoint(Math.round(Math.max(24, Math.min(246, p.y))));
};

// Slide 13. The underlying population and the nine incident reports stay fixed.
const people = makeGrid($("#everyone"));
const replies = makeGrid($("#comments"));
people.slice(0, 10).forEach(dot => dot.className = "incident");
replies.slice(0, 9).forEach(dot => dot.className = "incident");
const speakers = $("#speakers");
function updateShare() {
  const count = Number(speakers.value);
  const total = count + 9;
  replies.forEach((dot, i) => dot.classList.toggle("quiet", i >= total));
  $("#commentCount").textContent = "9 / " + total + " 条提到故障";
  $("#speakerCount").value = count + " 人";
  const percentage = Math.round(9000 / total) / 10 + "%";
  $("#share").value = percentage;
  speakers.setAttribute("aria-valuetext", count + " 人留言，故障反馈占 " + percentage);
}
speakers.oninput = updateShare;
updateShare();

document.querySelectorAll(".legend span").forEach((item, i) => {
  item.dataset.count = document.querySelectorAll(".bar i")[i].textContent;
});
const captureMode = new URLSearchParams(location.search).has("capture");
if (captureMode) document.documentElement.classList.add("capture");
try {
  const savedTheme = localStorage.getItem("systems-theme");
  const preferDark = !captureMode && matchMedia("(prefers-color-scheme: dark)").matches;
  applyTheme(savedTheme ? savedTheme === "dark" : preferDark);
} catch {}
show(fromHash(), false);
document.body.classList.add("playing");
