import type { Express, Request } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { z } from "zod";
import { createHash } from "crypto";

// Extend Express Request to include client IP
interface RequestWithIP extends Request {
  clientIp?: string;
}

// Middleware to get client IP address
function getClientIP(req: RequestWithIP): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string') {
    return forwarded.split(',')[0].trim();
  }
  return req.ip || req.socket.remoteAddress || 'unknown';
}

// URL extraction regex patterns
const TIKTOK_REGEX = /https?:\/\/(www\.)?(tiktok\.com|vm\.tiktok\.com)\/[^\s]+/gi;
const DOUYIN_REGEX = /https?:\/\/(www\.)?(douyin\.com|v\.douyin\.com)\/[^\s]+/gi;

function extractVideoURL(text: string): string | null {
  // Try TikTok first
  const tiktokMatch = text.match(TIKTOK_REGEX);
  if (tiktokMatch && tiktokMatch.length > 0) {
    return tiktokMatch[0];
  }

  // Try Douyin
  const douyinMatch = text.match(DOUYIN_REGEX);
  if (douyinMatch && douyinMatch.length > 0) {
    return douyinMatch[0];
  }

  return null;
}

function extractVideoID(url: string): string {
  // For TikTok: extract video ID from URL
  const tiktokVideoMatch = url.match(/\/video\/(\d+)/);
  if (tiktokVideoMatch) {
    return tiktokVideoMatch[1];
  }

  // For short URLs or Douyin, create a hash
  const hash = createHash('md5').update(url).digest('hex');
  return hash.substring(0, 12);
}

// Simulated video quality options (in real implementation, this would come from API)
const VIDEO_QUALITIES = ['720p', '1080p', 'HD'];

export async function registerRoutes(app: Express): Promise<Server> {
  // POST /api/extract - Extract URL from text
  app.post("/api/extract", async (req: RequestWithIP, res) => {
    try {
      const { text } = req.body;

      if (!text || typeof text !== 'string') {
        return res.status(400).json({
          success: false,
          error: "Text is required"
        });
      }

      const ipAddress = getClientIP(req);
      const userAgent = req.headers['user-agent'] || 'unknown';
      const extractedUrl = extractVideoURL(text);

      if (!extractedUrl) {
        // Log the failed extraction attempt
        await storage.createActivityLog({
          ipAddress,
          userAgent,
          inputText: text,
          extractedUrl: null,
          status: 'no_url',
          videoId: null,
          quality: null,
          errorMessage: 'No valid TikTok or Douyin URL found',
        });

        return res.json({
          success: false,
          extracted_url: null
        });
      }

      // Log successful extraction
      await storage.createActivityLog({
        ipAddress,
        userAgent,
        inputText: text,
        extractedUrl: extractedUrl,
        status: 'extracted',
        videoId: null,
        quality: null,
        errorMessage: null,
      });

      return res.json({
        success: true,
        extracted_url: extractedUrl
      });
    } catch (error) {
      console.error('Extract error:', error);
      return res.status(500).json({
        success: false,
        error: "Internal server error"
      });
    }
  });

  // POST /api/download - Process video download
  app.post("/api/download", async (req: RequestWithIP, res) => {
    try {
      const { url, originalText } = req.body;

      if (!url || typeof url !== 'string') {
        return res.status(400).json({
          success: false,
          error: "URL is required"
        });
      }

      const ipAddress = getClientIP(req);
      const userAgent = req.headers['user-agent'] || 'unknown';
      const videoId = extractVideoID(url);
      const inputText = originalText || url;

      // Check if video was already downloaded
      const existingDownload = await storage.getDownloadByVideoId(videoId);

      if (existingDownload) {
        // Log duplicate attempt
        console.log('[DUPLICATE] Video already downloaded:', videoId);
        console.log('[DUPLICATE] Logging activity:', { ipAddress, status: 'duplicate', videoId });
        
        await storage.createActivityLog({
          ipAddress,
          userAgent,
          inputText,
          extractedUrl: url,
          status: 'duplicate',
          videoId,
          quality: existingDownload.quality,
          errorMessage: 'Video already downloaded',
        });
        
        console.log('[DUPLICATE] Activity logged successfully');

        return res.json({
          success: false,
          duplicate: true,
          video_id: videoId,
          quality: existingDownload.quality,
          previous_download_date: existingDownload.createdAt,
          message: "Video ini sudah pernah di-download."
        });
      }

      // Simulate video processing (in real implementation, this would fetch from TikTok/Douyin API)
      const quality = VIDEO_QUALITIES[Math.floor(Math.random() * VIDEO_QUALITIES.length)];
      const downloadUrl = `https://example.com/downloads/${videoId}.mp4`; // Simulated URL

      // Create download record
      await storage.createDownload({
        videoId,
        url,
        quality,
        status: 'success',
      });

      // Log successful download
      await storage.createActivityLog({
        ipAddress,
        userAgent,
        inputText,
        extractedUrl: url,
        status: 'success',
        videoId,
        quality,
        errorMessage: null,
      });

      return res.json({
        success: true,
        video_id: videoId,
        download_url: downloadUrl,
        quality,
        message: "Video ready for download"
      });
    } catch (error) {
      console.error('Download error:', error);
      
      // Log failed download
      try {
        const ipAddress = getClientIP(req);
        const userAgent = req.headers['user-agent'] || 'unknown';
        
        await storage.createActivityLog({
          ipAddress,
          userAgent,
          inputText: req.body.originalText || req.body.url || '',
          extractedUrl: req.body.url || null,
          status: 'failed',
          videoId: null,
          quality: null,
          errorMessage: error instanceof Error ? error.message : 'Unknown error',
        });
      } catch (logError) {
        console.error('Failed to log error:', logError);
      }

      return res.status(500).json({
        success: false,
        error: "Failed to process download"
      });
    }
  });

  // Admin endpoints
  app.get("/api/admin/stats", async (req, res) => {
    try {
      const stats = await storage.getStats();
      return res.json(stats);
    } catch (error) {
      console.error('Stats error:', error);
      return res.status(500).json({ error: "Failed to fetch stats" });
    }
  });

  app.get("/api/admin/activity-logs", async (req, res) => {
    try {
      const logs = await storage.getAllActivityLogs();
      return res.json(logs);
    } catch (error) {
      console.error('Activity logs error:', error);
      return res.status(500).json({ error: "Failed to fetch activity logs" });
    }
  });

  app.get("/api/admin/top-ips", async (req, res) => {
    try {
      const topIPs = await storage.getTopIPs();
      return res.json(topIPs);
    } catch (error) {
      console.error('Top IPs error:', error);
      return res.status(500).json({ error: "Failed to fetch top IPs" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
