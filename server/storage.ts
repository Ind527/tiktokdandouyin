import { downloads, activityLogs, type Download, type InsertDownload, type ActivityLog, type InsertActivityLog } from "@shared/schema";
import { db } from "./db";
import { eq, desc, sql, gte } from "drizzle-orm";

export interface IStorage {
  createDownload(download: InsertDownload): Promise<Download>;
  getDownloadByVideoId(videoId: string): Promise<Download | undefined>;
  getAllDownloads(): Promise<Download[]>;
  
  createActivityLog(log: InsertActivityLog): Promise<ActivityLog>;
  getAllActivityLogs(): Promise<ActivityLog[]>;
  
  getStats(): Promise<{
    totalDownloads: number;
    uniqueUsers: number;
    todayDownloads: number;
    successRate: string;
  }>;
  
  getTopIPs(): Promise<Array<{ ipAddress: string; count: number }>>;
}

export class DatabaseStorage implements IStorage {
  async createDownload(insertDownload: InsertDownload): Promise<Download> {
    const [download] = await db
      .insert(downloads)
      .values(insertDownload)
      .returning();
    return download;
  }

  async getDownloadByVideoId(videoId: string): Promise<Download | undefined> {
    const [download] = await db
      .select()
      .from(downloads)
      .where(eq(downloads.videoId, videoId));
    return download || undefined;
  }

  async getAllDownloads(): Promise<Download[]> {
    return await db.select().from(downloads).orderBy(desc(downloads.createdAt));
  }

  async createActivityLog(insertLog: InsertActivityLog): Promise<ActivityLog> {
    const [log] = await db
      .insert(activityLogs)
      .values(insertLog)
      .returning();
    return log;
  }

  async getAllActivityLogs(): Promise<ActivityLog[]> {
    return await db.select().from(activityLogs).orderBy(desc(activityLogs.createdAt));
  }

  async getStats(): Promise<{
    totalDownloads: number;
    uniqueUsers: number;
    todayDownloads: number;
    successRate: string;
  }> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const totalDownloadsResult = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(downloads);
    
    const uniqueUsersResult = await db
      .select({ count: sql<number>`count(distinct ${activityLogs.ipAddress})::int` })
      .from(activityLogs);
    
    const todayDownloadsResult = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(activityLogs)
      .where(gte(activityLogs.createdAt, today));
    
    const successLogsResult = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(activityLogs)
      .where(eq(activityLogs.status, 'success'));
    
    const totalLogsResult = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(activityLogs);

    const totalDownloads = totalDownloadsResult[0]?.count || 0;
    const uniqueUsers = uniqueUsersResult[0]?.count || 0;
    const todayDownloads = todayDownloadsResult[0]?.count || 0;
    const successLogs = successLogsResult[0]?.count || 0;
    const totalLogs = totalLogsResult[0]?.count || 0;
    
    const successRate = totalLogs > 0 
      ? ((successLogs / totalLogs) * 100).toFixed(1)
      : "0";

    return {
      totalDownloads,
      uniqueUsers,
      todayDownloads,
      successRate,
    };
  }

  async getTopIPs(): Promise<Array<{ ipAddress: string; count: number }>> {
    const result = await db
      .select({
        ipAddress: activityLogs.ipAddress,
        count: sql<number>`count(*)::int`,
      })
      .from(activityLogs)
      .groupBy(activityLogs.ipAddress)
      .orderBy(desc(sql`count(*)`))
      .limit(10);

    return result;
  }
}

export const storage = new DatabaseStorage();
