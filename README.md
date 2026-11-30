# Kidney Spice Meal Mate

Build a clean, mobile-friendly voice-first web application called "Kidney Meal Mate" for Chronic Kidney Disease (CKD) patients and caregivers in India.

Features to include:

1. A welcoming home screen with a large, prominent central Microphone button ("Tap to Speak Your Labs & Ingredients") plus a quick-fill demo button ("Try Sample Patient: Stage 4 CKD, High Potassium") so judges can test it in one click.

2. Use the browser's built-in Web Speech API so users can actually speak their CKD stage, lab values (Sodium, Potassium, Phosphorus, Protein), and raw kitchen ingredients into the microphone, and also allow text editing.

3. An intelligent meal analyzer engine that categorizes spoken Indian ingredients (such as potato, spinach, tomato, bottle gourd/lauki, ridge gourd, moong dal, paneer, rice, apple, banana) into three color-coded sections:

   • GREEN (Safe to Use)

   • YELLOW (Use with Caution + specific Indian leaching instructions like peeling, dicing, and double-boiling potatoes to reduce potassium)

   • RED (Strictly Avoid based on their high potassium/sodium/phosphorus levels)

4. Automatically generate a complete, safe Indian home-cooked meal recipe using only the Green/Yellow ingredients, showing estimated sodium, potassium, phosphorus, and protein per serving.

5. Add a "Read Aloud" speaker button using browser Text-to-Speech so elderly patients or cooks can listen to the ingredient warnings and recipe hands-free.

6. Include a clear medical disclaimer at the bottom stating this is an educational tool and users should consult their nephrologist. Use a calming teal and white medical theme with large, easy-to-read fonts

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/ff559afe-bd9f-45da-938e-9c90d6866042).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Run with Docker Compose

Install [Docker Desktop](https://www.docker.com/products/docker-desktop/) or Docker Engine with the Compose v2 plugin, then run:

```sh
cp .env.example .env.local
# Add your Lovable API key to .env.local if you want AI-powered meal analysis.
docker compose up --build
```

Open **http://localhost:3000**. The app interface works without a key, but AI-powered meal analysis requires `LOVABLE_API_KEY`. The `.env.local` file is excluded from Git and from the Docker build.

To use another host port:

```sh
APP_PORT=8080 docker compose up --build
```

To stop the app:

```sh
docker compose down
```

### Development with live reload

The development override mounts your source files into the container:

```sh
docker compose -f compose.yaml -f compose.dev.yaml up --build
```

The production image builds a standalone Node server in `.output` and runs it as a non-root user. No database or other Compose service is required.

## Development without Docker

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
