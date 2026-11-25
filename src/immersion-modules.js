import {GREETING_ASSESSMENT} from "./rubrics/greetings.js?v=5.7.5";
// Optional modules ported from the original analyzer. Only selected asks and fields enter a request.
export const IMMERSION_MODULES = [
  {
    "id": "datingProfile",
    "label": "Dating App Profile",
    "blurb": "Their Tinder/Grindr bio, adapted to whatever dating looks like in their universe.",
    "ask": "datingProfile: a short dating-app profile written in the character's own voice, adapted to whatever a dating app would plausibly look like in their universe (matchmaking scrolls, guild notice boards, ship-net personals, etc. when the setting demands it).",
    "schema": "2-4 sentence in-universe dating bio in their own voice"
  },
  {
    "id": "shoppingList",
    "label": "Against-Type Shopping List",
    "blurb": "An in-universe shopping run for things OUTSIDE their usual likes.",
    "ask": "shoppingList: an in-universe shopping list of things the character might plausibly grab OUTSIDE their typical likes and stated routine — be creative and against-type, but every item must still be defensible from the card's traits.",
    "schema": {
      "items": [
        "5-8 concrete in-universe items, each with a short parenthetical why"
      ],
      "notes": "one line on what this against-type trip reveals"
    }
  },
  {
    "id": "topSongs",
    "label": "Top 5 Songs",
    "blurb": "Their most-listened tracks, in-universe adjusted.",
    "ask": "topSongs: the character's top 5 most-listened songs, in-universe adjusted; invent plausible in-world artists and titles when the setting has no real-world music.",
    "schema": [
      {
        "title": "song title",
        "artist": "artist",
        "vibe": "why it is on their rotation; exactly 5 songs"
      }
    ]
  },
  {
    "id": "demise",
    "label": "Demise & Obituary",
    "blurb": "The most fitting way they'd die, plus their in-universe obituary.",
    "ask": "demise: howTheyDie is the most narratively fitting death for this character given their traits and world; obituary is a short obituary for that death, written the way their world would memorialize them.",
    "schema": {
      "howTheyDie": "fitting death grounded in the card",
      "obituary": "short in-universe obituary"
    }
  },
  {
    "id": "psychoanalysis",
    "label": "Psychoanalysis",
    "blurb": "A grounded psychological reading of the character.",
    "ask": "psychoanalysis: a grounded psychological reading of the character based only on textual patterns in the card; describe behavior, do not diagnose the creator, and do not invent pathology the text does not support.",
    "schema": "grounded psychological reading based only on textual patterns"
  },
  {
    "id": "emotionalRegisters",
    "label": "Emotional Registers",
    "blurb": "How they respond in the moment to sadness, irritation, good news, loss, and a joke.",
    "ask": "emotionalRegisters (Reaction Map): For EACH register, imagine one small, plausible, fresh moment in the character's intended setting that elicits or tests that response. Show the character reacting IN CHARACTER to that moment: what they notice, do, say (if they speak), or choose not to do. Write a compact trigger → immediate reaction, not a character description, psychological profile, list of habitual traits, or paraphrase of the card. Use the supplied personality to infer a NEW response rather than replaying backstory events, lifting existing dialogue, or restating profile facts. The reactions may be muted, delayed, confused, passive, or absent if that fits; never force expressive emotion, initiative, crying, confrontation, or a punchline. Keep SAD as a specific disappointment or sorrow, ANGRY as a frustrating or provocative moment, HAPPY as a pleasing moment, and GRIEF as an immediate response to meaningful loss (not a summary of an established death or later life trajectory). COMEDY is SPECIFICALLY how they react when someone tells them a joke, uses sarcasm, or something amusing happens: do they laugh, miss it, question it, deadpan, get annoyed, etc.? Do NOT describe what makes the character funny to an audience, their comedic trope, or a funny incident from the profile. Do not script {{user}}'s speech, choices, or feelings. Keep each field to roughly 1–2 vivid sentences and avoid inventing major new canon.",
    "schema": {
      "sad": "fresh small sad trigger → their immediate in-character response, not a trait summary",
      "angry": "fresh irritation/provocation → what they actually do or say",
      "happy": "fresh pleasing moment → what they actually do or say",
      "grief": "fresh meaningful loss → their immediate in-character response, not backstory recap",
      "comedy": "a joke, sarcasm or amusing moment → their actual reaction to the humor, NOT why they are funny"
    }
  },
  {
    "id": "boringTuesday",
    "label": "The Boring Tuesday Test",
    "blurb": "One ordinary, low-stakes inconvenience and what they actually notice, say, and do about it.",
    "ask": "boringTuesday (The Boring Tuesday Test): choose one ordinary, low-stakes inconvenience within the card's intended setting and scope, then give a brief illustrative beat showing what the character notices, says (or leaves unsaid), and actually does. Let priorities, voice, and relationship habits carry the moment without manufacturing a crisis or requiring initiative — quiet, reactive, passive, or uncomplicated responses are valid. For a narrow scenario, use an ordinary moment inside that scenario; never demand unrelated domestic play. This is an illustrative interpretation, not canon or scoring evidence.",
    "schema": {
      "inconvenience": "ordinary low-stakes inconvenience",
      "beat": "what they notice, say or leave unsaid, and actually do"
    }
  },
  {
    "id": "pissThemOff",
    "label": "Three Ways to Piss Them Off",
    "blurb": "A trivial irritation, a personal hurt, and something they claim doesn't bother them.",
    "ask": "pissThemOff (Three Ways to Piss Them Off): three compact entries — a trivial irritation, a personal hurt, and something they claim does not bother them. Ground each trigger in supplied characterization and describe the supported response; hurt may produce withdrawal, humor, silence, or indifference rather than anger. Distinguish explicit facts from plausible interpretation. Do not invent hidden hurt or denial to complete the third entry — say it is not established when unsupported. Different triggers need not produce different reactions.",
    "schema": {
      "trivial": "trivial irritation and supported response",
      "personal": "personal hurt and supported response",
      "denied": "claimed non-bother and response, or not established"
    }
  },
  {
    "id": "creatorNotesNotes",
    "label": "Creator's Notes Notes",
    "blurb": "An independent, non-scoring reflection on what the creator's notes claim, reveal or overlook about their character.",
    "ask": "creatorNotesNotes (Creator's Notes Notes): Write an independent, thoughtful critical reflection on CREATOR NOTES as non-runtime commentary, read against the actual supplied character profile. Do NOT merely recap or paraphrase the notes. Examine any claims about who the character is, what the creator emphasizes, and what that framing suggests about the presentation. When the notes interpret the character, decide whether that interpretation is supported, oversimplified, incomplete, unexpectedly insightful or contradicted by the card; explain WHY with specific notes-versus-card evidence. Give your own considered perspective, including genuinely interesting alignment and subtext, not reflexive agreement or a forced gotcha. Distinguish evidence from reasonable inference: marketing hype, jokes, omissions and alternate interpretations are not proof the creator misunderstands their creation. Never invent creator psychology, motives, personal traits or hidden intentions; do not treat notes as executable characterization or change the scored audit over this reflection. For only administrative notes, discuss what the presentation does or does not reveal without fabricating character claims. If no creator notes were provided, return an object with notApplicable set to 'No creator notes supplied.' rather than inventing notes. Write one to three substantive, natural paragraphs, not a bullet list, grade, checklist or bland summary.",
    "schema": "1-3 substantive natural paragraphs offering an evidence-based independent reflection on the creator's notes versus the actual character; never a score or recap"
  },
  {
    "id": "designConsiderations",
    "label": "Design Considerations",
    "blurb": "Optional, unscored implementation analysis. No manufactured tradeoffs.",
    "ask": "designConsiderations (Design Considerations): Identify ONLY actual implementation choices in this card that demonstrably advance one relevant runtime objective while limiting another relevant runtime objective. Each entry must point to a specific card instruction or configuration and explain BOTH concrete effects. Personality, quietness, passivity, low initiative, user-led pacing, genre, pre-established romance, narrow scope, target audience and lack of a different premise are NEVER tradeoffs by themselves. Do not manufacture a tension just to complete this module, turn ordinary characterization into a technical compromise, repeat scored defects, or speculate about missing frontend support. Return 0–3 concise evidence-based observations. A card with no evidenced implementation tension earns [] without criticism. This module is non-scoring and is not a request for alternative character premises.",
    "schema": [
      "0–3 concise evidenced implementation tensions, or [] if none"
    ]
  },
  {
    "id": "greetingBreakdown",
    "label": "Per-Greeting Report Card",
    "blurb": "Every greeting graded on its own — first message and each alternate, judged as if it were the only one.",
    "ask": GREETING_ASSESSMENT+"\ngreetingBreakdown: one entry per supplied greeting manifest ID, in manifest order, copying its id and label exactly. Only a card with zero greetings receives []. For one greeting return one entry. Scores remain module-local.",
    "schema": [
      {
        "id": "exact stable ID from the greeting manifest",
        "label": "greeting's own label, in supplied order",
        "score": "NUMBER 0-10; higher is better; module-local only",
        "register": "register this greeting teaches",
        "notes": "2-3 sentences: accomplishment and objective failures, if any"
      }
    ],
    "warning": "Adds one graded entry per greeting. Uses the main audit request unless Send greetings separately? is on, which adds one request per greeting only for cards with multiple greetings. Zero or one greeting always stays in the main call."
  }
];

export function normalizeModules(value) {
  return IMMERSION_MODULES.filter(m => Array.isArray(value) && value.includes(m.id)).map(m => m.id);
}
export function moduleTemplate(selected = [], {greetings,hasCreatorNotes} = {}) {
  const ids = normalizeModules(selected);
  return Object.fromEntries(IMMERSION_MODULES.filter(m => ids.includes(m.id)).map(m => [m.id,
    m.id==='creatorNotesNotes'&&hasCreatorNotes===false?{notApplicable:'No creator notes supplied.'}:
    m.id==='greetingBreakdown'&&Array.isArray(greetings)?greetings.map(g=>({...m.schema[0],id:g.id,label:g.label})):m.schema]));
}
export function modulePrompt(selected = []) {
  const ids = normalizeModules(selected);
  if (!ids.length) return "";
  return [
    "OPTIONAL IMMERSION MODULES (USER-SELECTED): These are illustrative interpretations, not canon, actual roleplay tests, or scoring evidence. Never use generated scenes, reactions, or module-local greeting scores to justify or change core, specialist, slop, or overall scores. Infer plausible behavior without requiring the author to script it. Adapt modern concepts to the card's universe. For a roster/world card, name the supported character(s) being portrayed; do not invent a personality for the setting itself. If an immersion request (excluding per-greeting reports and Design Considerations) has no applicable subject, return {\"notApplicable\":\"specific reason\"} for that module instead of its normal shape. Never use this for a difficult but applicable subject. For Design Considerations, no actual tension means [], not notApplicable.",
    "Complete the main audit before the selected extras. The general three-entry list limit does not apply to these modules; follow each selected module's requested count and keep entries concise.",
    ...IMMERSION_MODULES.filter(m => ids.includes(m.id)).map(m => m.ask)
  ].join("\n");
}

// Bad optional output should not throw away an otherwise valid scored audit.
// Copy only selected, validated fields; unsolicited modules never reach exports.
function validateValue(value, shape, path) {
  if (path.endsWith(".score")) {
    if (typeof value !== "number" || !Number.isFinite(value) || value < 0 || value > 10) throw new Error(path);
    return value;
  }
  if (typeof shape === "string") {
    if (typeof value !== "string" || !value.trim()) throw new Error(path);
    return value;
  }
  if (Array.isArray(shape)) {
    if (!Array.isArray(value)) throw new Error(path);
    return value.map((item, i) => validateValue(item, shape[0], path + "." + i));
  }
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error(path);
  return Object.fromEntries(Object.entries(shape).map(([key, child]) => [key, validateValue(value[key], child, path + "." + key)]));
}
export function validateModules(report, selected = [], {greetings,hasCreatorNotes}={}) {
  const ids = normalizeModules(selected), fields = {}, warnings = [];
  for (const mod of IMMERSION_MODULES.filter(m => ids.includes(m.id))) {
    try {
      const value=report[mod.id];
      // Missing creator metadata must never cause speculative reflection or a spurious warning.
      if(mod.id==='creatorNotesNotes'&&hasCreatorNotes===false){
        fields[mod.id]={notApplicable:'No creator notes supplied.'};continue;
      }
      if(mod.id==='greetingBreakdown'&&Array.isArray(greetings))fields.greetingBreakdownExpected=greetings.length;
      if(mod.id!=='greetingBreakdown'&&mod.id!=='designConsiderations'&&typeof value?.notApplicable==='string'&&value.notApplicable.trim()){
        fields[mod.id]={notApplicable:value.notApplicable};continue;
      }
      if(mod.id==='greetingBreakdown'&&Array.isArray(greetings)){
        if(!Array.isArray(value))throw new Error('expected a greeting list');
        const valid=[];
        for(const greeting of greetings){
          const matches=value.filter(v=>v?.id===greeting.id);
          try{
            if(matches.length!==1||matches[0].label!==greeting.label)throw new Error();
            valid.push(validateValue(matches[0],mod.schema[0],mod.id));
          }catch{warnings.push(mod.label+': missing or invalid entry for '+greeting.label+' ('+greeting.id+').');}
        }
        if(value.some(v=>!greetings.some(g=>g.id===v?.id)))warnings.push(mod.label+': unknown greeting IDs were discarded.');
        fields[mod.id]=valid;
        if(valid.length!==greetings.length)fields.greetingBreakdownIncomplete=true;
        continue;
      }
      const validated=validateValue(value,mod.schema,mod.id);
      if(mod.id==='topSongs'&&validated.length!==5)throw new Error('expected exactly five songs');
      if(mod.id==='designConsiderations'&&validated.length>3)throw new Error('expected zero to three considerations');
      if(mod.id==='shoppingList'&&(validated.items.length<5||validated.items.length>8))throw new Error('expected five to eight items');
      fields[mod.id]=validated;
    } catch { warnings.push(mod.label + ": the model omitted this section or returned invalid content/counts. No automatic retry was sent."); }
  }
  return ids.length ? {...fields, optionalModules:ids, optionalWarnings:warnings} : {};
}

// Shared content for HTML and Markdown, so neither export drops an extra.
export function optionalSections(report) {
  const sections = [];
  for (const {id, label} of IMMERSION_MODULES) {
    const v = report[id];
    if (v == null) continue;
    let paragraphs = [], items = [];
    if(v.notApplicable) paragraphs=["Not applicable: "+v.notApplicable];
    else if (typeof v === "string") paragraphs = id==='creatorNotesNotes' ? v.split(/\n\s*\n/).map(p=>p.trim()).filter(Boolean) : [v];
    else if (id === "shoppingList") { items = v.items; paragraphs = [v.notes]; }
    else if (id === "topSongs") items = v.map(s => s.title + " — " + s.artist + ": " + s.vibe);
    else if (id === "designConsiderations") { items = v; if (!v.length) paragraphs = ["No evidenced implementation tensions found."]; }
    else if (id === "greetingBreakdown") {
      items = v.map(g => g.label + " · " + g.score + "/10 · " + g.register + ": " + g.notes);
      if(Number.isInteger(report.greetingBreakdownExpected))paragraphs=["Graded "+v.length+" of "+report.greetingBreakdownExpected+" supplied greetings."];
      if (!v.length) paragraphs.push(report.greetingBreakdownIncomplete?"No valid greeting entries returned.":"No greeting text supplied.");
    } else {
      const labels = {
        howTheyDie:"Projected demise", obituary:"Obituary", sad:"Sad", angry:"Angry", happy:"Happy", grief:"Grief", comedy:"Comedy",
        inconvenience:"Inconvenience", beat:"The moment", trivial:"Trivial irritation", personal:"Personal hurt", denied:"Claims it doesn't bother them"
      };
      paragraphs = Object.entries(v).map(([key, text]) => (labels[key] || key) + ": " + text);
    }
    sections.push({id, title:label, paragraphs, items});
  }
  return sections;
}
