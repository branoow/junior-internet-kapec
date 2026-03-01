import { httpRouter } from "convex/server";
import { httpAction } from "./_generated/server";
import { internal } from "./_generated/api";
import { auth } from "./auth";

const http = httpRouter();

// Add auth routes
auth.addHttpRoutes(http);

// Stripe webhook endpoint
http.route({
  path: "/stripe-webhook",
  method: "POST",
  handler: httpAction(async (ctx, request) => {
    const signature = request.headers.get("stripe-signature");
    const body = await request.text();

    if (!signature) {
      return new Response("Missing signature", { status: 400 });
    }

    // In production, verify webhook signature here
    // const event = stripe.webhooks.constructEvent(
    //   body,
    //   signature,
    //   process.env.STRIPE_WEBHOOK_SECRET!
    // );

    try {
      const event = JSON.parse(body);

      // Handle different event types
      await ctx.runMutation(internal.payments.handleWebhook, {
        type: event.type,
        data: event.data,
      });

      return new Response(JSON.stringify({ received: true }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    } catch (error) {
      console.error("Webhook error:", error);
      return new Response("Webhook error", { status: 400 });
    }
  }),
});

// Geolocation endpoint - get location from IP
http.route({
  path: "/get-location",
  method: "GET",
  handler: httpAction(async (ctx, request) => {
    try {
      // Get client IP from request headers
      const forwarded = request.headers.get("x-forwarded-for");
      const ip = forwarded ? forwarded.split(",")[0] : "8.8.8.8"; // fallback for local dev

      // Use ipapi.co free tier (no API key needed, 1000 requests/day)
      const response = await fetch(`https://ipapi.co/${ip}/json/`);

      if (!response.ok) {
        throw new Error("Geolocation API failed");
      }

      const data = await response.json();

      // Format as "City, Country Code"
      const location = data.city && data.country_code
        ? `${data.city}, ${data.country_code}`
        : data.country_name || "Unknown";

      return new Response(JSON.stringify({ location }), {
        status: 200,
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*", // Allow CORS for local dev
        },
      });
    } catch (error) {
      console.error("Geolocation error:", error);
      return new Response(JSON.stringify({ location: null }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }
  }),
});

export default http;
