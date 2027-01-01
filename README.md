# Student SkillSwap

Peer-to-peer learning and teaching platform for college students, built with the MERN stack
(MongoDB, Express, React with Vite, Node.js), JWT + bcrypt authentication and Multer uploads.

## Requirements

* Node.js 20.19 or newer (tested on 22)
* MongoDB running locally (MongoDB Community Server), or a MongoDB Atlas connection string

## 1\. Install

```bash
cd backend
npm install

cd ../frontend
npm install
```

## 2\. Configure MongoDB

Copy `.env.example` to `backend/.env`.

```
# macOS / Linux (run from the project folder)
cp .env.example backend/.env

# Windows
copy .env.example backend\\.env
```

|Variable|Meaning|
|-|-|
|`MONGO\_URI`|Local: `mongodb://127.0.0.1:27017/student\_skillswap`. Atlas: your `mongodb+srv://...` string|
|`JWT\_SECRET`|Any long random text (change it)|
|`PORT`|API port, default 5000. If you change it, update `frontend/vite.config.js` too|
|`CLIENT\_URL`|Frontend address allowed by CORS|
|`FACULTY\_EMAIL`, `FACULTY\_PASSWORD`|Faculty account created on first start|

The database and collections are created automatically.

## 3\. Run

Use two terminals.

```bash
# Terminal 1
cd backend
npm start          # http://localhost:5000  (npm run dev restarts on file changes)

# Terminal 2
cd frontend
npm run dev        # open http://localhost:5173
```

Optional demo data: `cd backend \&\& npm run seed`

|Account|Email|Password|
|-|-|-|
|Faculty|faculty@skillswap.edu|faculty123|
|Peer teacher (after seed)|priya@student.edu|student123|
|Learner (after seed)|rahul@student.edu|student123|

## 4\. Run with Docker

### Prerequisites

* Docker Desktop installed and running.
* Docker Compose (included with Docker Desktop).

### Start the application

Run this command from the project root:

```bash
docker compose up -d --build

## Demo script

1. Register a student, click \*\*Become a peer teacher\*\*, add subjects and save.
2. In a private window, register a second student, find the teacher and request a session.
   (Two tabs in the same window share one login, so use a private window or another browser.)
3. Teacher: \*\*Incoming Requests\*\* → Accept. \*\*Scheduled Sessions\*\* → Start, then End.
4. Teacher: \*\*Session Photos\*\* → upload a JPG or PNG (no session needs to be chosen).
5. Faculty: \*\*Hourly Rates\*\* → set a rate, then \*\*Review Photos\*\* → Approve.
6. Faculty: \*\*Payments\*\* → Mark paid. Teacher: check \*\*Earnings\*\*.

Hours are measured from real Start and End times, so a session ended after a few seconds counts as
0.00 h. For a demo with visible money, run the seed: it includes a finished 1.5 hour session that
Priya can upload a photo for.

## Rules

- Compensation = approved hours × hourly rate. A session counts only after its photo is approved.
- The default rate is ₹200 per hour. The rate is saved with each payment at approval time, so later
  rate changes do not alter old payments.
- A teacher can upload a photo at any time. If a finished session has no photo yet, the upload is
  linked to the newest such session automatically; only linked photos add hours and payment.
- Each session has at most one photo. A rejected photo can be replaced.
- A teacher can have only one ongoing session at a time.

## Folder structure

```

Student-SkillSwap/
├── backend/
│   ├── config/        env loading, database connection
│   ├── controllers/   logic for each resource
│   ├── middleware/    JWT/role checks, Multer upload
│   ├── models/        User, Subject, TeacherProfile, SessionRequest, Session, SessionProof, Payment
│   ├── routes/        index.js (all REST routes)
│   ├── uploads/       uploaded photographs
│   ├── seed.js
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/  Layout, shared UI
│   │   ├── context/     login state
│   │   ├── pages/       Public, Student, Teacher, Faculty pages
│   │   ├── services/    Axios, data loading, formatting
│   │   ├── App.jsx      routes
│   │   └── main.jsx
│   └── vite.config.js
├── postman\_collection.json
├── .env.example
└── .gitignore

```

## API

All routes start with `/api`. Everything except `/auth/\*` needs `Authorization: Bearer <token>`.

| Method and path | Who |
|---|---|
| POST `/auth/register`, `/auth/login`, `/auth/faculty-login` | public |
| GET, PUT `/users/profile` | logged in |
| GET `/users` | faculty |
| GET `/subjects` | logged in |
| POST `/teachers/enable` | student |
| GET `/teachers/me`, PUT `/teachers/subjects` | teacher |
| GET `/teachers`, `/teachers/:id` | logged in |
| PUT `/teachers/:id/rate` | faculty |
| POST, GET `/requests` (`?as=teacher` for incoming) | student |
| PUT `/requests/:id/accept`, `/requests/:id/reject` | teacher |
| GET `/sessions` (`?as=teacher`) | logged in |
| POST `/sessions/start`, PUT `/sessions/:id/end` | teacher |
| POST `/proofs/upload` (form-data: `photo`) | teacher |
| GET `/proofs` | faculty: all, student: own |
| PUT `/proofs/:id/approve`, `/proofs/:id/reject` (`reason`) | faculty |
| GET `/payments` | faculty: all, student: own |
| PUT `/payments/:id/mark-paid` | faculty |

To test with Postman, import `postman\_collection.json`, run a login request (the token is saved
automatically), and replace `ID` in a URL with a real `\_id` from a list response.

## Limitations

- "Mark paid" only records the payment. There is no payment gateway.
- No password reset, email notifications, or cancelling/rescheduling of sessions.
- Lists are not paginated and do not refresh live; reload the page to see another user's changes.
- Uploaded photos are served as static files, so anyone who has a photo's exact URL can open it.





\## DevOps Deployment



This project uses Docker, Jenkins, and Kubernetes for containerization, continuous integration, and application deployment.



\### 1. Docker



Docker Compose runs the frontend, backend, and MongoDB services together.



```bash

docker compose up -d --build

```



Check running containers:



```bash

docker compose ps

```



Stop the application:



```bash

docker compose down

```



\### 2. Jenkins CI Pipeline



Jenkins is integrated with the GitHub repository using a Jenkins Pipeline.



The pipeline performs:

\- GitHub source code checkout.

\- Backend dependency installation and validation.

\- Backend syntax checking.

\- Frontend dependency installation.

\- Frontend production build using Vite.

\- Backend Docker image build.



The pipeline is configured using the `Jenkinsfile` in the project root.



\### 3. Kubernetes Deployment (Kind)



The application is deployed to a local Kubernetes cluster using Kind.



\*\*Prerequisites:\*\* Docker Desktop, kubectl, and Kind.



Create the Kubernetes namespace:



```bash

kubectl apply -f k8s/namespace.yaml

```



Create the backend secret using your environment configuration:



```bash

kubectl create secret generic backend-secret --from-env-file=backend/.env -n skillswap

```



Build Docker images:



```bash

docker build -t skillswap-backend:local ./backend

docker build -t skillswap-frontend:local ./frontend

```



Load images into the Kind cluster:



```bash

kind load docker-image skillswap-backend:local --name k8s-cluster

kind load docker-image skillswap-frontend:local --name k8s-cluster

```



Deploy MongoDB, backend, and frontend:



```bash

kubectl apply -f k8s/mongodb.yaml

kubectl apply -f k8s/backend.yaml

kubectl apply -f k8s/frontend.yaml

```



Check deployment status:



```bash

kubectl get pods -n skillswap

kubectl get services -n skillswap

```



Access the application using port forwarding:



```bash

kubectl port-forward service/frontend 8081:80 -n skillswap

```



Open: http://localhost:8081



\*\*Note:\*\* Keep the port-forward terminal running while accessing the application. The Kubernetes backend secret must contain the Kubernetes MongoDB service URI (`mongodb://mongodb:27017/student\_skillswap`), not the local Docker Compose URI.

