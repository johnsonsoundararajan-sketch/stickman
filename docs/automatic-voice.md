# Automatic Voice Studio

The optional Google GenAI SDK runs locally. Only Google synthesis and discovery require internet. No cloud rendering is used.

1. Use an adult developer account in an eligible region and a dedicated Gemini API project without linked billing. Use only non-sensitive material. Google may review and use free-tier inputs and outputs for product improvement. See [terms](https://ai.google.dev/gemini-api/terms) and [pricing](https://ai.google.dev/gemini-api/docs/pricing). Stop if setup requests payment.
2. Use a Gemini API key restricted to the Generative Language API. For the independent cost check, the same project's API Keys API and Cloud Billing API must allow read access. The verifier needs apikeys.keys.lookup and permission to read project billing info. Do not grant billing modification privileges. If verification is unavailable, automatic synthesis stays blocked.
3. Supply GEMINI_API_KEY to the server through your secure environment. For automatic token renewal use authorized Google Application Default Credentials with the read permissions above. Leave TC_GOOGLE_ACCESS_TOKEN unset in that mode. Existing TC_GOOGLE_ACCESS_TOKEN takes precedence and must be refreshed manually. Restart the local server after environment changes. Keep secrets out of source files and chat.
4. Open Character voices. Review the Google processing notice, check consent and click Enable automatic voices once. This covers both languages and future characters on the same key. Archived Edge profiles are backed up. Saved manual and customized Gemini choices stay in place. If a candidate is unavailable, choose a custom voice for that speaker. Reset to default replaces only the selected character and language. Preview is optional for automatic assignments.
5. Confirm a story and use Generate Video. On quota or token failure, stop and retry only after reset or renewal. Project verification precedes every uncached request. Never link billing during use. Discovery confirms catalog access only. No automatic upgrade or substitution.

Microsoft Edge profiles remain archived. Microsoft's Azure prebuilt neural voice commercial rights require paid tier. No Edge automated export rights were verified.

