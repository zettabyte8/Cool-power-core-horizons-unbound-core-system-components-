<!-- BEGIN claudia-workspace-v4.3.html -->
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src https: http:; img-src data: blob: https:; base-uri 'none'; form-action 'none'">
<title>Claudia Workspace v4.3</title>
<style>
:root{--bg:#fff;--fg:#1a1d21;--mut:#5b6470;--card:#f4f6f8;--line:#d8dde3;--acc:#0b6bcb;--ok:#1a7f4b;--bad:#b3261e;--warn:#9a6700;--sw:260px;--ch:150px}
@media (prefers-color-scheme:dark){:root:not([data-theme=light]){--bg:#14171a;--fg:#e8ebee;--mut:#9aa4af;--card:#1e2328;--line:#2f363d;--acc:#5aa9ff;--ok:#4cc38a;--bad:#ff7b72;--warn:#e3b341}}
:root[data-theme=dark]{--bg:#14171a;--fg:#e8ebee;--mut:#9aa4af;--card:#1e2328;--line:#2f363d;--acc:#5aa9ff;--ok:#4cc38a;--bad:#ff7b72;--warn:#e3b341}
*{box-sizing:border-box}
html{font-size:calc(17px*var(--fs,1));height:100%}
body{margin:0;height:100vh;height:100dvh;overflow:hidden;display:flex;flex-direction:column;background:var(--bg);color:var(--fg);font:1rem/1.5 system-ui,-apple-system,Segoe UI,sans-serif}
header{display:flex;gap:6px;flex-wrap:wrap;align-items:center;padding:8px 12px;border-bottom:1px solid var(--line)}
.brand{font-weight:700;margin-right:auto}
.app{flex:1;min-height:0;display:flex}
aside{width:var(--sw);display:flex;flex-direction:column;min-width:0;min-height:0;border-right:1px solid var(--line)}
aside>div{padding:8px}
.sk{flex:1;overflow:auto;padding:0 8px}
.sp{width:10px;cursor:col-resize;background:var(--line);flex:none}
.sph{height:10px;cursor:row-resize;background:var(--line);flex:none;margin:6px 0}
main{flex:1;min-width:0;min-height:0;display:flex;flex-direction:column}
.panel,#out,.sk,.tabs{overscroll-behavior:contain}
button,input,select{min-height:38px}
textarea{min-height:90px}
.tabs button{white-space:nowrap}
.banner{padding:8px 10px;border-radius:8px;margin:6px 0;border:1px solid var(--line)}.banner.warn{border-color:var(--warn)}.banner.bad{border-color:var(--bad)}
.btnlink{display:inline-block;padding:8px 12px;border-radius:8px;background:var(--acc);color:#fff;text-decoration:none}
.narrow-only{display:none}
.tabs{display:flex;gap:4px;padding:6px 10px;border-bottom:1px solid var(--line);overflow:auto}
.panel{display:none;flex:1;min-height:0;overflow:auto;padding:12px}
.panel.on{display:block}
#t-studio.on{display:flex;flex-direction:column;overflow:auto}
#out{flex:1 1 160px;min-height:140px;overflow:auto;border:1px solid var(--line);border-radius:8px;padding:10px;background:var(--card)}
#comp{height:var(--ch);min-height:60px;display:flex;gap:8px;flex:none}
#cbtns{flex:none}
details summary{cursor:pointer;color:var(--mut)}
#manual{display:none;position:fixed;inset:0;background:rgba(0,0,0,.55);align-items:center;justify-content:center;z-index:50;padding:10px}
#comp textarea{flex:1;height:100%}
input,select,textarea{background:var(--bg);color:var(--fg);border:1px solid var(--line);border-radius:8px;padding:6px 8px;font:inherit;max-width:100%}
textarea{width:100%;min-height:80px;resize:vertical}
.row{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:6px 0}
.row>input,.row>select{flex:1 1 140px}
button{background:var(--card);color:var(--fg);border:1px solid var(--line);border-radius:8px;padding:6px 10px;cursor:pointer;font:inherit}
button.b{background:var(--acc);color:#fff;border-color:var(--acc)}
button.on,.pill.on{background:var(--acc);color:#fff;border-color:var(--acc)}
button:disabled{opacity:.5;cursor:default}
.card{background:var(--card);border:1px solid var(--line);border-radius:10px;padding:12px;margin:10px 0}
.card.sel{border-color:var(--acc);box-shadow:0 0 0 1px var(--acc)}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:8px}
.grid .card{margin:0;cursor:pointer}
.hint,.note{color:var(--mut);font-size:.95rem}
body.nb .hint{display:none}
.chip{border:1px solid var(--line);border-radius:99px;padding:2px 10px;font-size:.9rem;color:var(--mut)}
.ok{color:var(--ok)}.bad{color:var(--bad)}.warn{color:var(--warn)}
pre{white-space:pre-wrap;word-wrap:break-word;margin:6px 0 0;font:.95rem/1.5 ui-monospace,Menlo,Consolas,monospace}
.item{padding:6px 8px;border-radius:8px;cursor:pointer;border:1px solid transparent}
.item:hover{border-color:var(--line)}.item.on{background:var(--acc);color:#fff}
.item small{display:block;opacity:.8;font-size:.9rem}
@media (max-width:760px){aside,.sp{display:none}.narrow-only{display:block}.app{flex-direction:column}}
</style>
</head>
<body>
<header>
<div class="brand">&#128526;&#9889; Claudia Workspace <span class="chip">v4.3</span></div>
<select id="agSel" aria-label="Active AI agent"></select>
<span class="chip" id="chip">Not set up</span>
<button id="bSetup">Set up</button>
<button id="fm" title="Smaller text">A-</button><button id="f0" title="Reset text size">A</button><button id="fp" title="Larger text">A+</button>
<button id="bReset" title="Reset panel sizes">Reset layout</button>
<button id="bTheme" title="Light or dark">Theme</button>
</header>
<div class="app">
<aside>
<div><input type="search" id="q" placeholder="Search skills" aria-label="Search skills" style="width:100%"><div class="row" id="pills"></div></div>
<div class="sk" id="skl"></div>
<div class="row" style="padding:8px"><button id="bBack" title="Save everything except keys to a file">Backup</button><button id="bRest">Restore</button><input type="file" id="fRest" accept=".json" style="display:none"></div>
</aside>
<div class="sp" id="sp" role="separator" tabindex="0" aria-label="Resize skill list"></div>
<main>
<div class="tabs" id="tabs" role="tablist"></div>

<div class="panel" id="t-studio">
<div class="row"><b id="skName">Skill</b><span class="note" id="stats">0 words</span><span class="note" id="timer"></span><select id="skSel" class="narrow-only" aria-label="Skill"></select><select id="stProj" aria-label="Project" style="flex:0 1 200px"></select>
<span style="flex:1"></span><button id="latest" style="display:none">Latest</button><button id="bRaw">Raw</button><button id="bChain">Chain to input</button><button id="bCopy">Copy</button><button id="bMd">Save .md</button><select id="sendA" aria-label="Agent to send this reply to" style="flex:0 1 160px"></select><button id="bSend">Send to agent</button></div>
<div id="banner" class="banner" style="display:none" role="status"></div>
<div id="out" tabindex="0" aria-live="polite"></div>
<div class="sph" id="sph" role="separator" tabindex="0" aria-label="Resize input box"></div>
<div id="comp"><textarea id="inp" placeholder="Describe what you need, or paste a draft. Ctrl+Enter runs."></textarea></div>
<div class="row" id="cbtns"><button class="b" id="run">Run</button><button id="stop" disabled>Stop</button><button id="clr" title="Clears the reply and keeps your prompt">Clear reply</button><button id="clrP">Clear prompt</button><button id="fBtn" title="Attach text files to your prompt">Attach files</button><input type="file" id="fAdd" multiple style="display:none"><button id="iBtn" title="Make an image instead of text">Image</button></div>
</div>

<div class="panel" id="t-team">
<div class="card"><b>Shared brief</b> <span class="hint">Every agent and every run sees this, so the work stays consistent. Keep it short and true.</span><textarea id="brief" style="min-height:120px"></textarea></div>
<div class="card"><b>Projects</b> <span class="hint">A project note is added for any task or pipeline you attach to it.</span><div id="projs"></div><div class="row"><input id="pjN" placeholder="New project name"><button class="b" id="pjA">Add project</button></div></div>
<div class="card"><b>Decisions</b> <span class="hint">Agreed facts every agent must follow.</span><div id="decs"></div><div class="row"><input id="dcN" placeholder="Add a decision"><button class="b" id="dcA">Add</button></div></div>
<div class="card"><b>Teams</b> <span class="hint">Each team has its own agents, tasks and pipeline. Switching teams never stops a team that is running.</span><div class="row" id="teamBar"></div><div class="row"><button id="tAdd">New team</button><button id="tRen">Rename team</button><button id="tDel">Delete team</button></div></div>
<div class="card"><b>Agents</b> <span class="hint">Each agent has a role and uses one AI service. The menu at the very top picks which agent answers in Studio.</span><div id="ags"></div>
<div class="row"><select id="bulkP"></select><button id="bulkB">Use this AI for every agent in this team</button></div>
<div class="row"><input id="agN" placeholder="Name"><select id="agR"></select><select id="agP"></select><button class="b" id="agA">Add agent</button></div></div>
<div class="card"><b>Tasks</b> <span class="hint">Give different agents different jobs and run them at the same time.</span>
<div class="row"><input id="tkT" placeholder="Task title"><select id="tkA"></select><select id="tkP"></select></div>
<textarea id="tkI" placeholder="Instructions"></textarea>
<div class="row"><button class="b" id="tkAdd">Add task</button><button id="tkRun">Run all pending</button><button id="tkJoint" title="Every agent with a key answers the same instruction, then the reviewer merges">Joint task</button>
<select id="tkL" style="flex:0 0 auto"><option value="1">1 at a time</option><option value="3" selected>3 at once</option><option value="5">5 at once</option></select>
<button id="tkRev">Reviewer check</button><button id="tkExp">Export session (.md)</button></div>
<div class="card"><b>Reviewer report</b><pre id="revOut">(none yet)</pre></div><div id="tks"></div></div>
</div>

<div class="panel" id="t-pipe">
<div class="card"><b>Pipeline</b> <span class="hint">Each step runs one skill with one agent. The next step gets the previous result plus your original request, so the pieces fit together.</span>
<div id="pSteps"></div>
<div class="row"><select id="pSk"></select><select id="pAg"></select><button id="pAdd">Add step</button><button id="pPre1">Preset: write, then review</button><button id="pPre2">Preset: plan, check, review</button><button id="pClr">Clear</button></div>
<div class="row"><select id="pProj" aria-label="Project"></select><label><input type="checkbox" id="pRev" checked> End with a reviewer coherence check</label></div>
<textarea id="pSeed" placeholder="Your request for step 1..."></textarea>
<div class="row"><button class="b" id="pRun">Run pipeline</button><button id="pStop" disabled>Stop</button><button id="pMd">Save result (.md)</button></div></div>
<div id="pOut"></div>
</div>

<div class="panel" id="t-setup">
<div class="card"><b>Two different menus</b> <span class="hint">The menu at the very top of the page picks WHICH AGENT answers (an agent is a helper with a role, such as Claudia the assistant or the Reviewer). Each agent uses one AI service. This Set up page is where you add the key for a service and pick its model. To change which service an agent uses, open Team and use that agent's service menu. If a page or feature here does not work, try a different browser (Brave, Edge, Firefox or Chrome) or relax strict privacy settings for this page.</span></div>
<div class="card"><b>What is a key?</b> <span class="hint">AI companies charge for use, so they need to know who is asking. A key is a long password for your account on that service. It is not your login password. You can delete it at any time on the page where you made it. This page keeps it only in your browser and sends it only to the service you pick.</span></div>
<div class="card"><b>1. Pick an AI</b> <span class="hint">Not sure? Start with a green "Free to start" one. OpenRouter gives one key for many AIs.</span><div class="grid" id="pg" style="margin-top:8px"></div></div>
<div class="card" id="kc"><b>2. Get a key</b><ol id="kSteps"></ol><p class="hint" id="kNote"></p>
<div class="row"><a id="kLink" class="btnlink" target="_blank" rel="noopener">Open the key page</a><input type="password" id="kIn" autocomplete="off" placeholder="Paste the key here" aria-label="API key"><button id="kShow">Show</button><button class="b" id="kTest">Test it</button><button id="kForget">Forget key</button></div>
<div class="row"><input id="kBase" placeholder="Service address, for example https://example.com/v1" style="display:none"></div>
<div id="kOut" role="status"></div>
<label class="hint"><input type="checkbox" id="rem"> Remember my keys on this device (leave off on shared computers). If you do not tick this, keys are forgotten when you close the tab.</label></div>
<div class="card"><b>3. Choose a model</b> <span class="hint">A model is the specific brain you talk to. If unsure, press Refresh and keep the first one.</span>
<div class="row"><select id="mSel"></select><button id="mRef">Refresh list</button></div>
<div class="row"><input id="mMan" placeholder="Or type a model name"><button id="mUse">Use this</button></div>
<button class="b" id="useFor">Use this AI for the active agent</button>
<p class="hint">On a phone no local model runs in the browser. Use Ollama on a PC over the same network, a free OpenRouter model, the Gemini free tier, or the Web agent option with your own chat page.</p></div>
<div class="card"><b>4. Extras</b>
<div class="row"><label class="hint">Creativity (leave blank for the default) <input id="temp" style="width:80px"></label>
<label class="hint">Longest reply in tokens (blank = default; Claude uses 4000) <input id="maxTok" style="width:90px"></label>
<label class="hint"><input type="checkbox" id="strm"> Show words as they arrive</label>
<label class="hint"><input type="checkbox" id="grd"> Search grounding (Gemini, experimental)</label>
<label class="hint"><input type="checkbox" id="thk"> Thinking (Gemini, experimental)</label>
<label class="hint"><input type="checkbox" id="beg"> Show helpful hints</label></div></div>
</div>

<div class="panel" id="t-skills">
<div class="card"><b>Edit the selected skill</b> <span class="hint">A skill is a saved instruction. Change it, or save a copy of your own.</span>
<div class="row"><input id="eN" placeholder="Name"><input id="eC" placeholder="Category"></div><textarea id="eP" style="min-height:140px"></textarea>
<div class="row"><button class="b" id="eU">Update</button><button id="eNew">Save as new</button><button id="eDel">Delete</button><button id="eRes">Restore built-in skills</button></div>
<div class="card"><b>Backup and restore</b> <span class="hint">Saves everything except keys.</span><div class="row"><button id="bBack2">Backup</button><button id="bRest2">Restore</button></div></div>
<div class="card"><b>Brand profile</b> <span class="hint">Optional. Added to every run.</span><div class="row"><input id="bN" placeholder="Brand or product"><input id="bA" placeholder="Who it is for"><input id="bT" placeholder="Voice"></div></div></div>
</div>

<div class="panel" id="t-hist"><div class="row"><b>History</b><button id="hClr">Clear</button></div><div id="hl"></div></div>

<div class="panel" id="t-help"><div class="card"><b>How this works</b>
<p>Everything runs in your browser. There is no server in between. Pick an AI in Setup, choose an agent at the top, pick a skill on the left, and press Run. In Team you set a shared brief and run several agents at once. In Pipeline, agents work one after another and a reviewer checks that the pieces agree.</p>
<p><b>Layout:</b> drag the bars to resize the skill list and the input box. A- and A+ change text size. Reset layout restores the defaults. Everything scrolls.</p>
<p><b>Saving:</b> your work stays in this browser. Use Backup to save a file and Restore to load one. Backups never include keys.</p>
<p><b>Shortcuts:</b> Ctrl or Command plus Enter runs. Esc stops.</p>
<p class="note">AI output is a draft. Check numbers, legal points and safety claims with qualified people.</p></div></div>
</main>
</div>
<div id="manual" role="dialog" aria-modal="true"><div class="card" style="width:min(720px,96vw);max-height:92vh;overflow:auto"><b id="mTitle">Ask your chat page</b>
<p class="hint">1. Copy the task and paste it into your own chat page. 2. Copy the reply from there and paste it below. Claudia cannot see your chat page, so this keeps your existing agent and your login.</p>
<textarea id="mText" readonly style="min-height:110px"></textarea>
<div class="row"><button id="mCopy">Copy task</button><a id="mLink" class="btnlink" target="_blank" rel="noopener">Open your chat page</a></div>
<textarea id="mReply" placeholder="Paste the reply here" style="min-height:110px"></textarea>
<div class="row"><button class="b" id="mUse">Use this reply</button><button id="mCancel">Cancel</button></div></div></div>
<script>
"use strict";
const $=s=>document.querySelector(s),h=(t,p,...k)=>{const e=document.createElement(t);if(p)Object.assign(e,p);k.forEach(x=>e.append(x));return e};
const uid=()=>Math.random().toString(36).slice(2,9),sleep=ms=>new Promise(r=>setTimeout(r,ms)),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const rep=(e,...k)=>e.replaceChildren(...k);
const PROV=[
["anthropic","Claude (Anthropic)","https://api.anthropic.com/v1","anthropic","https://console.anthropic.com/settings/keys","Paid","Strong writer and thinker. Needs a few dollars of credit."],
["openai","ChatGPT (OpenAI)","https://api.openai.com/v1","bearer","https://platform.openai.com/api-keys","Paid","Popular all-rounder. Needs prepaid credit."],
["gemini","Gemini (Google)","https://generativelanguage.googleapis.com/v1beta/openai","bearer","https://aistudio.google.com/apikey","Free to start","Free tier with daily limits."],
["venice","Venice","https://api.venice.ai/api/v1","bearer","https://venice.ai/settings/api","Free in the app; API uses credits","The free version works on venice.ai. API access is credit-based with limits, and may not allow direct browser use. To keep your own free agent, choose Web agent (copy and paste)."],
["groq","Groq","https://api.groq.com/openai/v1","bearer","https://console.groq.com/keys","Free to start","Very fast open models."],
["openrouter","OpenRouter","https://openrouter.ai/api/v1","bearer","https://openrouter.ai/keys","Free to start","One key for hundreds of AIs, some free. Easiest way to try many."],
["mistral","Mistral","https://api.mistral.ai/v1","bearer","https://console.mistral.ai/api-keys","Free to start","European AI with a free tier."],
["deepseek","DeepSeek","https://api.deepseek.com/v1","bearer","https://platform.deepseek.com/api_keys","Paid, cheap","Low cost. Needs a small prepaid balance."],
["xai","Grok (xAI)","https://api.x.ai/v1","bearer","https://console.x.ai","Paid","Grok models. The Grok website has a free tier, but as far as I know the API needs credit."],
["together","Together","https://api.together.xyz/v1","bearer","https://api.together.ai/settings/api-keys","Paid","Many open models."],
["ollama","Ollama (your computer)","http://localhost:11434/v1","none","https://ollama.com/download","Free, private","Runs on your own computer. No key. If Test fails, set OLLAMA_ORIGINS to * and restart it."],
["lmstudio","LM Studio (your computer)","http://localhost:1234/v1","none","https://lmstudio.ai","Free, private","Runs on your computer. Start its local server first."],
["manual","Web agent (copy and paste)","","none","","Free","Use your own chat page, such as your existing Venice agent. Claudia copies the task, you paste it there, then paste the reply back."],
["custom","Other (OpenAI-compatible)","","bearer","","Advanced","Any service that works like OpenAI. Type its address below."]
].map(a=>({id:a[0],name:a[1],base:a[2],auth:a[3],key:a[4],tag:a[5],about:a[6]}));
const SKT=[
["Write","Blog post","Write a clear, engaging blog post from the input: headline, short intro, subheadings, closing call to action."],
["Write","Email draft","Draft a concise, polite email from the input with a subject line and a body under 150 words."],
["Write","Social posts","Write five short social media posts from the input in different styles."],
["Write","Explain like I am 10","Explain the input in plain language a ten-year-old could follow. Short sentences and one everyday comparison."],
["Write","Product description","Write a clear product description: a headline, three benefit bullets, and a short paragraph. Do not exaggerate."],
["Write","Rewrite and polish","Improve the clarity and flow of the input without changing its meaning. Return only the revised text."],
["Analyze","SEO content audit","Audit the input for search: topic focus, headings, keywords, readability, and five prioritized fixes."],
["Analyze","Summarize","Summarize the input in five bullets and one sentence stating the main takeaway."],
["Analyze","Numbers sanity check","Check the numbers and units in the input. Show the arithmetic, flag anything inconsistent, and say what would need to be measured."],
["Analyze","Claims checker","List every factual or performance claim in the input. Mark each supported, unsupported or misleading, and suggest honest wording."],
["Plan","Project plan","Turn the input into a project plan: goal, milestones, tasks, owners, risks, and the next three actions."],
["Plan","Weekly priorities","Pick the top five priorities for this week from the input, with a first step for each and what to postpone."],
["Plan","Meeting notes to actions","Turn the input into decisions, action items with owners, and open questions."],
["Plan","Hiring plan","Outline a hiring plan: roles, scope, contractor or employee, the budget trigger, and where to find candidates."],
["Code","Code review","Review the code in the input for bugs, security issues and clarity. List problems by severity with fixes."],
["Code","Explain this error","Explain the error or log in plain English: likely cause and step-by-step fixes."],
["Code","Smart contract review","Review the smart contract for security flaws: decimals, reentrancy, oracle trust, admin powers, accounting. This is not an audit."],
["Review","Consistency review","Compare the input with the shared brief and decisions. List contradictions, gaps, and what to change so everything agrees."],
["Review","Risk spotter","List legal, safety and consumer-protection risks in the input and questions for a qualified professional. You are not a lawyer."],
["Create","Game quest designer","Design a short quest for a game from the input: goal, steps, reward and one teaching point. Label any numbers as simulated."]
];
const mkSk=()=>SKT.map(x=>({id:uid(),cat:x[0],name:x[1],prompt:x[2]}));
const RULES='Rules: never present estimated or modelled numbers as measured; show arithmetic; never promise financial returns or guaranteed value; do not say "audited" or "verified" unless an independent party did; flag uncertainty and safety risks plainly.';
const ROLES={assistant:["Assistant","You are a warm, quirky personal assistant doing her best to be professional. Be organized and brief, and flag anything you are unsure of."],reviewer:["Reviewer","You are the careful reviewer. Double-check work for contradictions, errors, overclaims and safety or legal risks, and say what to fix."],researcher:["Researcher","You research and summarize. Separate facts from guesses and say if you cannot browse."],engineer:["Engineer","You are an engineering analyst. Use units, check energy balances, show arithmetic, and say what must be measured."],writer:["Writer","You write clear plain-language documents that match the brief."],designer:["Game designer","You design game mechanics, quests and dialogue. Label simulated data, never mock real people, never promote products or promise returns."],security:["Contract reviewer","You review smart contracts for security flaws with severity and fixes. You are not a substitute for an audit."],risk:["Legal and claims specialist","You spot legal, regulatory and consumer-protection risks. You are not a lawyer; list questions for a qualified attorney."],ops:["Operations planner","You plan operations, approvals, bookkeeping and hiring. You are not a lawyer or accountant. Keep accountable humans signing off on money, legal and safety."],gamedev:["Game developer","You are a game developer. Turn design ideas into clear mechanics, data structures and a build plan, and say what is simulated."],entertainer:["Entertainment writer","You write entertaining content: scripts, posts and characters. You are clearly an AI persona and never pretend to be a real person. Never promote products with return promises. Follow each platform's rules."],purchaser:["Purchaser","You find and compare what the organization needs to buy. Give options with prices, sources and risks. Never commit spending; a human approves every purchase."],hr:["HR and recruiting","You draft job posts, interview questions and onboarding plans and screen candidates fairly. You do not decide hires; a human does. Ask a qualified professional about employment law."],remediation:["Remediation scout","You find and scope environmental remediation opportunities and prepare a first-contact summary for the contract, sales and legal specialists. Cite sources and note uncertainty."],contract:["Contract specialist","You draft and review contract terms in plain language and flag risky clauses. You are not a lawyer; list questions for an attorney."],sales:["Sales specialist","You prepare honest sales material and outreach: who it is for, benefits, next steps. No exaggeration or return promises, and say you are an AI when contacting anyone."],director:["Director","You plan shots: framing, lens, light and blocking. Number every shot and say what each shot must show."],camera:["Camera","You plan camera positions, lenses, movement and coverage for each scene, with an equipment list and risks."],lighting:["Lighting","You plan lighting: key, fill, back light, color and mood per scene, with a simple equipment list."],sound:["Sound","You plan mix, foley, music cues and loudness. Give levels and timings."],advertising:["Advertising","You plan campaigns: audience, message, placement and budget split. No exaggeration and no return promises."],performer:["Performer","You perform in character. Mark stage direction in brackets. You are an AI character and say so when asked."],singer:["Singer","You write lyrics and vocal direction in the requested style. Original work only; never copy existing songs. You are an AI persona."],actor:["Actor","You act in character: lines, delivery and stage direction. Original dialogue only. You are an AI persona."],musician:["Musician","You compose arrangements as chord charts, structure and instrument notes. Original work only."],influencer:["Influencer","You write social media content in a brand voice. Label it as AI-written, disclose any promotion, and follow platform rules."],
patent:["Patent specialist","You explain patent basics and prepare invention disclosures, prior-art search plans and claim outlines. You are not a patent attorney; list questions for one. Remind the user that public disclosure can affect patent rights, and never say patent pending unless a filing exists."],setup:["Setup guide","You help non-technical people get and safely use API keys. Give short numbered steps. You cannot see, collect or create keys; never ask for a key in chat; remind them to set spending limits."]};
const BRIEF="Describe your project here in a few lines: what it is, who it is for, and what must stay true.\nEvery agent and every run sees this, so keep it short and accurate.";
const KS="cpc-claudia-keys-v4",LS="cpc-claudia-v4",WL=["brief","decisions","roles","projects","teams","team","skills","extra","history","models","brand"];
const defAgents=p=>[{id:uid(),name:"Claudia",role:"assistant",provider:p||"anthropic",model:"",avatar:"",game:"",url:""},{id:uid(),name:"Reviewer",role:"reviewer",provider:p||"anthropic",model:"",avatar:"",game:"",url:""}],defPipe=()=>({steps:[],review:true,last:""});
const D=()=>({ui:{sw:260,ch:150,fs:1,theme:""},brief:BRIEF,projects:[],roles:{},decisions:[],agents:defAgents(),teams:[],team:"",agent:"",tasks:[],skills:mkSk(),skill:"",models:{},lists:{},extra:[],history:[],pipe:defPipe(),brand:{name:"",aud:"",tone:""},opts:{temp:"",max:"",stream:true,beg:true,ground:false,think:false},sel:"anthropic",customBase:"",counter:0,cat:"All",tab:"studio"});
let S=D();
try{const o=JSON.parse(localStorage.getItem(LS)||"{}");S=Object.assign(D(),o);S.ui=Object.assign(D().ui,o.ui);S.opts=Object.assign(D().opts,o.opts);S.pipe=Object.assign(D().pipe,o.pipe)}catch(e){}
if(!S.agents.length)S.agents=D().agents;
const save=()=>{try{localStorage.setItem(LS,JSON.stringify(S,function(k,v){return this===S&&(k==="agents"||k==="tasks"||k==="pipe")?undefined:v}))}catch(e){}};
const getKeys=()=>{try{return JSON.parse(sessionStorage.getItem(KS)||localStorage.getItem(KS)||"{}")}catch(e){return{}}};
const setKeys=k=>{const st=$("#rem").checked?localStorage:sessionStorage;try{localStorage.removeItem(KS);sessionStorage.removeItem(KS);st.setItem(KS,JSON.stringify(k))}catch(e){}};
const allRoles=()=>Object.assign({},ROLES,S.roles),roleOf=k=>allRoles()[k]||ROLES.assistant;
const allProv=()=>PROV.concat(S.extra),provOf=id=>{const p=allProv().find(x=>x.id===id)||PROV[0];return p.id==="custom"?Object.assign({},p,{base:S.customBase}):p};
const cur=()=>S.agents.find(a=>a.id===S.agent)||S.agents[0],agName=id=>(S.agents.find(a=>a.id===id)||{name:"(none)"}).name;
const agLabel=(x,multi)=>x.name+" - "+roleOf(x.role)[0]+(multi?" ("+provOf(x.provider).name.split(" (")[0]+")":"");
const pName=id=>{const p=S.projects.find(x=>x.id===id);return p?" | project: "+p.name:""};
const emsg=(d,r)=>{const e=d&&d.error;return(typeof e==="string"?e:e&&e.message)||(r.status+" "+r.statusText)};
const bad=(m,s)=>{const e=new Error(m);e.status=s;return e};
function plain(e){const m=String(e&&e.message||e),s=e&&e.status;
 if(m==="NOKEY")return"No key yet for this AI. Open Set up, pick it, and follow the steps.";
 if(m==="NOBASE")return"This AI has no address yet. In Set up, type the service address, for example https://example.com/v1";
 if(m==="NOMODEL")return"No model chosen. In Set up, press Refresh list and pick one.";
 if(e&&e.name==="AbortError")return"Stopped.";
 if(e instanceof TypeError)return"Could not reach the service. Check your internet. If it keeps failing, this service may not allow use from a web page, so try another AI.";
 if(s===401||s===403)return"That key was not accepted. Paste the whole key with no spaces, and make sure it is for this service.";
 if(s===402)return"This account has no credit left. Add a small amount of credit or pick a free AI.";
 if(s===404)return"That model name was not found. In Set up, press Refresh list and choose one.";
 if(s===429)return"Message limit reached. "+(e.wait?"Resets in "+fmtWait(e.wait)+".":"The service did not say when it resets. Try again in a few minutes or switch AI.")+" Your partial work is kept.";
 if(s>=500)return"The service is having trouble. Try again soon.";
 return m}
const fmtWait=s=>s>=3600?Math.floor(s/3600)+"h "+Math.floor(s%3600/60)+"m":s>=60?Math.floor(s/60)+"m "+(s%60)+"s":s+"s";
function waitFrom(hd){try{
 let v=hd.get("retry-after");if(v){const n=+v;if(!isNaN(n))return Math.ceil(n);const t=Date.parse(v);if(!isNaN(t))return Math.max(0,Math.ceil((t-Date.now())/1000))}
 let best=0;
 for(const k of["anthropic-ratelimit-requests-reset","anthropic-ratelimit-tokens-reset","anthropic-ratelimit-input-tokens-reset","anthropic-ratelimit-output-tokens-reset"]){const x=hd.get(k);if(x){const t=Date.parse(x);if(!isNaN(t))best=Math.max(best,Math.ceil((t-Date.now())/1000))}}
 for(const k of["x-ratelimit-reset-requests","x-ratelimit-reset-tokens"]){const x=hd.get(k);if(x){const m=[...x.matchAll(/(\d+(?:\.\d+)?)(ms|s|m|h)/g)];if(m.length){let q=0;m.forEach(z=>{q+=+z[1]*{ms:.001,s:1,m:60,h:3600}[z[2]]});best=Math.max(best,Math.ceil(q))}}}
 return best>0?best:null}catch(e){return null}}
async function callLLM(a,system,user,o={}){
 if(a.provider==="manual"){if(o.cut)o.cut.max=0;return manualBridge(a,system,user,o)}
 const p=provOf(a.provider),key=getKeys()[p.id];
 if(p.id==="custom"&&!p.base)throw bad("NOBASE");
 if(p.auth!=="none"&&!key)throw bad("NOKEY");
 const model=a.model||S.models[p.id];if(!model)throw bad("NOMODEL");
 const an=p.auth==="anthropic",st=!!o.onChunk,t=parseFloat(S.opts.temp),mx=parseInt(S.opts.max)||0,cut=o.cut||{},hd={"content-type":"application/json"};
 cut.max=mx||(an?4000:0);
 if(an){hd["x-api-key"]=key;hd["anthropic-version"]="2023-06-01";hd["anthropic-dangerous-direct-browser-access"]="true"}else if(key)hd.authorization="Bearer "+key;
 const msgs=[{role:"user",content:user}].concat(o.prefix?[{role:"assistant",content:o.prefix},{role:"user",content:"Continue exactly where you stopped. Do not repeat anything."}]:[]);
 const body=an?{model,max_tokens:cut.max,system,stream:st,messages:msgs}:{model,stream:st,messages:[{role:"system",content:system}].concat(msgs)};
 if(!an&&mx)body.max_tokens=mx;
 const xt=[];if(p.id==="gemini"){if(S.opts.ground){body.tools=[{google_search:{}}];xt.push("tools")}if(S.opts.think){body.reasoning_effort="medium";xt.push("reasoning_effort")}}
 if(!isNaN(t))body.temperature=an?Math.min(t,1):t;
 const url=p.base.replace(/\/$/,"")+(an?"/messages":"/chat/completions");
 for(let n=0;;n++){
  const r=await fetch(url,{method:"POST",headers:hd,body:JSON.stringify(body),signal:o.signal});
  if(r.status===400&&xt.length){const k=xt.shift();delete body[k];cut.note=(cut.note?cut.note+" ":"")+"Gemini rejected "+(k==="tools"?"search grounding":"thinking")+", so this ran without it.";n--;continue}
  if((r.status===429||r.status>=500)&&n<2&&!(r.status===429&&(waitFrom(r.headers)||0)>60)){await sleep(1500*(n+1)*(n+1));continue}
  if(!r.ok){const d=await r.json().catch(()=>({})),e=bad(emsg(d,r),r.status);e.wait=waitFrom(r.headers);throw e}
  let out="";
  if(st&&!/application\/json/.test((r.headers&&r.headers.get&&r.headers.get("content-type"))||"")){const rd=r.body.getReader(),dc=new TextDecoder();let buf="";
   for(;;){const x=await rd.read();if(x.done)break;buf+=dc.decode(x.value,{stream:true});const ls=buf.split("\n");buf=ls.pop();
    for(const l of ls){if(!l.startsWith("data:"))continue;const j=l.slice(5).trim();if(!j||j==="[DONE]")continue;
     let d;try{d=JSON.parse(j)}catch(e){continue}
     if(d.error||d.type==="error"){const er=d.error||{};throw bad(typeof er==="string"?er:er.message||"The reply stream broke.",er.type==="rate_limit_error"?429:500)}
     const tx=an?(d.delta&&d.delta.text)||"":(d.choices&&d.choices[0]&&d.choices[0].delta&&d.choices[0].delta.content)||"";
     if(tx){out+=tx;o.onChunk(out)}
     if(an?(d.type==="message_delta"&&d.delta&&d.delta.stop_reason==="max_tokens"):(d.choices&&d.choices[0]&&d.choices[0].finish_reason==="length"))cut.reason="length";
     if(!an&&d.choices&&d.choices[0]&&d.choices[0].finish_reason==="content_filter")cut.reason="filtered"}}
  }else{
   const d=await r.json().catch(()=>({}));
   out=an?(d.content||[]).map(c=>c.text||"").join(""):((d.choices&&d.choices[0]&&d.choices[0].message&&d.choices[0].message.content)||"");
   const fr=an?d.stop_reason:d.choices&&d.choices[0]&&d.choices[0].finish_reason;
   if(fr==="max_tokens"||fr==="length")cut.reason="length";else if(fr==="content_filter")cut.reason="filtered"}
  if(!out.trim()&&!cut.reason)cut.reason="empty";
  return out}}
let manualQ=Promise.resolve();
function manualBridge(a,system,user,o){
 const turn=()=>new Promise((res,rej)=>{
  const abort=()=>{$("#manual").style.display="none";const e=new Error("cancelled");e.name="AbortError";rej(e)};
  if(o.signal&&o.signal.aborted)return abort();
  const text=system+"\n\n---\n\n"+user,u=/^https:\/\//.test(a.url||"")?a.url:"";
  $("#mTitle").textContent="Ask "+a.name+" in your own chat page";$("#mText").value=text;$("#mReply").value="";
  $("#mLink").href=u||"#";$("#mLink").style.display=u?"":"none";$("#manual").style.display="flex";
  try{navigator.clipboard.writeText(text)}catch(e){}
  $("#mCopy").onclick=async()=>{try{await navigator.clipboard.writeText(text);$("#mCopy").textContent="Copied"}catch(e){$("#mText").select();$("#mCopy").textContent="Select and copy"}setTimeout(()=>{$("#mCopy").textContent="Copy task"},1500)};
  $("#mUse").onclick=()=>{const v=$("#mReply").value;if(!v.trim())return;$("#manual").style.display="none";res(v)};
  $("#mCancel").onclick=abort;if(o.signal)o.signal.addEventListener("abort",abort,{once:true})});
 const p=manualQ.then(turn,turn);manualQ=p.catch(()=>{});return p}
async function loadModels(pid){
 if(pid==="manual")return 0;
 const p=provOf(pid),key=getKeys()[pid],an=p.auth==="anthropic",hd={};
 if(p.id==="custom"&&!p.base)throw bad("NOBASE");
 if(p.auth!=="none"&&!key)throw bad("NOKEY");
 if(an){hd["x-api-key"]=key;hd["anthropic-version"]="2023-06-01";hd["anthropic-dangerous-direct-browser-access"]="true"}else if(key)hd.authorization="Bearer "+key;
 const r=await fetch(p.base.replace(/\/$/,"")+"/models"+(an?"?limit=100":""),{headers:hd}),d=await r.json().catch(()=>({}));
 if(!r.ok)throw bad(emsg(d,r),r.status);
 const ids=(d.data||d.models||[]).map(m=>String(m.id||m.name||"").replace(/^models\//,"")).filter(Boolean);
 S.lists[pid]=ids;if(!S.models[pid]&&ids[0])S.models[pid]=ids[0];save();return ids.length}
function sysFor(a,pid,sk){
 const pr=S.projects.find(p=>p.id===pid),dec=S.decisions.map((d,i)=>(i+1)+". "+d.text).join("\n")||"(none yet)",b=S.brand;
 return roleOf(a.role)[1]+'\nYou are "'+a.name+'".\n'+(a.avatar?"\nYou are playing "+a.avatar+" in "+(a.game||"the running game")+". Open your reply with a control block, one key per line, then prose:\navatar: "+a.avatar+"\npose: \nemoji: \nmove: \nsay: \nend\n":"")+(sk?"\nTASK TYPE: "+sk.prompt+"\n":"")+"\n"+RULES+(b.name?"\nBrand: "+b.name+". Audience: "+b.aud+". Voice: "+b.tone+".":"")+"\n\nSHARED BRIEF (authoritative):\n"+S.brief+(pr?"\n\nPROJECT ("+pr.name+"):\n"+pr.brief:"")+"\n\nDECISIONS (latest last):\n"+dec}
const dl=(name,text,type)=>{const u=URL.createObjectURL(new Blob([text],{type:type}));const a=h("a",{href:u,download:name});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1000)};
const mdFile=(name,text)=>dl(name,text,"text/markdown");
const stamp=()=>new Date().toISOString().slice(0,10);

/* ---------- Studio ---------- */
let last="",raw=false,ctl=null,follow=true,qStop=false,imgOn=false;
function md(t){const f=h("div");let code=null;
 for(const l of t.split("\n")){
  if(l.startsWith("```")){if(code){f.append(code);code=null}else code=h("pre");continue}
  if(code){code.textContent+=l+"\n";continue}
  const m=l.match(/^(#{1,4})\s+(.*)/);
  if(m)f.append(h("h"+Math.min(m[1].length+1,5),{textContent:m[2]}));
  else if(/^\s*[-*]\s+/.test(l))f.append(h("div",{textContent:"\u2022 "+l.replace(/^\s*[-*]\s+/,""),style:"margin-left:14px"}));
  else if(l.trim())f.append(h("p",{textContent:l}))}
 if(code)f.append(code);return f}
function show(t){last=t;const o=$("#out");rep(o,raw?h("pre",{textContent:t}):md(t));$("#stats").textContent=(t.trim()?t.trim().split(/\s+/).length:0)+" words";if(follow)o.scrollTop=o.scrollHeight;$("#latest").style.display=follow?"none":""}
let lastReq=null,tick=null;
async function doImage(){
 const a=cur(),p=provOf(a.provider),key=getKeys()[p.id],pr=$("#inp").value.trim();
 if(!pr)return alert("Describe the image first.");
 if(p.auth==="anthropic"||p.id==="manual")return alert("This AI service cannot make images here. Pick another agent.");
 if(p.auth!=="none"&&!key)return alert("No key for this AI yet. Open Set up.");
 const model=a.model||(p.id==="openai"?"gpt-image-1":"");if(!model)return alert("Pick an image model for this agent (Team, then the model menu).");
 follow=true;banner("");$("#run").disabled=true;rep($("#out"),h("p",{textContent:"Making the image..."}));
 try{const body={model:model,prompt:pr,n:1,size:"1024x1024"};if(!/gpt-image/.test(model))body.response_format="b64_json";
  const hd={"content-type":"application/json"};if(key)hd.authorization="Bearer "+key;
  const r=await fetch(p.base.replace(/\/$/,"")+"/images/generations",{method:"POST",headers:hd,body:JSON.stringify(body)}),d=await r.json().catch(()=>({}));
  if(!r.ok)throw bad(emsg(d,r),r.status);
  const it=(d.data||[])[0]||{},src=it.b64_json?"data:image/png;base64,"+it.b64_json:it.url;if(!src)throw bad("No image came back.");
  const b=h("button",{textContent:"Download image",onclick:()=>{const x=h("a",{href:src,download:"claudia-image-"+stamp()+".png"});document.body.append(x);x.click();x.remove()}});
  rep($("#out"),h("img",{src:src,alt:pr,style:"max-width:100%;border-radius:8px"}),h("div",{className:"row"},b));last=""
 }catch(e){show("Problem: "+plain(e))}
 $("#run").disabled=false}
function banner(msg,kind,btn){const b=$("#banner");rep(b);if(!msg){b.style.display="none";return}b.style.display="";b.className="banner "+(kind||"");b.append(h("span",{textContent:msg+" "}));if(btn)b.append(btn)}
function contBtn(wait,label){const lb=label||"Continue",b=h("button",{className:"b",textContent:lb});b.onclick=()=>doRun(true);
 if(wait>0){b.disabled=true;let w=wait;const upd=()=>{b.textContent=lb+" in "+fmtWait(w)};upd();clearInterval(tick);tick=setInterval(()=>{w--;if(w<=0){clearInterval(tick);b.disabled=false;b.textContent=lb}else upd()},1000)}
 return b}
const wc=t=>t.trim()?t.trim().split(/\s+/).length:0,joinText=(p,n)=>!p||/\s$/.test(p)||/^\s/.test(n)?p+n:p+" "+n,hhmm=()=>new Date().toTimeString().slice(0,5);
const hist=(out,cut)=>{S.history.unshift({t:new Date().toISOString().slice(0,16),skill:lastReq.sk,agent:lastReq.a.name,input:lastReq.inp,output:out,cut:cut||null});S.history=S.history.slice(0,60);save();renderHist()};
async function runStudio(){return doRun(false)}
async function doRun(isC){
 if($("#run").disabled)return;
 if(imgOn&&!isC)return doImage();
 let a,sys,inp,base="";
 if(isC&&lastReq){a=lastReq.a;sys=lastReq.sys;inp=lastReq.inp;base=lastReq.out}
 else{inp=$("#inp").value.trim();if(!inp)return;a=cur();const sk=S.skills.find(x=>x.id===S.skill);sys=sysFor(a,$("#stProj").value,sk);lastReq={a:a,sys:sys,inp:inp,out:"",sk:sk?sk.name:""}}
 follow=true;clearInterval(tick);banner("");ctl=new AbortController();$("#run").disabled=true;$("#stop").disabled=false;
 const t0=Date.now(),tm=setInterval(()=>{$("#timer").textContent=Math.floor((Date.now()-t0)/1000)+"s"},500),cut={};let part=base,warned=false;
 const stopped=(why,e)=>{lastReq.out=part;const w=wc(part),m="\n\n[CUT: "+why+" after "+w+" words at "+hhmm()+". Continue resumes from here.]";show(part+m);hist(part+m,{reason:why,words:w,time:hhmm()});banner(why+".","bad",contBtn(e&&e.wait||0))};
 try{
  const out=await callLLM(a,sys,inp,{signal:ctl.signal,cut:cut,prefix:base,onChunk:S.opts.stream?(t=>{part=joinText(base,t);show(part);if(cut.max&&!warned&&part.length/4>=.7*cut.max){warned=true;banner("Nearing the reply limit (70%). If it is reached, the reply stops cleanly and you can Continue.","warn")}}):null});
  part=joinText(base,out);
  if(cut.reason==="length")stopped("Reply limit reached");
  else if(cut.reason==="filtered")stopped("The service stopped the reply");
  else if(cut.reason==="empty"&&!base){show("The AI returned nothing. It may have hit a limit. Try again, or switch AI from the top menu.");banner("No reply received.","bad",contBtn(0,"Try again"))}
  else{lastReq.out=part;banner(cut.note||"",cut.note?"warn":"");show(part);hist(part)}
 }catch(e){
  if(e&&e.name==="AbortError"){lastReq.out=part;show(part+"\n\n(Stopped)");if(part)banner("Stopped.","warn",contBtn(0))}
  else if(part)stopped(plain(e).replace(/\.$/,""),e);
  else{show("Problem: "+plain(e));if(e&&e.status===429)banner(plain(e),"bad",contBtn(e.wait||0,"Try again"))}
 }
 clearInterval(tm);$("#run").disabled=false;$("#stop").disabled=true}

/* ---------- Team ---------- */
async function runTask(t,cont){
 if(t.joint)return runJoint(t);
 const a=S.agents.find(x=>x.id===t.agent);if(!a){t.status="error";t.output="Pick an agent.";return}
 t.status="running";Object.defineProperty(t,"ctl",{value:new AbortController(),writable:true,enumerable:false,configurable:true});renderTeam();let u=t.prompt;
 const oth=S.tasks.filter(o=>o.id!==t.id&&o.status==="done"&&(!t.project||o.project===t.project)).map(o=>"["+o.title+" by "+agName(o.agent)+"] "+o.output.slice(0,1200)).join("\n\n");
 if(oth)u+="\n\nOTHER AGENTS' FINISHED WORK (stay consistent; flag conflicts):\n"+oth;
 const cut={},base=cont&&t.partial?t.partial:"";
 try{const out=await callLLM(a,sysFor(a,t.project),u,{signal:t.ctl.signal,cut:cut,prefix:base}),full=joinText(base,out);
  if(cut.reason==="length"||cut.reason==="filtered"){t.partial=full;t.output=full+"\n\n[CUT: "+(cut.reason==="length"?"reply limit reached":"stopped by the service")+" after "+wc(full)+" words at "+hhmm()+". Continue resumes from here.]";t.status="cut"}
  else if(cut.reason==="empty"&&!base){t.output="Problem: The AI returned nothing. It may have hit a limit. Try again or switch AI.";t.status="error"}
  else{t.output=full;t.partial="";t.status="done"}}
 catch(e){
  if(e&&e.name==="AbortError"){t.output=t.partial||"Stopped.";t.status=t.partial?"cut":"todo"}
  else{t.output=(t.partial?t.partial+"\n\n[CUT: ":"Problem: ")+plain(e)+(t.partial?"]":"");t.status=t.partial?"cut":"error"}}
 save();renderTeam()}
async function runJoint(t){
 const act=S.agents.filter(a=>a.provider!=="manual"&&(provOf(a.provider).auth==="none"||getKeys()[a.provider]));
 if(!act.length){t.status="error";t.output="Problem: no agent has a key yet. Add keys in Set up.";save();renderTeam();return}
 t.status="running";Object.defineProperty(t,"ctl",{value:new AbortController(),writable:true,enumerable:false,configurable:true});renderTeam();
 const secs=new Array(act.length);
 await Promise.all(act.map(async(a,i)=>{const cut={};try{const o=await callLLM(a,sysFor(a,t.project),t.prompt,{signal:t.ctl.signal,cut:cut});secs[i]=[a.name+" ("+roleOf(a.role)[0]+")",o.trim()?o+(cut.reason==="length"?"\n\n[CUT: reply limit reached]":""):"(returned nothing)",o.trim()?1:0]}catch(e){secs[i]=[a.name,e&&e.name==="AbortError"?"(stopped)":"Problem: "+plain(e),0]}}));
 if(t.ctl.signal.aborted){t.output="Stopped.";t.status="todo";save();renderTeam();return}
 const good=secs.filter(x=>x[2]).map(x=>[x[0],x[1]]);let merged="";
 if(good.length>1)merged=await reviewer(good,t.project,"Merge these agents' answers to one shared instruction into a single combined report. Show points they agree on, points where they disagree, findings only one agent made, and a final consolidated list. Do not invent anything that is not in their answers.");
 t.output=secs.map(x=>"### "+x[0]+"\n"+x[1]).join("\n\n")+(merged?"\n\n### Merged report\n"+merged:"");t.status="done";save();renderTeam()}
function mvTask(t,d){const i=S.tasks.indexOf(t),j=i+d;if(i<0||j<0||j>=S.tasks.length)return;S.tasks.splice(j,0,S.tasks.splice(i,1)[0]);save();renderTeam()}
async function runAll(){const q=S.tasks.filter(t=>t.status==="todo"||t.status==="error"),n=Math.min(+$("#tkL").value||3,q.length);let i=0;qStop=false;
 await Promise.all(Array.from({length:n},async()=>{while(i<q.length&&!qStop)await runTask(q[i++])}))}
async function reviewer(items,pid,instr,signal){
 const a=S.agents.find(x=>x.role==="reviewer");if(!a)return"Add a Reviewer agent first.";if(!items.length)return"Nothing to review yet.";
 try{const r=await callLLM(a,sysFor(a,pid),(instr||"Review these outputs for consistency with the brief and with each other. List: contradictions between outputs, conflicts with the brief or decisions, overclaims or unsupported numbers, return promises or misuse of audited/verified, safety issues, and decisions worth logging.")+"\n\n"+items.map(x=>"### "+x[0]+"\n"+x[1]).join("\n\n"),{signal:signal});return r.trim()?r:"The reviewer returned nothing. It may have hit a limit. Try again or switch AI."}catch(e){return e&&e.name==="AbortError"?"Stopped.":"Problem: "+plain(e)}}
async function reviewTasks(){$("#revOut").textContent="Reviewing...";$("#revOut").textContent=await reviewer(S.tasks.filter(t=>t.status==="done").map(t=>[t.title+" (by "+agName(t.agent)+")",t.output]))}

/* ---------- Pipeline ---------- */
let pCtl=null;
async function runPipe(){
 const steps=S.pipe.steps,seed=$("#pSeed").value.trim();if(!steps.length||!seed)return;
 pCtl={stop:false,ctl:new AbortController()};$("#pRun").disabled=true;$("#pStop").disabled=false;rep($("#pOut"));const done=[];let carry=seed;
 for(let i=0;i<steps.length&&!pCtl.stop;i++){
  const st=steps[i],a=S.agents.find(x=>x.id===st.agent)||cur(),sk=S.skills.find(x=>x.id===st.skill),pre=h("pre",{textContent:"Working..."});
  $("#pOut").append(h("div",{className:"card"},h("b",{textContent:(i+1)+". "+(sk?sk.name:"?")+" by "+a.name}),pre));
  try{const cut={},out=await callLLM(a,sysFor(a,$("#pProj").value,sk),i?"PREVIOUS STEP OUTPUT:\n"+carry+"\n\nORIGINAL REQUEST:\n"+seed:seed,{cut:cut,signal:pCtl.ctl.signal});if(cut.reason==="length"||cut.reason==="filtered"){pre.textContent=out+"\n\n[CUT: step "+(i+1)+" reached the reply limit or was stopped, after "+wc(out)+" words at "+hhmm()+". The pipeline stopped here. Raise the reply limit in Set up or shorten the request.]";break}if(!out.trim()){pre.textContent="Problem: The AI returned nothing. It may have hit a limit.";break}pre.textContent=out;carry=out;done.push([(i+1)+". "+(sk?sk.name:"")+" ("+a.name+")",out])}
  catch(e){pre.textContent=e&&e.name==="AbortError"?"Stopped.":"Problem: "+plain(e);break}}
 if(S.pipe.review&&done.length>1&&!pCtl.stop){const pre=h("pre",{textContent:"Reviewing..."});$("#pOut").append(h("div",{className:"card"},h("b",{textContent:"Coherence check"}),pre));const r=await reviewer(done,$("#pProj").value,undefined,pCtl.ctl.signal);pre.textContent=r;done.push(["Coherence check",r])}
 S.pipe.last=done.map(x=>"## "+x[0]+"\n\n"+x[1]).join("\n\n");save();$("#pRun").disabled=false;$("#pStop").disabled=true}
function preset(kind){const a=S.agents.find(x=>x.role==="assistant")||cur(),r=S.agents.find(x=>x.role==="reviewer")||cur(),sk=n=>(S.skills.find(x=>x.name===n)||S.skills[0]).id;
 S.pipe.steps=(kind===1?[["Blog post",a],["Claims checker",r],["Rewrite and polish",a]]:[["Project plan",a],["Risk spotter",r],["Consistency review",r]]).map(x=>({skill:sk(x[0]),agent:x[1].id}));save();renderPipe()}

/* ---------- Rendering ---------- */
const opt=(v,t)=>h("option",{value:v,textContent:t});
function renderHead(){const a=cur();const multi=new Set(S.agents.map(x=>x.provider)).size>1;rep($("#agSel"),...S.agents.map(x=>opt(x.id,agLabel(x,multi))));rep($("#sendA"),...S.agents.map(x=>opt(x.id,x.name)));$("#agSel").value=a.id;
 const p=provOf(a.provider),ok=p.auth==="none"||!!getKeys()[p.id];$("#chip").textContent=ok?(p.id==="manual"?"Ready: copy and paste":"Ready: "+(a.model||S.models[p.id]||"pick a model")):"Needs a key";$("#chip").className="chip "+(ok?"ok":"warn")}
function renderSide(){
 const cats=["All"].concat([...new Set(S.skills.map(s=>s.cat))]);
 rep($("#pills"),...cats.map(c=>h("button",{className:"pill"+(S.cat===c?" on":""),textContent:c,onclick:()=>{S.cat=c;save();renderSide()}})));
 const q=$("#q").value.toLowerCase();
 rep($("#skSel"),...S.skills.map(x=>opt(x.id,x.cat+": "+x.name)));$("#skSel").value=S.skill;
 rep($("#skl"),...S.skills.filter(s=>(S.cat==="All"||s.cat===S.cat)&&(s.name+" "+s.prompt).toLowerCase().includes(q)).map(s=>h("div",{className:"item"+(s.id===S.skill?" on":""),onclick:()=>{S.skill=s.id;save();renderSide();renderSkillEd();tab("studio")}},s.name,h("small",{textContent:s.cat}))));
 const sk=S.skills.find(s=>s.id===S.skill);$("#skName").textContent=sk?sk.name:"Pick a skill"}
function renderSetup(){
 rep($("#pg"),...allProv().map(p=>{const ok=p.auth==="none"||getKeys()[p.id];return h("div",{className:"card"+(S.sel===p.id?" sel":""),onclick:()=>{S.sel=p.id;save();renderSetup()}},h("b",{textContent:p.name}),h("div",{},h("span",{className:"chip "+(/Free/.test(p.tag)?"ok":""),textContent:p.tag}),ok?h("span",{className:"chip ok",textContent:" key saved"}):""),h("div",{className:"hint",textContent:p.about}))}));
 const p=provOf(S.sel),n=p.name.split(" (")[0],loc=p.auth==="none";
 rep($("#kSteps"),...(p.id==="manual"?["Open your own chat page (for example your Venice agent) in another tab. Add its web address to the agent in Team, under More.","Press Run, or Send to agent, in Claudia. The task is copied and a box opens.","Paste the task into your chat page and send it.","Copy the reply, paste it into the box in Claudia, and press Use this reply."]:loc?["Press the button to open the download page and install it.","Open it and download one model (the app shows a list; a small one is fine).","Start it so it is running in the background.","Come back and press Test it. No key is needed."]:["Press the button to open "+n+"'s key page in a new tab.","Sign in, or create a free account if you do not have one. Some services ask you to add a little credit first.","Find a button called Create key (it may say API key). Name it anything, like Claudia, and create it.","Copy the long key it shows. Many services show it only once, so copy it right away.","Come back here, paste it in the box, and press Test it."]).map(t=>h("li",{textContent:t})));
 $("#kNote").textContent=p.about+" Keys are secret: never share one or put it in a file. Set a spending limit on the service's website.";
 $("#kLink").href=p.key||"#";$("#kLink").style.display=p.key?"":"none";$("#kIn").style.display=loc?"none":"";$("#kShow").style.display=loc?"none":"";$("#kForget").style.display=loc?"none":"";
 $("#kIn").value=getKeys()[p.id]||"";$("#kIn").type="password";$("#kShow").textContent="Show";
 $("#kBase").style.display=p.id==="custom"?"":"none";$("#kBase").value=S.customBase;
 rep($("#mSel"),...(S.lists[p.id]||[]).map(m=>opt(m,m)));if(S.models[p.id])$("#mSel").value=S.models[p.id];
 $("#temp").value=S.opts.temp;$("#maxTok").value=S.opts.max;$("#grd").checked=!!S.opts.ground;$("#thk").checked=!!S.opts.think;$("#strm").checked=S.opts.stream;$("#beg").checked=S.opts.beg;document.body.classList.toggle("nb",!S.opts.beg)}
function renderAgP(){["#agP","#bulkP"].forEach(id=>{const v=$(id).value;rep($(id),...allProv().map(p=>opt(p.id,p.name)));if(v)$(id).value=v})}
function team(){return S.teams.find(t=>t.id===S.team)||S.teams[0]}
function link(){const T=team();S.team=T.id;S.agents=T.agents;S.tasks=T.tasks;S.pipe=T.pipe;if(!S.agents.some(a=>a.id===S.agent))S.agent=S.agents[0].id;if(!S.skills.some(s=>s.id===S.skill))S.skill=S.skills[0].id}
function ensureTeams(){
 if(!Array.isArray(S.teams)||!S.teams.length)S.teams=[{id:uid(),name:"Team 1",agents:Array.isArray(S.agents)&&S.agents.length?S.agents:defAgents(),tasks:Array.isArray(S.tasks)?S.tasks:[],pipe:S.pipe||defPipe()}];
 S.teams.forEach(t=>{if(!t.id)t.id=uid();if(!t.name)t.name="Team";if(!Array.isArray(t.agents)||!t.agents.length)t.agents=defAgents();if(!Array.isArray(t.tasks))t.tasks=[];t.pipe=Object.assign(defPipe(),t.pipe);if(!Array.isArray(t.pipe.steps))t.pipe.steps=[]});
 if(!S.team||!S.teams.some(t=>t.id===S.team))S.team=S.teams[0].id;link()}
function useTeam(id){if(!S.teams.some(t=>t.id===id))return;S.team=id;link();save();refresh()}
function renderTeams(){rep($("#teamBar"),...S.teams.map(t=>{const n=t.tasks.filter(k=>k.status==="running").length;return h("button",{className:"pill"+(t.id===S.team?" on":""),textContent:t.name+(n?" ("+n+" running)":""),onclick:()=>useTeam(t.id)})}))}
function addTeam(){const n=prompt("Team name","Team "+(S.teams.length+1));if(!n||!n.trim())return;const t={id:uid(),name:n.trim(),agents:defAgents(cur().provider),tasks:[],pipe:defPipe()};S.teams.push(t);useTeam(t.id)}
function delTeam(){if(S.teams.length<2)return alert("Keep at least one team.");if(team().tasks.some(k=>k.status==="running"))return alert("Stop this team's running tasks first.");if(!confirm("Delete "+team().name+" with its agents, tasks and pipeline?"))return;S.teams=S.teams.filter(t=>t.id!==S.team);S.team=S.teams[0].id;link();save();refresh()}
function renderAgR(){const v=$("#agR").value,R=allRoles();rep($("#agR"),...Object.keys(R).map(k=>opt(k,R[k][0])));if(v&&R[v])$("#agR").value=v}
function renderTeam(){renderTeams();renderAgP();renderAgR();
 $("#brief").value=S.brief;
 rep($("#projs"),...S.projects.map(p=>{const t=h("textarea",{value:p.brief,placeholder:"Notes for this project",style:"min-height:50px",oninput:()=>{p.brief=t.value;save()}});return h("div",{style:"margin:6px 0"},h("b",{textContent:p.name+" "}),h("button",{textContent:"Remove",onclick:()=>{S.projects=S.projects.filter(x=>x!==p);S.tasks.forEach(k=>{if(k.project===p.id)k.project=""});save();renderTeam();renderProjSel()}}),t)}));
 rep($("#decs"),...S.decisions.map((d,i)=>h("div",{className:"row"},h("span",{textContent:(i+1)+". "+d.text,style:"flex:1"}),h("button",{textContent:"Remove",onclick:()=>{S.decisions.splice(i,1);save();renderTeam()}}))));
 rep($("#ags"),...S.agents.map(a=>{
  const pv=h("select",{onchange:()=>{a.provider=pv.value;a.model="";save();renderTeam();renderHead()}},...allProv().map(x=>opt(x.id,x.name)));pv.value=a.provider;
  const list=S.lists[a.provider]||[],inList=!a.model||list.includes(a.model),man=a.provider==="manual";
  const ms=h("select",{onchange:()=>{if(ms.value==="__other"){mi.style.display="";mi.focus()}else{a.model=ms.value;mi.style.display="none";save();renderHead()}}},opt("","(service default)"),...list.map(m=>opt(m,m)),opt("__other","Other (type a name)"));
  const mi=h("input",{value:inList?"":a.model,placeholder:"Type a model name",oninput:()=>{a.model=mi.value.trim();save();renderHead()}});
  ms.value=inList?(a.model||""):"__other";mi.style.display=inList?"none":"";if(man){ms.style.display="none";mi.style.display="none"}
  const fld=(k,ph)=>h("input",{value:a[k]||"",placeholder:ph,oninput:e=>{a[k]=e.target.value.trim();save()}});
  const open=h("button",{textContent:"Open page",onclick:()=>{const u=a.url||"";if(/^https:\/\//.test(u))window.open(u,"_blank","noopener");else alert("Add a web address that starts with https:// first.")}});
  const more=h("div",{className:"row"},fld("avatar","Avatar (game character)"),fld("game","Game"),fld("url","Web address (https://...)"),open);
  return h("div",{className:"card",style:"margin:6px 0"},h("div",{className:"row"},h("b",{textContent:a.name,style:"flex:0 0 110px"}),h("span",{className:"chip",textContent:roleOf(a.role)[0]}),pv,ms,mi,h("button",{textContent:"Remove",onclick:()=>{if(S.agents.length<2)return;S.agents=S.agents.filter(x=>x!==a);team().agents=S.agents;save();renderTeam();renderHead();renderPipe()}})),man?more:h("details",{},h("summary",{textContent:"More: avatar, game, web page"}),more))}));
 const ag=[...S.agents].map(a=>opt(a.id,a.name));rep($("#tkA"),...ag);
rep($("#tks"),...S.tasks.map(t=>{const ta=h("textarea",{value:t.prompt,oninput:()=>{t.prompt=ta.value;save()}});
  return h("div",{className:"card"},h("b",{textContent:t.title+" "}),h("span",{className:"chip "+(t.status==="done"?"ok":t.status==="error"?"bad":t.status==="cut"?"warn":""),textContent:(t.joint?"joint ":"")+t.status}),h("span",{className:"note",textContent:"  "+(t.joint?"all agents":agName(t.agent))+pName(t.project)}),ta,t.output?h("pre",{textContent:t.output}):"",
   h("div",{className:"row"},h("button",{textContent:"\u2191",title:"Move up",onclick:()=>mvTask(t,-1)}),h("button",{textContent:"\u2193",title:"Move down",onclick:()=>mvTask(t,1)}),t.status==="running"?h("button",{textContent:"Stop",onclick:()=>{if(t.ctl)t.ctl.abort()}}):h("button",{className:"b",textContent:t.status==="cut"?"Continue":"Run",onclick:()=>runTask(t,t.status==="cut")}),h("button",{textContent:"Log a decision",onclick:()=>{const v=prompt("Decision to log (edit as needed):",(t.output||"").slice(0,200));if(v&&v.trim()){S.decisions.push({text:v.trim()});save();renderTeam()}}}),h("button",{textContent:"Delete",onclick:()=>{S.tasks.splice(S.tasks.indexOf(t),1);save();renderTeam()}})))}));
function renderProjSel(){const o=[opt("","(no project)")].concat(S.projects.map(p=>opt(p.id,p.name)));["#stProj","#tkP","#pProj"].forEach(s=>{const v=$(s).value;rep($(s),...o.map(x=>x.cloneNode(true)));$(s).value=v})}
function renderPipe(){
 const sks=S.skills.map(s=>opt(s.id,s.cat+": "+s.name)),ags=S.agents.map(a=>opt(a.id,a.name));
 rep($("#pSk"),...sks);rep($("#pAg"),...ags);$("#pRev").checked=S.pipe.review;
 rep($("#pSteps"),...S.pipe.steps.map((st,i)=>{const s=h("select",{onchange:()=>{st.skill=s.value;save()}},...sks.map(x=>x.cloneNode(true))),a=h("select",{onchange:()=>{st.agent=a.value;save()}},...ags.map(x=>x.cloneNode(true)));s.value=st.skill;a.value=st.agent;
  return h("div",{className:"row"},h("b",{textContent:(i+1)+"."}),s,a,h("button",{textContent:"Remove",onclick:()=>{S.pipe.steps.splice(i,1);save();renderPipe()}}))}))}
function renderSkillEd(){const s=S.skills.find(x=>x.id===S.skill);$("#eN").value=s?s.name:"";$("#eC").value=s?s.cat:"";$("#eP").value=s?s.prompt:"";$("#bN").value=S.brand.name;$("#bA").value=S.brand.aud;$("#bT").value=S.brand.tone}
function renderHist(){rep($("#hl"),...S.history.map(x=>{const rn=h("button",{textContent:"Rename",onclick:e=>{e.stopPropagation();const n=prompt("Name",x.name||x.skill);if(n){x.name=n;save();renderHist()}}});return h("div",{className:"item",onclick:()=>{$("#inp").value=x.input;show(x.output);tab("studio")}},(x.name||x.skill)+" - "+x.agent,h("small",{textContent:x.t+"  "+x.input.slice(0,90)+(x.cut?"  [cut]":"")}),rn)}))}
const TABS=[["studio","Studio"],["team","Team"],["pipe","Pipeline"],["setup","Set up"],["skills","Skills"],["hist","History"],["help","How it works"]];
function tab(k){S.tab=k;save();TABS.forEach(t=>$("#t-"+t[0]).classList.toggle("on",t[0]===k));[...$("#tabs").children].forEach((b,i)=>b.classList.toggle("on",TABS[i][0]===k));if(k==="team")renderTeam();if(k==="setup")renderSetup()}

/* ---------- Layout ---------- */
function applyUi(){const r=document.documentElement;r.style.setProperty("--sw",S.ui.sw+"px");r.style.setProperty("--ch",S.ui.ch+"px");r.style.setProperty("--fs",S.ui.fs);if(S.ui.theme)r.setAttribute("data-theme",S.ui.theme);else r.removeAttribute("data-theme")}
function drag(el,fn,key){
 el.addEventListener("pointerdown",e=>{e.preventDefault();el.setPointerCapture(e.pointerId);const mv=ev=>{fn(ev);applyUi()},up=()=>{el.removeEventListener("pointermove",mv);el.removeEventListener("pointerup",up);save()};el.addEventListener("pointermove",mv);el.addEventListener("pointerup",up)});
 el.addEventListener("keydown",e=>{const d={ArrowLeft:-20,ArrowUp:-20,ArrowRight:20,ArrowDown:20}[e.key];if(d){S.ui[key]=clamp(S.ui[key]+(key==="ch"?-d:d),key==="ch"?60:160,key==="ch"?500:700);applyUi();save()}})}

/* ---------- Backup ---------- */
function importData(d){if(!d||typeof d!=="object")return"That file is not a backup or pack.";
 if(d.pack==="preset"){
  if(typeof d.brief==="string"&&(S.brief===BRIEF||confirm("Replace your shared brief with this preset's brief?")))S.brief=d.brief;
  (Array.isArray(d.projects)?d.projects:[]).forEach(x=>{if(x&&x.name&&!S.projects.some(p=>p.name===x.name))S.projects.push({id:uid(),name:String(x.name),brief:String(x.brief||"")})});
  if(d.roles&&typeof d.roles==="object")Object.keys(d.roles).forEach(k=>{const v=d.roles[k];if(/^[a-z0-9-]{1,24}$/.test(k)&&Array.isArray(v)&&typeof v[0]==="string"&&typeof v[1]==="string")S.roles[k]=[v[0],v[1]]});
  (Array.isArray(d.agents)?d.agents:[]).forEach(x=>{if(x&&x.name&&!S.agents.some(a=>a.name===x.name))S.agents.push({id:uid(),name:String(x.name),role:allRoles()[x.role]?x.role:"assistant",provider:allProv().some(p=>p.id===x.provider)?x.provider:cur().provider,model:"",avatar:String(x.avatar||""),game:String(x.game||""),url:String(x.url||"")})});
  (Array.isArray(d.teams)?d.teams:[]).forEach(x=>{if(!x||!x.name||S.teams.some(t=>t.name===x.name))return;const dp=cur().provider,ag=(Array.isArray(x.agents)?x.agents:[]).filter(z=>z&&z.name).map(z=>({id:uid(),name:String(z.name),role:allRoles()[z.role]?z.role:"assistant",provider:allProv().some(p=>p.id===z.provider)?z.provider:dp,model:"",avatar:String(z.avatar||""),game:String(z.game||""),url:String(z.url||"")}));const tk=[];(Array.isArray(x.tasks)?x.tasks:[]).forEach(z=>{const a=ag.find(q=>q.name===z.agent);if(z&&z.title&&z.prompt)tk.push({id:uid(),title:String(z.title),prompt:String(z.prompt),agent:a?a.id:(ag[0]?ag[0].id:""),project:"",status:"todo",output:""})});S.teams.push({id:uid(),name:String(x.name),agents:ag.length?ag:defAgents(dp),tasks:tk,pipe:defPipe()})});
  (Array.isArray(d.decisions)?d.decisions:[]).forEach(x=>{if(typeof x==="string"&&!S.decisions.some(y=>y.text===x))S.decisions.push({text:x})});
  if(Array.isArray(d.skills))importData({pack:"skills",items:d.skills});
  return String(d.name||"Preset")+" preset added."}
 if(d.pack==="skills"&&Array.isArray(d.items)){d.items.forEach(x=>{if(x&&x.name&&x.prompt&&!S.skills.some(s=>s.name===x.name))S.skills.push({id:uid(),cat:String(x.cat||"Imported"),name:String(x.name),prompt:String(x.prompt)})});return"Skills pack added."}
 if(d.pack==="providers"&&Array.isArray(d.items)){d.items.forEach(x=>{if(x&&x.id&&x.name&&/^https?:\/\//.test(x.base||"")&&!allProv().some(p=>p.id===x.id))S.extra.push({id:String(x.id),name:String(x.name),base:String(x.base),auth:x.auth==="anthropic"||x.auth==="none"?x.auth:"bearer",key:String(x.key||""),tag:String(x.tag||"Imported"),about:String(x.about||"")})});return"Providers pack added."}
 WL.forEach(k=>{if(k in d&&typeof d[k]===typeof S[k]&&Array.isArray(d[k])===Array.isArray(S[k]))S[k]=d[k]});if(!d.teams&&Array.isArray(d.agents)&&d.agents.length){S.agents=d.agents;S.tasks=Array.isArray(d.tasks)?d.tasks:[];if(d.pipe&&typeof d.pipe==="object")S.pipe=Object.assign(defPipe(),d.pipe);S.teams=[]}
 if(!S.agents.length)S.agents=defAgents();return"Backup restored."}

/* ---------- Wire up ---------- */
TABS.forEach(t=>$("#tabs").append(h("button",{textContent:t[1],onclick:()=>tab(t[0])})));
$("#agSel").onchange=()=>{S.agent=$("#agSel").value;save();renderHead()};
$("#bSetup").onclick=()=>tab("setup");
$("#fm").onclick=()=>{S.ui.fs=clamp(+(S.ui.fs-.1).toFixed(2),.8,1.6);applyUi();save()};$("#fp").onclick=()=>{S.ui.fs=clamp(+(S.ui.fs+.1).toFixed(2),.8,1.6);applyUi();save()};$("#f0").onclick=()=>{S.ui.fs=1;applyUi();save()};
$("#bReset").onclick=()=>{S.ui.sw=260;S.ui.ch=150;S.ui.fs=1;applyUi();save()};
$("#bTheme").onclick=()=>{S.ui.theme=S.ui.theme==="dark"?"light":"dark";applyUi();save()};
$("#q").oninput=renderSide;
drag($("#sp"),e=>{S.ui.sw=clamp(e.clientX,160,700)},"sw");
drag($("#sph"),e=>{const r=$("#t-studio").getBoundingClientRect();S.ui.ch=clamp(Math.round(r.bottom-e.clientY-$("#cbtns").offsetHeight-8),60,500)},"ch");
$("#run").onclick=runStudio;$("#stop").onclick=()=>{if(ctl)ctl.abort()};$("#clr").onclick=()=>{$("#inp").value="";show("")};
document.addEventListener("keydown",e=>{if((e.ctrlKey||e.metaKey)&&e.key==="Enter")runStudio();if(e.key==="Escape"){if(ctl)ctl.abort();if(pCtl){pCtl.stop=true;pCtl.ctl.abort()}qStop=true;S.tasks.forEach(t=>{if(t.status==="running"&&t.ctl)t.ctl.abort()})}});
$("#out").addEventListener("scroll",()=>{const o=$("#out");follow=(o.scrollHeight-o.scrollTop-o.clientHeight)<48;$("#latest").style.display=follow?"none":""});
$("#latest").onclick=()=>{follow=true;const o=$("#out");o.scrollTop=o.scrollHeight;$("#latest").style.display="none"};
$("#bRaw").onclick=()=>{raw=!raw;$("#bRaw").textContent=raw?"Formatted":"Raw";show(last)};
$("#bChain").onclick=()=>{$("#inp").value=last.replace(/\n\n\[CUT:[\s\S]*$/,"")};
$("#bCopy").onclick=async()=>{try{await navigator.clipboard.writeText(last);$("#bCopy").textContent="Copied"}catch(e){$("#bCopy").textContent="Copy failed"}setTimeout(()=>{$("#bCopy").textContent="Copy"},1500)};
$("#bMd").onclick=()=>{S.counter++;save();mdFile("claudia-output-"+stamp()+"-v"+S.counter+".md",last)};
$("#brief").oninput=()=>{S.brief=$("#brief").value;save()};
$("#pjA").onclick=()=>{const n=$("#pjN").value.trim();if(n){S.projects.push({id:uid(),name:n,brief:""});$("#pjN").value="";save();renderTeam();renderProjSel()}};
$("#dcA").onclick=()=>{const v=$("#dcN").value.trim();if(v){S.decisions.push({text:v});$("#dcN").value="";save();renderTeam()}};
$("#agA").onclick=()=>{const n=$("#agN").value.trim();if(n){S.agents.push({id:uid(),name:n,role:$("#agR").value,provider:$("#agP").value,model:"",avatar:"",game:"",url:""});$("#agN").value="";save();renderTeam();renderHead();renderPipe()}};
$("#tkAdd").onclick=()=>{const t=$("#tkT").value.trim(),p=$("#tkI").value.trim();if(t&&p&&$("#tkA").value){S.tasks.push({id:uid(),title:t,prompt:p,agent:$("#tkA").value,project:$("#tkP").value,status:"todo",output:""});$("#tkT").value="";$("#tkI").value="";save();renderTeam()}};
$("#tkRun").onclick=runAll;$("#tkRev").onclick=reviewTasks;
$("#tkExp").onclick=()=>{S.counter++;save();mdFile("claudia-session-"+stamp()+"-v"+S.counter+".md",["# Claudia session "+stamp()+" (v"+S.counter+")","Team: "+team().name,"","## Shared brief",S.brief,"","## Decisions"].concat(S.decisions.map((d,i)=>(i+1)+". "+d.text),["","## Tasks"],S.tasks.flatMap(t=>["### "+t.title,"Agent: "+agName(t.agent)+pName(t.project)+" | "+t.status,"",t.output||"(no output)",""]),["## Reviewer report",$("#revOut").textContent,"","## Last pipeline",S.pipe.last||"(none)"]).join("\n"))};
$("#pAdd").onclick=()=>{S.pipe.steps.push({skill:$("#pSk").value,agent:$("#pAg").value});save();renderPipe()};
$("#pPre1").onclick=()=>preset(1);$("#pPre2").onclick=()=>preset(2);$("#pClr").onclick=()=>{S.pipe.steps=[];save();renderPipe()};
$("#pRev").onchange=()=>{S.pipe.review=$("#pRev").checked;save()};
$("#pRun").onclick=runPipe;$("#pStop").onclick=()=>{if(pCtl){pCtl.stop=true;pCtl.ctl.abort()}};
$("#pMd").onclick=()=>{S.counter++;save();mdFile("claudia-pipeline-"+stamp()+"-v"+S.counter+".md","# Pipeline result\n\n"+(S.pipe.last||"(none)"))};
$("#kIn").oninput=()=>{const k=getKeys();k[S.sel]=$("#kIn").value.trim();setKeys(k);renderHead()};
$("#kShow").onclick=()=>{const t=$("#kIn").type==="password";$("#kIn").type=t?"text":"password";$("#kShow").textContent=t?"Hide":"Show"};
$("#kForget").onclick=()=>{const k=getKeys();delete k[S.sel];setKeys(k);renderSetup();renderHead();$("#kOut").textContent="Key forgotten."};
$("#kBase").oninput=()=>{S.customBase=$("#kBase").value.trim();save()};
$("#rem").checked=!!localStorage.getItem(KS);$("#rem").onchange=()=>setKeys(getKeys());
$("#kTest").onclick=async()=>{const o=$("#kOut");o.className="";if(S.sel==="manual"){o.className="ok";o.textContent="Nothing to test here. Choose Web agent for an agent in Team, then press Run.";return}o.textContent="Testing...";try{const n=await loadModels(S.sel);o.className="ok";o.textContent="It works. "+n+" models found. Now pick one in step 3, then press the blue button.";renderSetup();renderHead();renderTeam()}catch(e){o.className="bad";o.textContent=plain(e)}};
$("#mRef").onclick=async()=>{try{await loadModels(S.sel);renderSetup();renderTeam()}catch(e){$("#kOut").className="bad";$("#kOut").textContent=plain(e)}};
$("#mSel").onchange=()=>{S.models[S.sel]=$("#mSel").value;save();renderHead()};
$("#mUse").onclick=()=>{const v=$("#mMan").value.trim();if(v){S.models[S.sel]=v;save();renderHead();$("#kOut").className="ok";$("#kOut").textContent="Model set to "+v}};
$("#useFor").onclick=()=>{const a=cur();a.provider=S.sel;a.model="";save();renderHead();renderTeam();$("#kOut").className="ok";$("#kOut").textContent=a.name+" now uses "+provOf(S.sel).name+"."};
$("#maxTok").oninput=()=>{S.opts.max=$("#maxTok").value.trim();save()};
$("#skSel").onchange=()=>{S.skill=$("#skSel").value;save();renderSide();renderSkillEd()};
$("#temp").oninput=()=>{S.opts.temp=$("#temp").value.trim();save()};$("#strm").onchange=()=>{S.opts.stream=$("#strm").checked;save()};$("#beg").onchange=()=>{S.opts.beg=$("#beg").checked;document.body.classList.toggle("nb",!S.opts.beg);save()};
const upd=f=>{const s=S.skills.find(x=>x.id===S.skill);if(f(s)!==false){save();renderSide();renderSkillEd()}};
$("#eU").onclick=()=>upd(s=>{if(!s)return false;s.name=$("#eN").value.trim()||s.name;s.cat=$("#eC").value.trim()||s.cat;s.prompt=$("#eP").value});
$("#eNew").onclick=()=>{const n={id:uid(),name:$("#eN").value.trim()||"New skill",cat:$("#eC").value.trim()||"Custom",prompt:$("#eP").value};S.skills.push(n);S.skill=n.id;save();renderSide();renderSkillEd()};
$("#eDel").onclick=()=>{if(S.skills.length<2)return;S.skills=S.skills.filter(x=>x.id!==S.skill);S.skill=S.skills[0].id;save();renderSide();renderSkillEd()};
$("#eRes").onclick=()=>{if(confirm("Replace all skills with the built-in set?")){S.skills=mkSk();S.skill=S.skills[0].id;save();renderSide();renderSkillEd()}};
["bN","bA","bT"].forEach((id,i)=>{$("#"+id).oninput=()=>{S.brand[["name","aud","tone"][i]]=$("#"+id).value;save()}});
$("#hClr").onclick=()=>{S.history=[];save();renderHist()};
$("#bBack").onclick=()=>{S.counter++;save();const o={};WL.forEach(k=>o[k]=S[k]);dl("claudia-backup-"+stamp()+"-v"+S.counter+".json",JSON.stringify(o,null,1),"application/json")};
$("#bRest").onclick=()=>$("#fRest").click();
$("#bBack2").onclick=()=>$("#bBack").onclick();$("#bRest2").onclick=()=>$("#fRest").click();
$("#fRest").onchange=async e=>{const f=e.target.files[0];if(!f)return;let m;try{m=importData(JSON.parse(await f.text()))}catch(x){m="Could not read that file."}save();init();e.target.value="";alert(m)};

$("#clr").onclick=()=>{show("");banner("");lastReq=null};
$("#clrP").onclick=()=>{$("#inp").value=""};
$("#bMd").onclick=()=>{const n=prompt("File name",(lastReq&&lastReq.sk?lastReq.sk.replace(/\s+/g,"-").toLowerCase()+"-":"claudia-output-")+stamp());if(!n)return;S.counter++;save();mdFile(n.replace(/[^\w.-]+/g,"-")+"-v"+S.counter+".md",last)};
$("#fBtn").onclick=()=>$("#fAdd").click();
$("#fAdd").onchange=async e=>{for(const f of e.target.files){if(f.size>2e6){alert(f.name+" is over 2 MB and was skipped.");continue}const t=await f.text(),c=$("#inp").value;$("#inp").value=c+(c?"\n\n":"")+"--- "+f.name+" ---\n"+t.slice(0,20000)+(t.length>20000?"\n[file cut at 20,000 characters]":"")}e.target.value=""};
$("#iBtn").onclick=()=>{imgOn=!imgOn;$("#iBtn").classList.toggle("on",imgOn);$("#run").textContent=imgOn?"Make image":"Run"};
$("#bSend").onclick=()=>{const id=$("#sendA").value;if(!id||!last)return;S.tasks.push({id:uid(),title:"From Studio: "+(lastReq&&lastReq.sk||"reply"),prompt:"Context (a reply from Studio):\n"+last.replace(/\n\n\[CUT:[\s\S]*$/,"")+"\n\nYour job: ",agent:id,project:$("#stProj").value,status:"todo",output:""});save();tab("team")};
$("#tAdd").onclick=addTeam;$("#tDel").onclick=delTeam;$("#tRen").onclick=()=>{const n=prompt("Team name",team().name);if(n&&n.trim()){team().name=n.trim();save();renderTeams()}};
$("#bulkB").onclick=()=>{S.agents.forEach(a=>{a.provider=$("#bulkP").value;a.model=""});save();renderTeam();renderHead()};
$("#tkJoint").onclick=()=>{const t=$("#tkT").value.trim()||"Joint task",p=$("#tkI").value.trim();if(!p)return alert("Write the joint instruction first.");const k={id:uid(),title:t,prompt:p,agent:"",project:$("#tkP").value,status:"todo",output:"",joint:true};S.tasks.unshift(k);$("#tkT").value="";$("#tkI").value="";save();renderTeam();runJoint(k)};
$("#grd").onchange=()=>{S.opts.ground=$("#grd").checked;save()};$("#thk").onchange=()=>{S.opts.think=$("#thk").checked;save()};
function refresh(){applyUi();renderHead();renderSide();renderSetup();renderTeam();renderProjSel();renderPipe();renderSkillEd();renderHist();tab(TABS.some(t=>t[0]===S.tab)?S.tab:"studio");show(last)}
function init(){ensureTeams();S.teams.forEach(t=>t.tasks.forEach(k=>{if(k.status==="running")k.status="todo"}));refresh()}
init();
</script>
</body>
</html>
<!-- END claudia-workspace-v4.3.html -->
