# CloudServe — DevOps & Deployment Guide

## Architecture Pipeline

1. **Code**: React 18 (Vite) frontend + Java Lambda backend (`ApiHandler`).
2. **CI Build & Test** (`.github/workflows/deploy.yml`):
   - `frontend-ci`: Installs Node dependencies, runs production `npm run build` and smoke checks.
   - `backend-ci`: Runs `mvn clean test package` to verify all JUnit 5 tests and package the shaded Lambda JAR.
3. **Frontend Deployment**:
   - **GitHub Pages** (automatic on push to `main`/`master` when enabled): Publishes the responsive React SPA so it works anytime, anywhere with zero backend dependency via built-in Smart Demo + Local Persistence mode, or connects to your live API Gateway when configured.
   - **AWS S3 + CloudFront** (optional production hosting): Upload `frontend/dist` to the S3 bucket created by `template.yaml`.
4. **Backend & Infrastructure Deployment (AWS SAM)**:
   - Configure GitHub repository secrets:
     - `AWS_ROLE_ARN` (IAM OIDC role for GitHub Actions)
     - `AWS_REGION` (e.g., `ap-south-1` or `us-east-1`)
     - `SAM_STACK_NAME` (e.g., `cloudserve-prod`)
     - `CORS_ALLOWED_ORIGIN` (your CloudFront or GitHub Pages domain)

## Local Development

### Frontend
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173`.

### Backend
```bash
cd backend
mvn clean test
mvn package
```

### AWS SAM Manual Deploy
```bash
sam build
sam deploy --guided
```
After `sam deploy`, copy the stack outputs (`ApiUrl`, `UserPoolId`, `UserPoolClientId`) into `frontend/.env.production`:
```env
VITE_API_BASE_URL=https://xxxx.execute-api.region.amazonaws.com/prod
VITE_COGNITO_USER_POOL_ID=region_xxxxxxxx
VITE_COGNITO_CLIENT_ID=xxxxxxxxxxxxxxxxxxxxxxxxxx
VITE_COGNITO_REGION=region
```
