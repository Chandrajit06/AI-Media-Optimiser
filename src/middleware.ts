import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server'
import { NextResponse } from 'next/server';

const isPublicRoutes = createRouteMatcher([
    "/sign-in",
    "/sign-up",
    "/home",
    "/",
])

const isPublicApiRoutes = createRouteMatcher([
    "/api/videos",
])

export default clerkMiddleware(async (auth, req) => {
    const {userId} = await auth();
    const currentUrl = new URL(req.url);
    const isAccessingHome = currentUrl.pathname === "/home";
    const isAccessingApiRoute = currentUrl.pathname.startsWith("/api");

    if(userId && isPublicRoutes(req) && !isAccessingHome){
        return NextResponse.redirect(new URL("/home", req.url));
    }
    if(!userId){
        if(isAccessingApiRoute && !isPublicApiRoutes(req)){
            return NextResponse.redirect(new URL("/sign-in", req.url));
        }
        if(!isPublicRoutes(req) && !isPublicApiRoutes(req) ){
            return NextResponse.redirect(new URL("/sign-in", req.url))
        }
    }
    return NextResponse.next();
})

export const config = {
  matcher: [
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    '/(api|trpc)(.*)',
    '/__clerk/(.*)',
  ],
}


/*
This is a Next.js middleware that uses Clerk for authentication. It runs before every matching request and decides: "Should this person see this page, or get sent somewhere else?"
createRouteMatcher creates helper functions that return true if a request URL matches one of the listed paths.
publicRoutes: pages anyone can visit without logging in
publicApiRoutes: API endpoints anyone can call without logging in
Clerk tells who the user is. If they're logged in, userId has a value. If not, it's null.

If user is logged in and visit /login, /signup, or /, get redirected to /home.
if user is logged-out,
Protected API route (an /api/... path but not in the public list) → sent to /login
Protected page (not in either public list) → sent to /login
*/