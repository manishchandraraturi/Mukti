# deployment.md — DEPLOYMENT

Owner: Manish. Hosting: Render free web service (Docker). **Verified (Dec 2026 search):** Render runs Docker from a GitHub repo, free web services sleep after 15 minutes without traffic, and the filesystem is ephemeral (local SQLite is lost on redeploy, restart or sleep). **UNVERIFIED:** monthly free instance hours, whether a payment card is asked, memory limit (a community note says 512 MB), build minutes. Check the Render dashboard before relying on any of them.

## 1. Consequences for the design
- The app reseeds demo data on every start (docs/schema.md section 4).
- Cold start takes 30 to 60 seconds: always open the URL 2 minutes before recording or presenting.
- No PyTorch or heavy ML libraries in the image (memory). OCR is Tesseract; AI is the Gemini API.

## 2. Files
`Dockerfile` (multi-stage): stage 1 builds the frontend with Node; stage 2 is `python:3.11-slim`, installs `tesseract-ocr tesseract-ocr-eng tesseract-ocr-hin`, installs `backend/requirements.txt`, copies `backend/` and `frontend/dist`, and runs `uvicorn app.main:app --host 0.0.0.0 --port $PORT`. FastAPI serves the built frontend as static files. `render.yaml` defines one web service with `runtime: docker`, `healthCheckPath: /api/health`, and env vars (secrets set with `sync: false`).

## 3. Environment variables
Same names as docs/architecture.md section 9. Set in Render: `APP_ENV=production`, `DEMO_MODE=true`, `REQUIRE_VERIFIED_SECTIONS=true`, `AI_EXTRACTION_ENABLED=true`, `OCR_BACKEND=auto`, `GEMINI_API_KEY` (secret), `GEMINI_MODEL` (from AI Studio), `CORS_ORIGINS` (the Render URL), `ACCESS_PASSCODE` (optional), `MAX_UPLOAD_MB=10`. `DATABASE_URL` keeps its default.

## 4. Steps (Manish, phase P11)
1. Push main to GitHub; confirm CI is green.
2. Render dashboard → New → Web Service → connect the repo → Runtime Docker → plan Free.
3. Add the environment variables above (never in the repo).
4. Deploy; wait for build; open the URL in an incognito window.
5. Check `/api/health` shows truthful states; load the queue; run one analysis; download one PDF.
6. Put the URL in README and in the Stage 2 document.
7. Write the warm-up routine in docs/demo-script.md.
8. Record real costs in docs/startup-viability.md.
## 5. Domain
No custom domain. The `onrender.com` URL is enough.
## 6. Rollback
Render dashboard → Deploys → redeploy a previous successful build. Tag `v1.0` only after the video is recorded against the final build.
