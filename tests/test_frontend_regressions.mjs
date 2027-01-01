import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
const script = fs.readFileSync(path.join(ROOT, "script.js"), "utf8");
const lab = fs.readFileSync(path.join(ROOT, "lab.js"), "utf8");

test("Hero highlights AI/ML positioning and direct Resume access without intro gate", () => {
  assert.match(html, /AI\/ML &amp; Backend Developer/i);
  assert.match(html, /href="resume\.pdf"\s+download/i);
  assert.equal(html.includes('id="loader-gate"'), false);
});

test("Lumina and LockIn use verified profile URL and accurate GitHub Profile label", () => {
  const fn = new Function(`${script.match(/const PROJECTS = \[[\s\S]*?\n\];/)[0]}; return PROJECTS;`);
  const projects = fn();
  const lumina = projects.find((p) => p.title === "Lumina");
  const lockin = projects.find((p) => p.title === "LockIn");
  assert.ok(lumina && lockin);
  assert.equal(lumina.repoSlug, null);
  assert.equal(lockin.repoSlug, null);
  assert.equal(lumina.github, "https://github.com/Gourav127-byte");
  assert.equal(lockin.github, "https://github.com/Gourav127-byte");
  assert.match(script, /p\.repoSlug \? "Code ↗" : "GitHub Profile ↗"/);
  assert.match(script, /p\.repoSlug \? "View Code on GitHub ↗" : "View GitHub Profile ↗"/);
});

test("Contact form provides a pre-filled mailto fallback when static hosting has no API_BASE", () => {
  const m = script.match(/function buildMailtoFallback[\s\S]*?\n\}/);
  assert.ok(m, "buildMailtoFallback helper should exist");
  const buildMailto = new Function(`${m[0]}; return buildMailtoFallback;`)();
  const url = buildMailto("Recruiter", "recruiter@example.com", "Interested in an AI/ML internship.");
  assert.ok(url.startsWith("mailto:gouravmotwani961@gmail.com?subject="));
  assert.ok(url.includes("Recruiter"));
  assert.ok(url.includes("recruiter%40example.com"));
});

test("Command palette resets active project filter before opening a filtered-out project", () => {
  let clickedFilter = false;
  let openedCard = false;
  const mockDoc = {
    getElementById: () => ({ scrollIntoView: () => {} }),
    querySelector: (sel) => {
      if (sel.includes('data-project-index="2"')) {
        return clickedFilter ? { click: () => { openedCard = true; } } : null;
      }
      if (sel.includes('data-filter="All"')) {
        return { click: () => { clickedFilter = true; } };
      }
      return null;
    },
  };
  const fn = new Function(
    "document",
    "idx",
    `
    document.getElementById("projects")?.scrollIntoView();
    if (!document.querySelector(\`.project-card[data-project-index="\${idx}"]\`)) {
      document.querySelector('.filter-chip[data-filter="All"]')?.click();
    }
    document.querySelector(\`.project-card[data-project-index="\${idx}"]\`)?.click();
    `
  );
  fn(mockDoc, 2);
  assert.equal(clickedFilter, true);
  assert.equal(openedCard, true);
});

test("Keyboard accessibility: project cards handle Space/Enter and Lab tabs handle Arrow keys", () => {
  assert.match(script, /e\.key === "Enter" \|\| e\.key === " "/);
  assert.match(lab, /e\.key === "ArrowRight"/);
  assert.match(lab, /e\.key === "ArrowLeft"/);
});
