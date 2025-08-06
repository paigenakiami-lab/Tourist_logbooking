import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage-manager";
import { insertTouristSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Get all tourists
  app.get("/api/tourists", async (req, res) => {
    try {
      const tourists = await storage.getTourists();
      res.json(tourists);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch tourists" });
    }
  });

  // Create new tourist entry
  app.post("/api/tourists", async (req, res) => {
    try {
      const validatedData = insertTouristSchema.parse(req.body);
      const tourist = await storage.createTourist(validatedData);
      res.status(201).json(tourist);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Validation error", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to create tourist entry" });
      }
    }
  });

  // Delete tourist entry
  app.delete("/api/tourists/:id", async (req, res) => {
    try {
      const success = await storage.deleteTourist(req.params.id);
      if (success) {
        res.json({ message: "Tourist entry deleted successfully" });
      } else {
        res.status(404).json({ message: "Tourist entry not found" });
      }
    } catch (error) {
      res.status(500).json({ message: "Failed to delete tourist entry" });
    }
  });

  // Get tourists by date
  app.get("/api/tourists/date/:date", async (req, res) => {
    try {
      const tourists = await storage.getTouristsByDate(req.params.date);
      res.json(tourists);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch tourists by date" });
    }
  });

  // Search tourists
  app.get("/api/tourists/search", async (req, res) => {
    try {
      const query = req.query.q as string;
      if (!query) {
        return res.status(400).json({ message: "Search query is required" });
      }
      const tourists = await storage.searchTourists(query);
      res.json(tourists);
    } catch (error) {
      res.status(500).json({ message: "Failed to search tourists" });
    }
  });

  // Admin authentication
  app.post("/api/admin/login", async (req, res) => {
    try {
      const { password } = req.body;
      const settings = await storage.getAdminSettings();
      
      if (password === settings.password) {
        res.json({ success: true, message: "Authentication successful" });
      } else {
        res.status(401).json({ success: false, message: "Invalid password" });
      }
    } catch (error) {
      res.status(500).json({ message: "Authentication failed" });
    }
  });

  // Get statistics
  app.get("/api/admin/stats", async (req, res) => {
    try {
      const allTourists = await storage.getTourists();
      const today = new Date().toISOString().split('T')[0];
      const todayTourists = await storage.getTouristsByDate(today);
      
      // Calculate week and month stats
      const now = new Date();
      const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      
      const weekTourists = allTourists.filter(t => new Date(t.timestamp) >= weekAgo);
      const monthTourists = allTourists.filter(t => new Date(t.timestamp) >= monthAgo);
      
      res.json({
        totalVisitors: allTourists.length,
        todayVisitors: todayTourists.length,
        weekVisitors: weekTourists.length,
        monthVisitors: monthTourists.length,
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch statistics" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
