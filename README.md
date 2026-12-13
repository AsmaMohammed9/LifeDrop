# LifeDrop — Blood Bank Management System

LifeDrop is a MERN-stack academic prototype for an administrator to manage blood donors, donations, blood requests, blood inventory, and a fixed network of eight hospital locations.

## Main technologies
- React 18 + Vite + React Router
- Redux Toolkit and Redux Persist
- Node.js + Express
- MongoDB + Mongoose
- Vitest + React Testing Library
- Docker + Docker Compose

## Updated access model
- **Administrator only:** there is no public registration and no normal-user account.
- The single administrator account is provisioned from `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` in `backend/.env` when the API starts.
- On startup, old non-admin accounts are removed so only the configured administrator can authenticate.
- Donor records are not login accounts. The administrator creates and manages donor records from Donor Management.
- All API routes except `/api/health` and `/api/auth/login` require a valid administrator session.

## Hospital location workflow
The system includes eight preconfigured hospital locations:
1. Bahla Hospital — Bahla
2. Nizwa Hospital — Nizwa
3. Izki Hospital — Izki
4. Samail Hospital — Samail
5. Ibri Hospital — Ibri
6. Khoula Hospital — Muscat
7. Ibra Hospital — Ibra
8. Sultan Qaboos Hospital — Salalah

When the administrator registers a donor, they select one hospital from the dropdown. The backend reads the hospital's saved coordinates and automatically stores the hospital reference, city, latitude, and longitude with the donor. No coordinates are manually entered for each donor. Clicking a donor name or its View button opens the Location page focused on that donor's assigned hospital. The map shows the hospital pin, not the donor's home address.

**Coordinate note:** the included coordinates are approximate reference pins for the academic prototype. Verify the exact hospital entrance/coordinates before any real-world use.

## Project structure
```text
LifeDrop/
├── backend/
│   └── src/
│       ├── config/ models/ controllers/ routes/ middleware/
│       ├── data.js
│       ├── seed.js
│       └── server.js
├── frontend/
│   └── src/ (pages, components, Redux features, tests)
├── docs/
├── docker-compose.yml
└── README.md
```

## 1. Configure MongoDB and administrator credentials
1. Create a MongoDB Atlas cluster and database user.
2. Allow your current development IP in Atlas Network Access.
3. Copy the MongoDB connection string.
4. Create `backend/.env` by copying `backend/.env.example`.
5. Set your own `MONGO_URI`, a long random `JWT_SECRET`, and private administrator details.

Example `backend/.env`:
```env
PORT=5000
MONGO_URI=mongodb+srv://USERNAME:PASSWORD@YOUR-CLUSTER/lifedrop?retryWrites=true&w=majority
JWT_SECRET=replace_with_a_long_random_secret
CLIENT_URL=http://localhost:5173
ADMIN_NAME=LifeDrop Administrator
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=replace_with_a_strong_password
```
Never upload `.env` or share the administrator password. The `.env` file is excluded by `.gitignore`.

## 2. Install and run
From the project root:
```bash
npm install
npm run install:all
```
Terminal 1:
```bash
npm run dev --prefix backend
```
Terminal 2:
```bash
npm run dev --prefix frontend
```
Open `http://localhost:5173`. API health check: `http://localhost:5000/api/health`.

## 3. Add demonstration data (optional)
After configuring `backend/.env`:
```bash
npm run seed --prefix backend
```
The seed script is non-destructive: it creates the eight hospitals and inserts sample donors, donations, requests, and inventory only when the relevant collections are empty. It does not clear existing records. Use fictional data only.

## 4. Test and build
```bash
npm test --prefix frontend
npm run build --prefix frontend
```
Run both commands and confirm they pass before submission. Do not claim test success unless the commands complete successfully on your computer.

## 5. Docker
Configure `backend/.env`, then run from the project root:
```bash
docker compose up --build
```
Frontend: `http://localhost:5173` · Backend: `http://localhost:5000`.

## 6. Main functions
- Administrator login; public registration removed.
- Dashboard statistics.
- Donor CRUD with required hospital selection and automatic coordinate assignment.
- Hospital directory with eight saved locations and map display.
- Donor-to-hospital navigation from Donor Management to Location.
- Donation records linked to donors; creating/deleting records adjusts inventory.
- Blood request CRUD with validation and inventory checks when fulfilled.
- Blood inventory management and low-stock indicators.
- About Us page for team contributions and references.
- Server-side authorization, validation, and business rules.

## 7. Before handing in
- Replace team placeholders in About Us with the actual names, roles, and references.
- Enter your MongoDB Atlas URI and private admin credentials in `backend/.env`.
- Run the app, test every CRUD operation, verify all eight map pins, run tests/build, and capture evidence/video.
- Create your own GitHub repository and push the source code (never `.env`).
- Deploy using your own hosting account and configure the environment variables; deployment cannot be completed from this archive alone.
- Complete the required prototype, signed undertaking, screen recording, and viva preparation according to your instructor's brief.

## Academic-use notice
This is an educational prototype using approximate hospital pins and potentially fictional sample records. It is not a real medical/emergency service. Do not use it for clinical decisions or operational donor dispatch. Confirm donor consent, data protection, hospital details, and all coordinates before any real deployment.
