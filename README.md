# Booking Calendar Syncing - Web Version

**Automated calendar synchronization and cleaning schedule generation for short term rental properties**

A web application that fetches booking calendars from Booking.com (and other platforms), parses ICS files, and automatically generates cleaning schedules based on checkout dates.

## The Problem

Short term rental platforms like Booking.com and Airbnb don't provide API access to most property managers. However, they do provide public ICS calendar files showing when properties are booked. 

**Challenges:**
- Different platforms have different ICS formats
- Properties often list on multiple platforms simultaneously
- Need to detect checkout dates to schedule cleanings
- Must handle same day turnarounds vs standard cleanings

## The Solution

This system:
- Fetches ICS files from multiple booking platform URLs
- Uses platform specific parsers to handle format differences
- Merges bookings from multiple calendars per property
- Detects changeover days (checkout = cleaning needed)
- Identifies same day turnarounds automatically
- Displays everything in an interactive calendar interface

## Tech Stack

**Backend:**
- Node.js + Express
- node ical (ICS parsing)
- axios (HTTP requests)
- Platform specific parsers (Airbnb, Booking.com)

**Frontend:**
- React 18
- FullCalendar (interactive calendar UI)
- Lucide React (icons)
- CSS Modules (styling)

## Quick Start

### Prerequisites
- Node.js 16 or higher
- npm or yarn

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/HD-03/Booking-Calendar-Syncing---Web-Version.git
cd Booking-Calendar-Syncing---Web-Version
```

2. **Install backend dependencies**
```bash
cd backend
npm install
```

3. **Install frontend dependencies**
```bash
cd ../frontend
npm install
```

4. **Start the backend** (Terminal 1)
```bash
cd backend
npm start
```

You should see:
```
============================================================
RoomOps Calendar Sync Backend
============================================================
Server running on http://localhost:5000
============================================================
```

6. **Start the frontend** (Terminal 2)
```bash
cd frontend
npm start
```

Browser will automatically open to `http://localhost:3000`
