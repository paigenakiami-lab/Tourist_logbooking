import { type Tourist, type InsertTourist, type AdminSettings } from "@shared/schema";
import { MemStorage, type IStorage } from "./storage";
import { MongoStorage } from "./mongodb-storage";

class StorageManager implements IStorage {
  private currentStorage: IStorage;

  constructor() {
    this.currentStorage = new MemStorage();
  }

  switchToMongo() {
    this.currentStorage = new MongoStorage();
    console.log('Switched to MongoDB storage');
  }

  async getTourists(): Promise<Tourist[]> {
    return this.currentStorage.getTourists();
  }

  async getTouristById(id: string): Promise<Tourist | undefined> {
    return this.currentStorage.getTouristById(id);
  }

  async createTourist(tourist: InsertTourist): Promise<Tourist> {
    return this.currentStorage.createTourist(tourist);
  }

  async deleteTourist(id: string): Promise<boolean> {
    return this.currentStorage.deleteTourist(id);
  }

  async getTouristsByDate(date: string): Promise<Tourist[]> {
    return this.currentStorage.getTouristsByDate(date);
  }

  async searchTourists(query: string): Promise<Tourist[]> {
    return this.currentStorage.searchTourists(query);
  }

  async getAdminSettings(): Promise<AdminSettings> {
    return this.currentStorage.getAdminSettings();
  }
}

export const storage = new StorageManager();