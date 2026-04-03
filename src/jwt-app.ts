import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { SignJWT, jwtVerify } from "jose";

const app = new Hono();

// THE MATH SECRET - If this leaks, anyone can print fake wristbands!
const SECRET_KEY = new TextEncoder().encode("my-super-secret-wedding-key-2026");

// 1. LOGIN (Getting the tamper-proof wristband)
app.post("/login", async (c) => {
    const username = "Ama"; // Simulating a successful password check

    // Create the JWT (The Wristband)
    const token = await new SignJWT({ username: username, role: "VIP" })
        .setProtectedHeader({ alg: "HS256" })
        .setIssuedAt()
        .setExpirationTime("2h") // Token lives for 2 hours
        .sign(SECRET_KEY);

    // We give the client the whole token. The server remembers NOTHING.
    return c.json({
        message: "Logged in! Here is your Wristband.",
        token: token,
    });
});

// 2. DASHBOARD (Checking the wristband)
app.get("/dashboard", async (c) => {
    // Client sends token in the Authorization header (e.g., Bearer eyJhb...)
    const authHeader = c.req.header("Authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return c.text("Who are you? (No Wristband)", 401);
    }

    const token = authHeader.split(" ")[1];

    try {
        // SERVER EFFICIENCY: No database lookup! Just cryptographic verification.
        const { payload } = await jwtVerify(token, SECRET_KEY);

        return c.json({
            message: `Welcome to the VIP section, ${payload.username}!`,
            food: "Expensive Wine & Extra Protein",
        });
    } catch (err) {
        // Math failed (wrong secret, tampered data, or expired token)
        return c.text("Fake or Expired Wristband!", 401);
    }
});

// 3. LOGOUT (The "Stale Data" Problem)
app.post("/logout", (c) => {
    // We CANNOT instantly destroy a JWT on the server without adding a database (which defeats the purpose).
    // The client just deletes it from their local storage.
    return c.text(
        "You threw your wristband away. (But technically it's still valid until it expires!)",
    );
});

serve({ fetch: app.fetch, port: 3001 }, () => {
    console.log("JWT App running on http://localhost:3001");
});
