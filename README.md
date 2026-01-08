# Caleb - Open Calendar

**Flexible scheduling and calendar management for university events and activities.**

*Partido State University Room Scheduling System*

## Overview

Caleb is a full-stack web application built with Next.js 14, TypeScript, MongoDB, and NextAuth.js for managing room scheduling at Partido State University. The system allows administrators to manage offices and rooms, users to request room usage, and office administrators to approve or deny requests.

## Features

### Authentication & Authorization
- User registration and login (email/password)
- Role-based access control (Admin, Office Admin, Regular User)
- Protected routes and API endpoints
- Session management with NextAuth.js

### Admin Features
- Create and manage offices
- Create and manage rooms assigned to offices
- View all room requests across the system
- Manage user roles

### Office Admin Features
- View room requests for their office's rooms
- Approve/deny room requests
- Manage their office's rooms and details
- View calendar of their office's room schedules

### User Features
- Browse available rooms with search/filter capabilities
- View room details (capacity, amenities, location)
- Request room usage (date, time, purpose, attendees)
- Create recurring room requests (daily, weekly, monthly)
- Edit/cancel pending requests
- View personal request history
- Calendar view of approved requests (personal and all offices)

### Notification System
- Email notifications when requests are made
- Email notifications when requests are approved/denied
- In-app notification center
- Real-time updates for request status changes

### Calendar View
- Multiple view modes (month, week, day)
- Color-coded by office
- Click events to view request details
- Filter by office

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: NextAuth.js
- **Email**: Resend API
- **UI**: Tailwind CSS with custom components
- **Calendar**: FullCalendar
- **Forms**: React Hook Form with Zod validation

## Getting Started

### Prerequisites

- Node.js 18+ and npm/yarn/pnpm
- MongoDB (local or MongoDB Atlas)
- Resend account (for email notifications)

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd Carmen
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env.local` file in the root directory:
```env
MONGODB_URI=mongodb://localhost:27017/caleb
NEXTAUTH_SECRET=your-secret-key-here-generate-with-openssl-rand-base64-32
NEXTAUTH_URL=http://localhost:3000
RESEND_API_KEY=your-resend-api-key-here
```

4. Generate a NextAuth secret:
```bash
openssl rand -base64 32
```

5. Run the development server:
```bash
npm run dev
```

6. Open [http://localhost:3000](http://localhost:3000) in your browser.

### Environment Variables

- `MONGODB_URI` - MongoDB connection string (e.g., `mongodb://localhost:27017/caleb` or MongoDB Atlas URI)
- `NEXTAUTH_SECRET` - Secret for NextAuth.js (generate with `openssl rand -base64 32`)
- `NEXTAUTH_URL` - Application URL (e.g., `http://localhost:3000`)
- `RESEND_API_KEY` - Resend API key for email notifications
- `RESEND_FROM_EMAIL` (optional) - Email address to send from (defaults to Resend onboarding email)

## Project Structure

```
Carmen/
├── app/                    # Next.js App Router
│   ├── (auth)/            # Auth routes
│   ├── (dashboard)/       # Protected dashboard routes
│   ├── api/               # API routes
│   └── layout.tsx         # Root layout
├── components/            # React components
│   ├── ui/               # Reusable UI components
│   ├── calendar/         # Calendar components
│   ├── forms/            # Form components
│   └── layout/           # Layout components
├── lib/                  # Utilities and configurations
│   ├── mongodb.ts        # MongoDB connection
│   ├── auth.ts           # NextAuth config
│   ├── email.ts          # Email service
│   └── utils.ts          # Utility functions
├── models/               # Mongoose models
│   ├── User.ts
│   ├── Office.ts
│   ├── Room.ts
│   ├── RoomRequest.ts
│   └── Notification.ts
└── types/                # TypeScript type definitions
```

## Database Schema

### User Model
- email (unique, required)
- password (hashed, required)
- name (required)
- role (enum: 'admin', 'office_admin', 'user')
- timestamps

### Office Model
- name (required)
- description
- adminId (reference to User)
- timestamps

### Room Model
- name (required)
- officeId (reference to Office, required)
- capacity
- amenities (array or object)
- description
- timestamps

### RoomRequest Model
- userId (reference to User, required)
- roomId (reference to Room, required)
- startDateTime (required)
- endDateTime (required)
- purpose (required)
- attendees
- status (enum: 'pending', 'approved', 'denied', 'cancelled')
- recurringPattern (optional)
- approvedBy (reference to User, optional)
- approvedAt (optional)
- timestamps

### Notification Model
- userId (reference to User, required)
- type (enum: 'request_received', 'request_approved', 'request_denied', 'request_cancelled')
- message (required)
- relatedRequestId (reference to RoomRequest, optional)
- read (boolean, default: false)
- createdAt

## Usage

1. **Register a new account** at `/register`
2. **Log in** at `/login`
3. **Admin users** can:
   - Create offices at `/dashboard/admin/offices`
   - Create rooms at `/dashboard/admin/rooms`
4. **All users** can:
   - Request rooms at `/dashboard/requests/new`
   - View their requests at `/dashboard/requests`
   - View calendar at `/dashboard/calendar`
   - View notifications at `/dashboard/notifications`

## Development

```bash
# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run linter
npm run lint
```

## License

This project is for Partido State University.

## Support

For issues and questions, please contact the development team.


