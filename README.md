# Investment Referral Platform

This is a full-stack MERN application that allows users to invest in different plans and earn daily ROI based on the selected investment plan. The platform also includes a multi-level referral system where users can earn referral income when people in their referral network receive ROI. Daily ROI and referral rewards are processed automatically using a scheduled cron job.

## Tech Stack

### Frontend
- React.js
- Tailwind CSS
- React Router

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- Node Cron

---

## Features

- User registration and login using JWT authentication
- Multiple investment plans
- Daily ROI calculation
- Multi-level referral income
- Wallet and transaction history
- Dashboard to track investments and earnings
- Automated daily cron job for ROI processing
- MongoDB transactions for consistent database updates

---

## Project Structure

```
frontend/
backend/
README.md
```

---

## Getting Started

### Backend

```bash
cd backend
npm install
npm run dev
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

---

## Environment Variables

Create a `.env` file inside the `backend` folder.

```env
MONGODB_URI=your_mongodb_uri

PORT=4000

JWT_ACCESS_SECRET=your_access_secret
JWT_REFRESH_SECRET=your_refresh_secret

ACCESS_TOKEN_TTL=15m
REFRESH_TOKEN_TTL=30d

COOKIE_DOMAIN=localhost

CRON_TIMEZONE=Asia/Kolkata
```

---

## Running the Cron Job

To run the ROI processing manually:

```bash
npm run cron:run-once
```

---

## API Documentation

The Postman collection is available in:

```
backend/Nexachain-Investment-Backend.postman_collection.json
```

---

## Assumptions

- ROI is calculated once per day for active investments.
- Referral income is generated from the ROI earned by referred users.
- MongoDB transactions are used to keep related database operations consistent.
- JWT is used to secure authenticated API endpoints.

---

## Notes

This project was built as part of a technical assessment. The focus was on implementing the required business logic, maintaining a modular backend architecture, and providing a clean and functional React dashboard.
