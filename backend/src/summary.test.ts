import assert from 'node:assert/strict'
import { test } from 'node:test'
import { GenerateRequestSchema } from './schemas'
import { buildPrompt } from './prompt'

test('summary is optional and validation preserves existing required fields', () => {
  const withoutSummary = GenerateRequestSchema.safeParse({
    storyTitle: 'Existing title',
    acceptanceCriteria: 'Existing criteria'
  })
  assert.equal(withoutSummary.success, true)

  const missingRequiredFields = GenerateRequestSchema.safeParse({
    summary: 'Optional summary'
  })
  assert.equal(missingRequiredFields.success, false)
})

test('summary is accepted and added to the prompt as a Summary section', () => {
  const request = GenerateRequestSchema.parse({
    storyTitle: 'Login',
    summary: '  Users can authenticate securely  ',
    acceptanceCriteria: 'Valid credentials succeed',
    description: 'Existing description',
    additionalInfo: 'Existing additional information'
  })

  const prompt = buildPrompt(request)
  assert.match(prompt, /Summary:\nUsers can authenticate securely/)
  assert.match(prompt, /Story Title: Login/)
  assert.match(prompt, /Acceptance Criteria:\nValid credentials succeed/)
  assert.match(prompt, /Description:\nExisting description/)
  assert.match(prompt, /Additional Information:\nExisting additional information/)
})

test('empty summary is omitted without changing existing prompt sections', () => {
  const request = GenerateRequestSchema.parse({
    storyTitle: 'Checkout',
    summary: '   ',
    acceptanceCriteria: 'Payment completes',
    description: 'Existing description'
  })

  const prompt = buildPrompt(request)
  assert.doesNotMatch(prompt, /Summary:/)
  assert.match(prompt, /Story Title: Checkout/)
  assert.match(prompt, /Acceptance Criteria:\nPayment completes/)
  assert.match(prompt, /Description:\nExisting description/)
})
