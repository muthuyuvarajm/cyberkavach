import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ARCHITECTURE_LAYERS,
  ARCHITECTURE_STAGES,
  filterGuideFaqs,
  getArchitectureStageSummary,
  getGuideToolById,
  GUIDE_FAQS,
  GUIDE_QUICK_STEPS,
  GUIDE_TOOL_WALKTHROUGHS,
  RISK_SCORE_BANDS,
} from './howToUseGuide';

test('GUIDE_QUICK_STEPS provides 3 clear sequential onboarding steps', () => {
  assert.equal(GUIDE_QUICK_STEPS.length, 3);
  assert.deepEqual(
    GUIDE_QUICK_STEPS.map((s) => s.num),
    ['01', '02', '03']
  );
  for (const step of GUIDE_QUICK_STEPS) {
    assert.ok(step.title.length >= 10);
    assert.ok(step.description.length >= 25);
  }
});

test('ARCHITECTURE_STAGES and ARCHITECTURE_LAYERS describe the end-to-end flow and offline bypass', () => {
  assert.equal(ARCHITECTURE_STAGES.length, 4);
  assert.equal(ARCHITECTURE_LAYERS.length, 3);

  const aiStage = ARCHITECTURE_STAGES.find((s) => s.id === 'ai_engine');
  assert.ok(aiStage);

  const onlineView = getArchitectureStageSummary(aiStage, false);
  assert.equal(onlineView.isBypassed, false);
  assert.match(onlineView.summary, /plain-language/i);

  const offlineView = getArchitectureStageSummary(aiStage, true);
  assert.equal(offlineView.isBypassed, true);
  assert.match(offlineView.summary, /zero data leaves your device/i);
  assert.ok(offlineView.highlights.some((h) => h.toLowerCase().includes('zero network')));
});

test('GUIDE_TOOL_WALKTHROUGHS covers all 6 core user workflows with concise steps', () => {
  const ids = GUIDE_TOOL_WALKTHROUGHS.map((t) => t.id);
  assert.deepEqual(ids, [
    'quick_check',
    'message',
    'url',
    'qr',
    'translate',
    'community',
  ]);
  for (const tool of GUIDE_TOOL_WALKTHROUGHS) {
    assert.ok(tool.steps.length >= 3, `Expected at least 3 steps for ${tool.id}`);
    assert.ok(tool.whenToUse.length >= 20);
    assert.ok(tool.exampleInput.length >= 10);
  }
  assert.equal(getGuideToolById('qr').targetModule, 'qr');
  assert.equal(getGuideToolById('translate').targetModule, 'translate');
});

test('RISK_SCORE_BANDS covers 0 to 100 contiguously with 1-5 segments', () => {
  assert.equal(RISK_SCORE_BANDS.length, 5);
  assert.equal(RISK_SCORE_BANDS[0].minScore, 0);
  assert.equal(RISK_SCORE_BANDS[RISK_SCORE_BANDS.length - 1].maxScore, 100);
  for (let i = 0; i < RISK_SCORE_BANDS.length; i += 1) {
    const band = RISK_SCORE_BANDS[i];
    assert.equal(band.segments, i + 1);
    if (i > 0) {
      assert.equal(band.minScore, RISK_SCORE_BANDS[i - 1].maxScore + 1);
    }
  }
});

test('filterGuideFaqs searches across questions, answers, and keywords case-insensitively', () => {
  assert.equal(filterGuideFaqs('').length, GUIDE_FAQS.length);
  const otpMatches = filterGuideFaqs('OTP');
  assert.ok(otpMatches.length >= 2);
  const offlineMatches = filterGuideFaqs('local-only');
  assert.equal(offlineMatches.length, 1);
  assert.equal(offlineMatches[0].id, 'offline-mode');
  assert.equal(filterGuideFaqs('zzzz-nonexistent-term').length, 0);
});
