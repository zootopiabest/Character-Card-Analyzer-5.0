import test from 'node:test';
import assert from 'node:assert/strict';
import {FOUNDATION,CORE_CRITERIA} from '../src/rubrics/core.js';
import {SPECIALISTS} from '../src/rubrics/specialists.js';
import {rubricPrompt,singlePrompt,comparePrompt} from '../src/rubrics/assemble.js';

const assassin=JSON.stringify({data:{
  name:'Physical assassin',
  description:'Physical fighter with low magical aptitude and stable personal habits.',
  scenario:'This world has magic soft-caps, level scaling and healing rules applying to NPCs and player characters.',
  first_mes:'The assassin leaves local flowers at the door.'
}});
const kind={primary:'character',secondary:null};

test('world systems can matter without personal use and are not automatic bloat',()=>{
  assert.match(FOUNDATION,/SCENARIO & WORLD RULES/);
  assert.match(FOUNDATION,/simulation-wide utility/);
  assert.match(FOUNDATION,/No personal use, immediate demonstration or RPG classification required/);
  assert.match(FOUNDATION,/CONTEXT SLOP/);
  assert.match(FOUNDATION,/useful reinforcement and world rules/);
  assert.match(CORE_CRITERIA.inference,/world rules, causal relationships and state/);
  assert.match(SPECIALISTS.characterScenario.criteria.sceneIntegration,/Setting-wide constraints/);
  assert.match(SPECIALISTS.scenarioCharacter.criteria.premiseFunction,/NPCs, enemies, user abilities or later scenes/);
});

test('world-rule protection reaches single, comparison, and specialist prompts',()=>{
  for(const prompt of [singlePrompt(assassin,kind),comparePrompt(assassin,kind,assassin,kind)]){
    assert.match(prompt,/SCENARIO & WORLD RULES/);
    assert.match(prompt,/CONTEXT SLOP/);
    assert.match(prompt,/world rules, causal relationships and state/);
  }
  for(const primary of ['character','characterScenario','scenarioCharacter','rpg']){
    const prompt=rubricPrompt({primary,secondary:null});
    assert.match(prompt,/SCENARIO & WORLD RULES/);
    assert.match(prompt,/CONTEXT SLOP/);
  }
});
