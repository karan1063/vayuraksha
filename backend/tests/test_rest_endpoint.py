import dotenv, os, httpx, json
dotenv.load_dotenv('backend/.env')
key = os.getenv('LLM_API_KEY').strip()
url = f'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-lite:generateContent?key={key}'
headers = {'Content-Type': 'application/json'}
payload = {
    'contents': [{'role': 'user', 'parts': [{'text': 'Return JSON with ok: true'}]}],
    'system_instruction': {'parts': [{'text': 'You are a test assistant.'}]},
    'generationConfig': {'response_mime_type': 'application/json'}
}
with httpx.Client(timeout=30.0) as client:
    resp = client.post(url, headers=headers, json=payload)
    print('REST HTTP status:', resp.status_code)
    if resp.status_code == 200:
        print('REST text:', resp.json()['candidates'][0]['content']['parts'][0]['text'])
    else:
        print('REST text:', resp.text[:200])
