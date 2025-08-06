import { type Tourist, type InsertTourist, type AdminSettings } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getTourists(): Promise<Tourist[]>;
  getTouristById(id: string): Promise<Tourist | undefined>;
  createTourist(tourist: InsertTourist): Promise<Tourist>;
  deleteTourist(id: string): Promise<boolean>;
  getTouristsByDate(date: string): Promise<Tourist[]>;
  searchTourists(query: string): Promise<Tourist[]>;
  getAdminSettings(): Promise<AdminSettings>;
}

export class MemStorage implements IStorage {
  private tourists: Map<string, Tourist>;
  private adminSettings: AdminSettings;

  constructor() {
    this.tourists = new Map();
    this.adminSettings = { password: "admin123" };
  }

  async getTourists(): Promise<Tourist[]> {
    return Array.from(this.tourists.values()).sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );
  }

  async getTouristById(id: string): Promise<Tourist | undefined> {
    return this.tourists.get(id);
  }

  async createTourist(insertTourist: InsertTourist): Promise<Tourist> {
    const id = randomUUID();
    const controlNumber = this.generateControlNumber();
    const tourist: Tourist = {
      ...insertTourist,
      id,
      controlNumber,
      timestamp: new Date(),
    };
    this.tourists.set(id, tourist);
    return tourist;
  }

  private generateControlNumber(): string {
    const date = new Date();
    const year = date.getFullYear().toString().slice(-2);
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    const count = Array.from(this.tourists.values()).length + 1;
    return `TL${year}${month}${day}-${count.toString().padStart(4, '0')}`;
  }

  async deleteTourist(id: string): Promise<boolean> {
    return this.tourists.delete(id);
  }

  async getTouristsByDate(date: string): Promise<Tourist[]> {
    const tourists = await this.getTourists();
    return tourists.filter(tourist => {
      const touristDate = new Date(tourist.timestamp).toISOString().split('T')[0];
      return touristDate === date;
    });
  }

  async searchTourists(query: string): Promise<Tourist[]> {
    const tourists = await this.getTourists();
    const lowercaseQuery = query.toLowerCase();
    return tourists.filter(tourist =>
      tourist.name.toLowerCase().includes(lowercaseQuery) ||
      tourist.phone.toLowerCase().includes(lowercaseQuery) ||
      tourist.email.toLowerCase().includes(lowercaseQuery) ||
      tourist.controlNumber.toLowerCase().includes(lowercaseQuery)
    );
  }

  async getAdminSettings(): Promise<AdminSettings> {
    return this.adminSettings;
  }
}

// MemStorage is already exported above as export class MemStorage
