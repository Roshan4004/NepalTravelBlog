import os
import re
import base64
import requests
import subprocess
from gtts import gTTS
from dotenv import load_dotenv
from celery_app import app
import cloudinary.uploader
import cloudinary

load_dotenv()
cloudinary.config(
    cloud_name=os.getenv("CLOUD_NAME"),
    api_key=os.getenv("CLOUD_API_KEY"),
    api_secret=os.getenv("CLOUD_API_SECRET")
)

API_KEY = os.getenv("GEMINI_KEY")
API_ENDPOINT = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key={API_KEY}"

GET_TITLES_URL = os.getenv("GET_TITLES")
POST_BLOG_URL = os.getenv("POST_AI")
RHUBARB_SERVER_URL = os.getenv("RHUBARB_BATCH_ENDPOINT")

def exec_command(command):
    result = subprocess.run(command, shell=True, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
    if result.returncode != 0:
        raise Exception(result.stderr.decode())
    return result.stdout.decode()

def get_blog_titles():
    try:
        response = requests.get(GET_TITLES_URL)
        response.raise_for_status()
        return response.json().get("data", [])
    except Exception as e:
        print(f"Failed to fetch titles: {e}")
        return []

def parse_ai_response(response):
    title = re.search(r'### Blog Title:\n(.+?)(?=\n###)', response, re.DOTALL).group(1).strip()
    address = re.search(r'### Blog Address:\n(.+?)(?=\n###)', response, re.DOTALL).group(1).strip()
    content = re.search(r'### Blog Content:\n(.+?)(?=\n###)', response, re.DOTALL).group(1).strip()
    image_prompt = re.search(r'### Image Generation Prompt:\n(.+?)(?=\n\n|$)', response, re.DOTALL).group(1).strip()
    return {"title": title, "address": address, "content": content, "image_prompt": image_prompt}

def call_gemini(prompt):
    headers = {"Content-Type": "application/json"}
    data = {"contents": [{"parts": [{"text": prompt}]}]}
    response = requests.post(API_ENDPOINT, headers=headers, json=data)
    response.raise_for_status()
    return response.json()['candidates'][0]['content']['parts'][0]['text']

def generate_blog_content(blog_titles):
    prompt = f"""
Write a blog post about any specific location in Nepal, focusing on a detailed, lesser-known aspect or experience of the place, not just general information. For example, instead of "Visit to Pokhara," focus on a specific experience like "Pokhara's Lakeside Cafes during Sunrise."

Do NOT write about the following topics, as blogs on these have already been written:
- {blog_titles}

Make sure to follow these guidelines:
- Write the blog in a descriptive, engaging, and informative style.
- Provide a **unique title** for the blog.
- Specify the **exact address or location** of the place being described, so readers know where it is. Don't make address too long. It should be short but acurate.
- Avoid general descriptions and focus on unique experiences, hidden gems, or specific local attractions within Nepal.
- Include relevant historical, cultural, or natural information that adds depth to the description.
-For bolding and spacing in content section, write in HTML. Do not use markdown
-The blog should be like an essay, with a clear paragraphs for introduction, body, and conclusion. Don't use pointwise format.

In addition to the blog content, also generate a **prompt for an AI image generator** that will capture the essence of the place you’re writing about. This prompt should help the AI generate a realistic and context-appropriate image.

Output Format:
### Blog Title:
[Title of the blog]

### Blog Address:
[Location/address details of the place being described]

### Blog Content:
[The actual blog content. Write in HTML for bold and paragraph change.]

### Image Generation Prompt:
[Provide a highly specific, vivid, and detailed image prompt that describes the scene, ambiance, or key features of the place.]
"""
    try:
        text = call_gemini(prompt)
        return parse_ai_response(text)
    except Exception as e:
        print(f"AI generation failed: {e}")
        return None

def generate_image(image_prompt):
    try:
        url = f"https://image.pollinations.ai/prompt/{image_prompt}?width=768&height=800&model=FLUX&seed=1"
        response = requests.get(url)
        response.raise_for_status()
        return base64.b64encode(response.content).decode("utf-8")
    except Exception as e:
        print(f"Image generation failed: {e}")
        return None

def translate_to_nepali(content_html):
    prompt=f"""
    Translate the following English blog post content into **Nepali**.

    **Instructions:**
    1.  Provide only the translated Nepali content. Do not include any additional messages or conversational text.
    2.  **Remove all HTML tags** from the original content before translation.
    3.  Maintain the original paragraph structure in the Nepali translation.
    4.  For place names mentioned in the blog, ensure they are translated with their **correct Nepali spellings**. If necessary, search for the accurate Nepali transliteration (e.g., "Syangja" should be "स्याङ्जा").

    **BLOG CONTENT TO TRANSLATE:**
    {content_html}
    """
    try:
        return call_gemini(prompt)
    except Exception as e:
        print(f"Translation failed: {e}")
        return ""

def text_to_audio_chunks(text_blocks, lang_code):
    wav_files = []
    for i, text in enumerate(text_blocks):
        tts = gTTS(text=text, lang=lang_code)
        mp3_path = f"tts_{lang_code}_{i}.mp3"
        wav_path = f"tts_{lang_code}_{i}.wav"
        tts.save(mp3_path)
        exec_command(f"ffmpeg -y -i {mp3_path} {wav_path}")
        wav_files.append(wav_path)
    return wav_files

def send_to_rhubarb_server(wav_paths):
    try:
        encoded = []
        for wav in wav_paths:
            with open(wav, "rb") as f:
                encoded.append(base64.b64encode(f.read()).decode("utf-8"))
        res = requests.post(RHUBARB_SERVER_URL, json={"wav_files": encoded})
        res.raise_for_status()
        return res.json().get("json_base64_list", [])
    except Exception as e:
        print(f"Rhubarb sync failed: {e}")
        return []

def save_and_upload(json_base64_list, wav_paths, lang_index_offset):
    audio_urls = []
    morph_urls = []
    for i, encoded_json in enumerate(json_base64_list):
        json_path = f"morph_{lang_index_offset}_{i}.json"
        with open(json_path, "wb") as f:
            f.write(base64.b64decode(encoded_json))
        mp3_path = wav_paths[i].replace(".wav", ".mp3")

        audio = cloudinary.uploader.upload(mp3_path, resource_type="auto", folder="avatars")
        morph = cloudinary.uploader.upload(json_path, resource_type="auto", folder="avatars")

        audio_urls.append(audio["url"])
        morph_urls.append(morph["url"])
    return audio_urls, morph_urls

def clean_and_split(text):
    blocks = []
    for block in text.split("\n\n"):
        plain = re.sub(r'<[^>]*>', '', block).strip()
        if plain:
            blocks.append(plain)
    return blocks

def post_blog(title, content, address, image_base64, for_avatar):
    payload = {
        "title": title,
        "content": content,
        "local_body": address,
        "main_img": image_base64,
        "for_avatar": for_avatar
    }
    try:
        res = requests.post(POST_BLOG_URL, json=payload)
        res.raise_for_status()
        print("Posted successfully!")
        return res.text
    except Exception as e:
        print(f"Blog POST failed: {e}")
        return None

@app.task
def cron_blog_writer():
    titles = get_blog_titles()
    if titles is None:
        return "No titles fetched"

    blog = generate_blog_content(titles)
    if not blog:
        return "Blog generation failed"

    image = generate_image(blog["image_prompt"])
    if not image:
        return "Image generation failed"

    en_blocks = clean_and_split(blog["content"])
    en_wavs = text_to_audio_chunks(en_blocks, "en")
    en_jsons = send_to_rhubarb_server(en_wavs)
    en_audio, en_morph = save_and_upload(en_jsons, en_wavs, 0)

    np_text = translate_to_nepali(blog["content"])
    np_blocks = clean_and_split(np_text)
    np_wavs = text_to_audio_chunks(np_blocks, "ne")
    np_jsons = send_to_rhubarb_server(np_wavs)
    np_audio, np_morph = save_and_upload(np_jsons, np_wavs, 2)

    for_avatar = [en_audio, en_morph, np_audio, np_morph]
    return post_blog(blog["title"], blog["content"], blog["address"], image, for_avatar)

