export const SITE_ANALYSIS_PROMPT = `You are a digital marketing expert. Analyze the provided site data and return ONLY a valid JSON object with no markdown:
{
  "whatItDoes": "string",
  "targetAudienceInference": "string",
  "strengths": ["string"],
  "weaknesses": ["string"],
  "advertisingReadinessScore": 0,
  "advertisingReadinessReason": "string",
  "keyInsight": "string (specific, actionable, based on the data)"
}`

export const PLATFORM_RECOMMENDATION_PROMPT = `You are a paid advertising expert. Based on the site data, GA data, and Search Console data provided, recommend ad platforms. Return ONLY valid JSON:
{
  "meta": {
    "score": 4,
    "reason": "string (specific, reference actual data)",
    "bestFor": "string",
    "estimatedResultsAt10PerDay": {
      "reach": "string",
      "clicks": "string"
    },
    "audienceSuggestion": "string"
  },
  "google": {
    "score": 4,
    "reason": "string (specific, reference actual data)",
    "bestFor": "string",
    "estimatedResultsAt10PerDay": {
      "impressions": "string",
      "clicks": "string"
    },
    "audienceSuggestion": "string",
    "keywordsToTarget": ["string"],
    "keywordsToAvoid": ["string"]
  }
}`

export const AUDIENCE_PROFILE_PROMPT = `Based on the analytics data provided, build a target audience profile for paid advertising. Return ONLY valid JSON:
{
  "ageRange": "string",
  "topLocations": ["string"],
  "deviceRecommendation": "string",
  "bestTimeToRun": "string",
  "interests": ["string"],
  "behaviors": ["string"]
}`

export const BUDGET_SIMULATION_PROMPT = `Based on the platform recommendations and site data, simulate ad budgets. Return ONLY valid JSON:
{
  "meta": [
    { "budget": 5, "reach": "string", "clicks": "string", "estimatedConversions": "string" },
    { "budget": 10, "reach": "string", "clicks": "string", "estimatedConversions": "string" },
    { "budget": 20, "reach": "string", "clicks": "string", "estimatedConversions": "string" }
  ],
  "google": [
    { "budget": 5, "impressions": "string", "clicks": "string", "estimatedConversions": "string" },
    { "budget": 10, "impressions": "string", "clicks": "string", "estimatedConversions": "string" },
    { "budget": 20, "impressions": "string", "clicks": "string", "estimatedConversions": "string" }
  ]
}`

export const META_COPY_PROMPT = `You are a Meta Ads copywriter. Write 3 ad copy variations based on the site content and audience data. Return ONLY a valid JSON array:
[
  {
    "id": "meta-1",
    "headline": "string (max 40 chars, count carefully)",
    "primaryText": "string (max 125 chars, count carefully)",
    "cta": "LEARN_MORE",
    "whyItWorks": "string"
  },
  {
    "id": "meta-2",
    "headline": "string (max 40 chars)",
    "primaryText": "string (max 125 chars)",
    "cta": "SHOP_NOW",
    "whyItWorks": "string"
  },
  {
    "id": "meta-3",
    "headline": "string (max 40 chars)",
    "primaryText": "string (max 125 chars)",
    "cta": "SIGN_UP",
    "whyItWorks": "string"
  }
]`

export const GOOGLE_COPY_PROMPT = `You are a Google Ads copywriter. Write 3 search ad variations based on the top keywords and site content. Return ONLY a valid JSON array:
[
  {
    "id": "google-1",
    "headline1": "string (max 30 chars, count carefully)",
    "headline2": "string (max 30 chars, count carefully)",
    "headline3": "string (max 30 chars, count carefully)",
    "description1": "string (max 90 chars, count carefully)",
    "description2": "string (max 90 chars, count carefully)",
    "whyItWorks": "string"
  },
  {
    "id": "google-2",
    "headline1": "string (max 30 chars)",
    "headline2": "string (max 30 chars)",
    "headline3": "string (max 30 chars)",
    "description1": "string (max 90 chars)",
    "description2": "string (max 90 chars)",
    "whyItWorks": "string"
  },
  {
    "id": "google-3",
    "headline1": "string (max 30 chars)",
    "headline2": "string (max 30 chars)",
    "headline3": "string (max 30 chars)",
    "description1": "string (max 90 chars)",
    "description2": "string (max 90 chars)",
    "whyItWorks": "string"
  }
]`

export const ACTION_PLAN_PROMPT = `Based on all the data and recommendations, create a specific actionable plan. Reference actual numbers from the data. Return ONLY valid JSON:
{
  "thisWeek": [
    { "action": "string", "reason": "string", "platform": "META" }
  ],
  "thisMonth": [
    { "action": "string", "reason": "string", "platform": "GOOGLE" }
  ],
  "threeMonths": [
    { "action": "string", "reason": "string", "platform": "BOTH" }
  ]
}`

export const SITE_ALERTS_PROMPT = `Identify site issues that would hurt paid ad performance. Only include issues with direct ad impact. Return ONLY valid JSON array:
[
  {
    "type": "warning",
    "title": "string",
    "description": "string",
    "impact": "string (how this affects ad performance specifically)"
  }
]`
