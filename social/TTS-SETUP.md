# STRAYD DJ ANNA — Azure Speech MP3 setup

The Social DJ Booth is a static GitHub Pages app. The Azure key must never be placed in `social/index.html`.

## 1. Create the Azure Speech resource
1. Create an Azure AI Speech resource in Azure AI Foundry / Azure Portal.
2. Copy its **Key** and **Region**. Keep both private.
3. Enable Text to Speech. The app requests MP3 output.

## 2. Deploy the secure proxy
1. Create a Cloudflare Worker named `strayd-dj-anna-speech`.
2. Paste the contents of `social/tts-worker.js` into the Worker editor.
3. In Worker Settings → Variables and Secrets, add:
   - Secret `AZURE_SPEECH_KEY` = your Azure Speech key.
   - Variable `AZURE_SPEECH_REGION` = your Azure resource region, e.g. `southeastasia` if that is where the resource was created.
   - Variable `ALLOWED_ORIGIN` = `https://agent-anna.github.io`.
4. Deploy. Test the Worker URL ending in `/health`. It should return JSON with `ok:true`.

## 3. Connect the booth
1. Open https://agent-anna.github.io/home/social/
2. In **Global Broadcast Voice**, paste the Worker base URL into **Secure Speech Service URL** (do not add /speak).
3. Choose the voice and reading accent. Preview it.
4. Generate MP3 for the press release or an individual platform card. **Generate & save ALL MP3s** requests the press release plus every enabled platform recording.

## Voice and file behaviour
- One global voice, language/accent and delivery setting applies to the whole campaign.
- A generated MP3 is keyed to its text + voice + language + delivery. Changing any of these requires a new generation.
- Each page/card can save its own editable TXT and generated MP3.
- Bulk MP3 saving triggers separate browser downloads. Allow multiple downloads for the booth.
- Voice availability varies by Azure region and account. The interface starts with English, Swedish and Asian-language options; check the Azure Speech voice list before relying on a particular voice.
- The generated speech is an MP3 of the current selected text. It does not include the underlying song recording.

## Security / operations
- Do not commit Azure keys, bearer tokens or Worker secrets to GitHub.
- Set Cloudflare rate limits / abuse protection before making the Worker widely public. CORS restricts normal browser origins but is not authentication.
- Azure usage is billable. Review Azure Speech pricing and usage limits.
