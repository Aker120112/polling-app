# Polling App

A modern, full-stack polling and voting application built with Next.js, Supabase, and Tailwind CSS.

## Features

- User authentication (register, login, logout)
- Create, view, and vote on polls
- Supports single, multiple, and ranked choice voting
- Real-time poll results with charts (bar and pie)
- Export results as CSV, PNG, or PDF
- Share polls via direct link, QR code, or social media
- Public/private polls and poll expiration
- Responsive, accessible UI

## Getting Started

### Prerequisites
- Node.js (v18+ recommended)
- npm or yarn
- Supabase project (see below)

### Installation
```bash
git clone https://github.com/Aker120112/polling-app.git
cd polling-app
npm install
```

### Environment Variables
Create a `.env.local` file in the root directory and add:
```
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
NEXT_PUBLIC_BASE_URL=http://localhost:3000
```

### Database Setup
- Run the SQL files in `supabase/migrations/` on your Supabase project.
- Configure authentication and RLS as needed.

### Running the App
```bash
npm run dev
```
Visit [http://localhost:3000](http://localhost:3000) in your browser.

## Usage
- Register or log in
- Create a new poll and share it
- Vote and view real-time results
- Export or share results as needed

## Screenshots
<!-- Add screenshots here if available -->

## AI Reflection
This project was developed with the assistance of GitHub Copilot and other AI tools. AI helped with scaffolding, code suggestions, documentation, and code review. Human oversight ensured code quality, clarity, and best practices.

## License
[MIT](LICENSE)

---
*Parts of this README and codebase were AI-generated and reviewed by a human.*
