# AI Media Optimiser

A full-stack web app to compress videos and resize images for social media. Users sign in, upload media, and Cloudinary handles the optimisation.

## Features

- **Authentication** with Clerk (sign up, sign in, protected routes)
- **Video upload** with automatic compression and MP4 conversion
- **Video library** showing thumbnail, hover preview, duration, original vs compressed size and compression percentage
- **Social Share** tool that crops an uploaded image to Instagram, Twitter, Facebook and LinkedIn sizes using smart (AI) cropping, with PNG download

## Tech Stack

| Area | Tools |
| --- | --- |
| Framework | Next.js (App Router), React, TypeScript |
| Auth | Clerk |
| Media | Cloudinary, next-cloudinary |
| Database | Prisma ORM |
| Styling | Tailwind CSS, daisyUI |
| Other | Axios, Lucide icons, Day.js, filesize |

## Getting Started

### 1. Clone and install

```bash
git clone https://github.com/<your-username>/<your-repo>.git
cd <your-repo>
npm install
```

### 2. Set up environment variables

Create a `.env` file in the project root:

```env
# Clerk
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=

# Cloudinary
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

# Database (used by Prisma)
DATABASE_URL=
```


### 3. Set up the database

```bash
npx prisma migrate dev
npx prisma generate
```

### 4. Run the app

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## How It Works

1. The user uploads a file from the browser.
2. A Next.js API route checks the user's session with Clerk.
3. The route streams the file to Cloudinary, which compresses it.
4. For videos, the details are saved in the database with Prisma: title, description, Cloudinary ID, sizes and duration.
5. The home page lists the videos and builds thumbnail, preview and download URLs from the stored Cloudinary ID.

## Project Structure

```
app/
├── page.tsx                  # Landing page
├── (auth)/                   # Clerk sign-in and sign-up pages
├── (app)/
│   ├── layout.tsx            # Sidebar and navbar
│   ├── home/page.tsx         # Video library
│   ├── video-upload/page.tsx # Video upload form
│   └── social-share/page.tsx # Image resizer
└── api/
    ├── videos/route.ts       # Get all videos
    ├── video-upload/route.ts # Upload and compress a video
    └── image-upload/route.ts # Upload an image
components/
└── VideoCard.tsx
middleware.ts                 # Route protection
types/index.ts
```

## License

This project is open source and available for further improvements.