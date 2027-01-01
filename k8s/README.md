\# Student-SkillSwap Kubernetes Deployment



\## Architecture



The application is deployed using Kubernetes with three components:



1\. Frontend - React application served using Nginx.

2\. Backend - Node.js and Express API.

3\. Database - MongoDB 8.



\## Kubernetes Resources



| Resource | Name | Purpose |

|---|---|---|

| Namespace | skillswap | Isolates application resources |

| Deployment | frontend | Runs frontend |

| Deployment | backend | Runs backend |

| Deployment | mongodb | Runs MongoDB |

| Service | frontend | Exposes frontend using NodePort |

| Service | backend | Internal backend communication |

| Service | mongodb | Internal database communication |

| PVC | mongodb-pvc | Persistent database storage |

| PVC | uploads-pvc | Persistent upload storage |

| Secret | backend-secret | Stores backend environment variables |



\## Deployment Steps



\### 1. Build Docker images



```powershell

docker build -t skillswap-backend:local ./backend

docker build -t skillswap-frontend:local ./frontend

