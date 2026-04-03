import { serve } from "@hono/node-server";
import crypto from "crypto";
import { Hono } from "hono";
import { deleteCookie, getCookie, setCookie } from "hono/cookie";

const app = new Hono();

// THE GUEST LIST (State) - In reality, this would be Redis or a Database
const sessionStore = new Map();

// 1. LOGIN (Getting put on the guest list)
app.post("/login", (c) => {
    const username = "Kofi"; // Simulating a successful password check

    // Generate a random Session ID
    const sessionId = crypto.randomUUID();

    // Server remembers the user in its memory (The Database Bottleneck)
    sessionStore.set(sessionId, { username: username, role: "VIP" });

    // Give the browser a cookie with JUST the Session ID - there so many options to play with
    setCookie(c, "sessionId", sessionId, { httpOnly: true });

    return c.json({ message: "Logged in! You are on the Guest List." });
});

// 2. DASHBOARD (Checking the guest list)
app.get("/dashboard", (c) => {
    // Get the ID from the cookie
    const sessionId = getCookie(c, "sessionId");

    if (!sessionId) return c.text("Who are you? (No Cookie)", 401);

    // SERVER OVERHEAD: Must check the database on EVERY request
    const user = sessionStore.get(sessionId);

    if (!user) return c.text("Not on the list! (Invalid Session)", 401);

    return c.json({
        message: `Welcome to the VIP section, ${user.username}!`,
        food: "Expensive Wine & Extra Protein",
    });
});

// 3. LOGOUT (Instant Revocation)
app.post("/logout", (c) => {
    const sessionId = getCookie(c, "sessionId");

    // INSTANT REVOCATION: We cross them off the list immediately
    if (sessionId) sessionStore.delete(sessionId);
    deleteCookie(c, "sessionId");

    return c.text("Logged out instantly!");
});

serve({ fetch: app.fetch, port: 3000 }, () => {
    console.log("Session App running on http://localhost:3000");
});
