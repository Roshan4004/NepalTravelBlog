# Celery App for Asynchronous Task Scheduling (AI Blog + Avatar Automation)

This branch contains a Celery-based microservice designed to run long-running AI tasks in the background. It mirrors what would otherwise be handled by periodic cron jobs and simulates a production-ready task queue setup.

---

## 🧠 What This Celery App Does

This service automates:

* ✍️ **AI blog post generation** (English + Nepali via translation)
* 🖼️ **Image generation** using Gemini AI
* 🔊 **Voice synthesis** in both English & Nepali using `gTTS`
* 🎵 **Audio conversion** to `.wav` using `ffmpeg`
* ☁️ **Cloud upload** (to Cloudinary) for all assets
* 🤖 **Lip-sync animation** with Rhubarb via secondary server
* 📬 **Final blog posting** with `for_avatar` payload to main API

All these happen **asynchronously**, offloading compute-heavy tasks from the main app.

---

## 🚀 Why a Separate Celery Service?

1. **Performance**: Keeps your main app responsive by offloading heavy tasks.
2. **Modularity**: Easier to maintain, test, and scale this logic separately.
3. **Scalability**: Future-proof — can plug into any Django or FastAPI backend as needed.

---

## 🐳 Running the Celery App via Docker

### Option 1: Pull from Docker Hub

```bash
docker pull roshan4004/celery-api-caller\:latest

# Then run as needed

```

---

### Option 2: Build Locally

```bash
git clone -b celery\_seperate [https://github.com/your-repo.git](https://github.com/your-repo.git)
cd your-repo
docker-compose up --build
```

---

## ⚙️ Environment Configuration

Create an `.env` file with:

```env
REDIS\_URL=redis\://\:password\@hostname\:port/0
BLOG\_API\_URL=[https://your-api.com/blog/post](https://your-api.com/blog/post)
AVATAR\_API=[https://your-api.com/voice/trigger](https://your-api.com/voice/trigger)
GEMINI\_API\_KEY=your-key
CLOUDINARY\_CLOUD\_NAME=your-name
CLOUDINARY\_API\_KEY=your-key
CLOUDINARY\_API\_SECRET=your-secret
BLOG\_GEN\_SECRET=some-secret-to-validate-trigger
```

You may also need to:

* Install **FFmpeg** (for audio conversion)
* Have **rhubarb-lip-sync** installed on the avatar server
* Use **ngrok** or public IP if calling localhost APIs across services

---

## 📝 Notes

* Redis is required for Celery to manage the task queue.
* This app is intentionally separated from the main Django service to show clean microservice-style architecture.
* The actual background logic was originally executed via a cloud-based cronjob service but refactored here to demonstrate Celery usage for portfolio/production purposes.

---

## 📁 Project Structure

```
celery\_app/
├── tasks.py            # All background job logic
├── celery.py           # Celery app config
├── Dockerfile
├── requirements.txt
├── .env
```

✅ This setup is ready to plug into a full backend or run standalone as a background microservice.
