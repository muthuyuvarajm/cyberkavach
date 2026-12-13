import test from 'node:test';
import assert from 'node:assert/strict';
import { classifyGeminiError, extractJsonFromModelText } from './geminiHelpers';

test('classifyGeminiError triggers failover on 429 RESOURCE_EXHAUSTED quota errors', () => {
  const result = classifyGeminiError(
    new Error('{"error":{"code":429,"status":"RESOURCE_EXHAUSTED","message":"Quota exceeded"}}')
  );
  assert.equal(result.shouldFailover, true);
  assert.equal(result.isQuotaExhausted, true);
});

test('classifyGeminiError triggers failover on 503 high demand and timeout aborts', () => {
  const overloaded = classifyGeminiError(new Error('503 UNAVAILABLE: high demand'));
  assert.equal(overloaded.shouldFailover, true);
  assert.equal(overloaded.isTransient, true);

  const aborted = classifyGeminiError(new Error('This operation was aborted'));
  assert.equal(aborted.shouldFailover, true);
  assert.equal(aborted.isTransient, true);
});

test('classifyGeminiError does not failover on invalid API key errors', () => {
  const invalidKey = classifyGeminiError(new Error('400 API_KEY_INVALID'));
  assert.equal(invalidKey.shouldFailover, false);
  assert.equal(invalidKey.isQuotaExhausted, false);
});

test('extractJsonFromModelText strips markdown json code fences and surrounding prose cleanly', () => {
  const fenced = '```json\n{"riskScore": 92, "scamType": "Phishing"}\n```';
  assert.equal(extractJsonFromModelText(fenced), '{"riskScore": 92, "scamType": "Phishing"}');

  const proseWrapped = 'Here is the analysis:\n{"ok": true, "score": 10}\nHope this helps!';
  assert.equal(extractJsonFromModelText(proseWrapped), '{"ok": true, "score": 10}');

  const plain = '  {"ok": true}  ';
  assert.equal(extractJsonFromModelText(plain), '{"ok": true}');
});

test('classifyGeminiError triggers failover on malformed JSON or empty model responses', () => {
  const syntaxErr = classifyGeminiError(new SyntaxError('Unexpected end of JSON input'));
  assert.equal(syntaxErr.shouldFailover, true);
  assert.equal(syntaxErr.isTransient, true);

  const invalidJson = classifyGeminiError(new Error('Invalid JSON returned by AI model'));
  assert.equal(invalidJson.shouldFailover, true);
  assert.equal(invalidJson.isTransient, true);
});
