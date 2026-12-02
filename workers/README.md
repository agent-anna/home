# Agent Anna - Azure Speech Worker

This Worker keeps the Azure Speech key on the server. Never put the key in GitHub Pages, the HTML app, or a browser field.

## 1. Create the Cloudflare Worker

Create a Worker named `agent-anna-speech` and paste the contents of `azure-speech-worker.js`.

## 2. Set the Worker configuration

In Worker Settings -> Variables and Secrets, add:

- Secret: `AZURE_SPEECH_KEY` = the key from your Azure Speech resource.
- Variable: `AZURE_SPEECH_REGION` = the resource region, for example `eastus` or `southeastasia`.
- Variable: `AZURE_SPEECH_ENDPOINT` = the resource endpoint base URL from Azure, for example `https://YOUR-RESOURCE.cognitiveservices.azure.com`.

Do not include the path `/tts/cognitiveservices/voices/list` in the endpoint variable.

## 3. Add a rate limit before public use

The Worker supports an optional Cloudflare rate-limiting binding named `SPEECH_LIMITER`. Configure a rate limit binding for that name in Cloudflare (for example, 30 requests per minute per IP). The Worker checks it on every `POST /speak`.

The browser-origin check is not authentication and does not prevent direct scripted requests. A rate limit is strongly recommended because speech synthesis is billable.

## 4. Connect the Social Studio

After deploying, copy the Worker URL, for example `https://agent-anna-speech.YOUR-SUBDOMAIN.workers.dev`.

Open the Social Studio, enter that URL in the TTS service endpoint field, save it if the app offers a save setting, then click **Load ALL Azure voices**.

- `GET /voices` returns the live voice list for the configured Azure Speech resource, including locale, gender, voice type and available voice metadata.
- `POST /speak` returns an MP3.
- `GET /health` checks that the Worker is reachable.

Microsoft documents more than 400 voices across more than 140 languages and variants. The live list is resource/region dependent, so the Worker returns every voice available to the configured Speech resource/region; it can include standard, neural and multilingual voices. The app's search and gender filters then work over the live results. See [Microsoft's current voice list](https://learn.microsoft.com/en-us/azure/cognitive-services/speech-service/language-support) and [REST API reference](https://learn.microsoft.com/en-us/azure/cognitive-services/speech-service/rest-text-to-speech).

## 5. Azure prerequisites

Create an Azure AI Speech resource and copy its key, region and endpoint from Keys and Endpoint. Charges may apply to synthesis. Review current Azure Speech pricing before generating large batches.
