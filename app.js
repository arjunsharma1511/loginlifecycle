"use strict";

const $ = id => document.getElementById(id);
const storageKey = "pass-trace-progress-v1";
const fresh = () => ({ current: 0, missions: missions.map(() => ({ opened: [], passed: [], flag: false })) });
let progress = fresh();
try {
  const saved = JSON.parse(localStorage.getItem(storageKey) || "null");
  if (saved && Number.isInteger(saved.current) && saved.current >= 0 && saved.current < missions.length &&
      Array.isArray(saved.missions) && saved.missions.length === missions.length &&
      saved.missions.every(record => record && Array.isArray(record.opened) && Array.isArray(record.passed))) {
    progress = saved;
  }
} catch { /* Storage can be unavailable when running locally. */ }

function save() {
  try { localStorage.setItem(storageKey, JSON.stringify(progress)); }
  catch { /* The current tab remains playable without storage. */ }
}

function element(tag, parent, value, className) {
  const item = document.createElement(tag);
  if (value !== undefined) item.textContent = value;
  if (className) item.className = className;
  if (parent) parent.append(item);
  return item;
}

function button(parent, label, action, className) {
  const item = element("button", parent, label, className);
  item.type = "button";
  item.addEventListener("click", action);
  return item;
}

function hint(parent, message) {
  const details = element("details", parent);
  element("summary", details, "Show a hint");
  element("p", details, message);
}

function message(parent) {
  const item = element("div", parent, "", "feedback");
  item.setAttribute("role", "status");
  return (value, good = false) => {
    item.classList.toggle("good", good);
    item.textContent = value;
  };
}

function totalFlags() {
  return progress.missions.filter(record => record.flag).length;
}

function renderMap() {
  const count = totalFlags();
  $("status").textContent = count + " / 12 flags";
  $("progress").value = count;
  $("map").replaceChildren();
  missions.forEach((mission, index) => {
    const record = progress.missions[index];
    const available = index === 0 || progress.missions[index - 1].flag;
    const item = button($("map"), undefined, () => enter(index), "map-btn");
    item.disabled = !available;
    if (index === progress.current) item.setAttribute("aria-current", "step");
    element("span", item, record.flag ? "✓" : String(index + 1).padStart(2, "0"));
    element("strong", item, mission.title);
  });
}

function enter(index) {
  $("workspace").hidden = false;
  $("introActions").hidden = true;
  progress.current = index;
  save();
  renderMission();
  $("mission").focus({ preventScroll: true });
  window.scrollTo(0, 0);
}

function renderMission() {
  const index = progress.current;
  const mission = missions[index];
  const record = progress.missions[index];
  const panel = $("mission");
  panel.replaceChildren();
  $("eyebrow").textContent = "MISSION " + String(index + 1).padStart(2, "0") + " / " + mission.theme;
  $("title").textContent = mission.title;
  $("lede").textContent = mission.goal;
  $("heroIcon").textContent = mission.icon;
  $("heroLabel").textContent = mission.theme;
  $("route").replaceChildren(...mission.nodes.map(node => element("span", null, node)));
  renderMap();

  const guide = element("section", panel, undefined, "card");
  element("p", guide, "LEARN FIRST", "eyebrow");
  element("h2", guide, mission.title);
  element("p", guide, mission.lesson);
  element("p", guide, mission.goal, "goal");

  const tasks = element("div");
  const flagPanel = element("div");
  const note = element("p", null, "Open every console record to unlock the investigation checks.", "subtle");
  renderConsole(panel, mission, record, () => {
    note.hidden = true;
    if (!tasks.childElementCount) {
      renderTasks(tasks, flagPanel, mission, record);
    }
  });
  panel.append(note, tasks, flagPanel);

  if (record.opened.length === mission.probes.length) {
    note.hidden = true;
    renderTasks(tasks, flagPanel, mission, record);
  }
}

const encode = value => btoa(JSON.stringify(value)).replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
const jwtParts = [
  encode({ alg: "RS256", typ: "JWT" }),
  encode({ sub: "user-104", role: "student", iss: "https://login.training.example", aud: "orders-api" }),
  "SAMPLE_SIGNATURE"
];

function decode(part) {
  const json = atob(part.replace(/-/g, "+").replace(/_/g, "/"));
  return JSON.stringify(JSON.parse(json), null, 2);
}

function renderConsole(panel, mission, record, unlockTasks) {
  const card = element("section", panel, undefined, "card");
  element("p", card, "PRACTICE CONSOLE", "eyebrow");
  element("h2", card, "Inspect the records");
  const count = element("p", card, "");
  count.setAttribute("role", "status");
  if (mission.inspector) {
    const sample = element("div", card, undefined, "token");
    jwtParts.forEach((part, index) => element("span", sample, part + (index < 2 ? "." : "")));
  }
  const buttons = element("div", card, undefined, "probe-grid");
  const trace = element("div", card, undefined, "trace");
  const heading = element("div", trace, "AWAITING SELECTION", "trace-head");
  const terminal = element("pre", trace, "Open a record above. You can revisit each result.");
  terminal.setAttribute("aria-live", "polite");

  const controls = mission.probes.map(([label, output], index) => {
    const item = button(buttons, label, () => {
      if (!record.opened.includes(index)) record.opened.push(index);
      save();
      heading.textContent = label.toUpperCase();
      terminal.textContent = mission.inspector && index < 2
        ? output + "\n\n" + decode(jwtParts[index])
        : output;
      trace.classList.remove("reading");
      void trace.offsetWidth;
      trace.classList.add("reading");
      const route = $("route");
      route.classList.remove("transmitting");
      void route.offsetWidth;
      route.classList.add("transmitting");
      syncControls(index);
      if (record.opened.length === mission.probes.length) unlockTasks();
    });
    return item;
  });

  function syncControls(current) {
    count.textContent = record.opened.length + " of " + mission.probes.length + " records opened";
    controls.forEach((item, index) => {
      const seen = record.opened.includes(index);
      item.textContent = (seen ? "✓ " : "") + mission.probes[index][0];
      item.setAttribute("aria-pressed", String(index === current));
    });
  }
  syncControls(-1);
}

function renderTasks(container, flagPanel, mission, record) {
  mission.tasks.forEach(([type, prompt, options, solution, clue], index) => {
    const card = element("section", container, undefined, "card");
    element("p", card, type === "order" ? "ORDER THE STEPS" : "CHECK THE EVIDENCE", "eyebrow");
    element("h2", card, prompt);
    element("p", card, type === "order" ? "Select one item at a time, from first to last. Select an item again to remove it from the sequence." : solution.length > 1 ? "Select every supported answer, then check your selection." : "Choose the best answer and check your selection.");
    const choices = element("div", card, undefined, "choices");
    let selection = [];
    const sync = () => controls.forEach((control, optionIndex) => {
      const position = selection.indexOf(optionIndex);
      control.setAttribute("aria-pressed", String(position >= 0));
      control.textContent = (position < 0 ? "" : type === "order" ? String(position + 1) + ". " : "✓ ") + options[optionIndex];
    });
    const controls = options.map((option, optionIndex) => button(choices, option, () => {
      if (selection.includes(optionIndex)) selection = selection.filter(value => value !== optionIndex);
      else if (solution.length === 1) selection = [optionIndex];
      else selection.push(optionIndex);
      sync();
    }));
    const check = button(card, "Check answer", () => {
      const compare = type === "order" ? selection : selection.slice().sort((a, b) => a - b);
      const correct = compare.length === solution.length && compare.every((value, pos) => value === solution[pos]);
      if (!correct) return respond(clue);
      record.passed.push(index);
      save();
      markComplete();
      if (record.passed.length === mission.tasks.length) renderFlag(flagPanel, mission, record);
    }, "primary");
    hint(card, clue);
    const respond = message(card);

    function markComplete() {
      selection = solution.slice();
      sync();
      controls.forEach(control => { control.disabled = true; });
      check.disabled = true;
      check.textContent = "✓ Verified";
      respond("Evidence check passed. " + clue, true);
    }

    if (record.passed.includes(index)) markComplete();
    else sync();
  });
  if (record.passed.length === mission.tasks.length) renderFlag(flagPanel, mission, record);
}

function renderFlag(container, mission, record) {
  container.replaceChildren();
  const section = element("section", container, undefined, "card");
  element("p", section, "CTF FLAG", "eyebrow");
  element("h2", section, record.flag ? "Flag captured" : "Recover the evidence word");
  if (record.flag) {
    element("p", section, "FLAG{" + mission.flag[1] + "}", "flag-badge");
    const actions = element("div", section, undefined, "actions");
    if (progress.current < missions.length - 1) {
      button(actions, "Continue to the next mission →", () => enter(progress.current + 1), "primary");
    }
    if (totalFlags() === missions.length) {
      button(actions, "Open completion certificate →", renderCertificate, "primary");
    }
    return;
  }
  element("p", section, mission.flag[0] + " Type the word from the console. You can also enter it as FLAG{WORD}.");
  const form = element("form", section, undefined, "flag-form");
  const input = element("input", form);
  input.setAttribute("aria-label", "Evidence word");
  input.placeholder = "Enter the evidence word";
  input.autocomplete = "off";
  input.required = true;
  const submit = element("button", form, "Capture flag", "primary");
  submit.type = "submit";
  const respond = message(section);
  form.addEventListener("submit", event => {
    event.preventDefault();
    const value = input.value.trim().toUpperCase().replace(/^FLAG\{([^{}]+)\}$/, "$1");
    if (value !== mission.flag[1]) return respond(mission.flag[0] + " Reopen that record to check the spelling.");
    record.flag = true;
    save();
    renderMap();
    renderFlag(container, mission, record);
    container.querySelector("button").focus();
  });
}

function renderCertificate() {
  const section = element("section", null, undefined, "card certificate");
  element("p", section, "BLUEBIRD BOOKS TRAINING", "eyebrow");
  element("h2", section, "Certificate of Completion");
  element("p", section, "Pass Trace · The 10:03 Request");
  element("p", section, "12 evidence flags captured and 24 evidence checks completed.");
  const name = element("input", section);
  name.maxLength = 60;
  name.placeholder = "Your name";
  name.setAttribute("aria-label", "Name for the certificate");
  const printedName = element("h2", section, "");
  name.addEventListener("input", () => { printedName.textContent = name.value.trim(); });
  button(section, "Print or save as PDF", () => {
    printedName.textContent = name.value.trim() || "Student";
    window.print();
  }, "primary");
  button(section, "Review the investigation", renderMission);
  $("mission").replaceChildren(section);
  $("mission").focus();
}

$("start").addEventListener("click", () => enter(progress.current));
if (progress.missions.some(record => record.opened.length)) $("start").textContent = "Resume investigation ↗";
renderMap();

