# LifeDrop deployment and submission checklist

## A. MongoDB Atlas (your account)
1. Create a free MongoDB Atlas project and cluster.
2. Create a database user and allow your current IP in Network Access.
3. Copy the connection URI and replace the username/password safely.
4. Copy `backend/.env.example` to `backend/.env` and set `MONGO_URI`, a long random `JWT_SECRET`, `CLIENT_URL`, and the one private `ADMIN_*` account.
5. Never upload `.env` files or send the admin password to anyone.
6. Start the backend, then run `npm run seed --prefix backend` once on a fresh project database. This safely creates the eight hospital locations and adds sample donors, donations, requests, and inventory only when the relevant collections are empty. Existing records are not cleared.

## B. Local run and verification
```bash
npm install
npm run install:all
npm run dev --prefix backend
npm run dev --prefix frontend
```
Open `http://localhost:5173`; sign in using the configured admin account. Confirm that public registration is disabled and only the configured administrator can sign in. Test donor CRUD, request CRUD, donation add/edit/delete and stock changes. Run `npm test --prefix frontend` and `npm run build --prefix frontend`.

## C. GitHub (Activity 14)
Create your own repository, then from the LifeDrop root:
```bash
git init
git add .
git status
git commit -m "Initial LifeDrop project"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPOSITORY.git
git push -u origin main
```
After each meaningful feature/fix, commit and push again. The assignment asks for actual commit details; do not invent commit history. `.gitignore` excludes `.env*`, `node_modules/`, `dist/` and coverage.

## D. Render (Activity 17 / Lesson 9)
1. Push the code to GitHub and connect that repository in Render.
2. Create a **Web Service** for `backend`: Root Directory `backend`, Build Command `npm install`, Start Command `npm start`.
3. Add backend environment variables: `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL` (the final frontend URL), `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`. Render supplies `PORT`.
4. Create a **Static Site** for `frontend`: Root Directory `frontend`, Build Command `npm install && npm run build`, Publish Directory `dist`.
5. Set frontend build environment variable `VITE_API_URL` to `https://YOUR-BACKEND.onrender.com/api`.
6. Add the final frontend URL to backend `CLIENT_URL`, redeploy the backend, then test login and MongoDB read/write interactions on the live site.

## E. Docker (Activity 13)
Configure `backend/.env`, then run from project root:
```bash
docker compose up --build
```
Open `http://localhost:5173`. Stop with `Ctrl+C` and `docker compose down`. Docker Hub image publishing requires your own Docker Hub login and repository; use `docker images`, `docker tag`, and `docker push` with your own account name.

## F. Prototype, video and presentation
- Create a Figma (or teacher-approved tool) prototype using the screen plan in `PROTOTYPE_GUIDE.md`. Replace placeholders with your group's real names and work.
- Record a screen-capture video showing administrator login, donor/request/donation operations, the MongoDB collections changing, inventory business logic, the hospital selection and map location feature, and live deployment.
- Prepare the signed undertaking, source code, prototype, video, live URL, GitHub commits and viva explanation for e-learning submission.

**Do not submit until the local test/build, Atlas connection, live Render deployment and video have been personally verified.**
