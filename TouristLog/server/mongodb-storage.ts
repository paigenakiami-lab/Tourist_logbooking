import { Tourist } from './mongodb';
import { type Tourist as TouristType, type InsertTourist, type AdminSettings } from '@shared/schema';

export class MongoStorage {
  private adminSettings: AdminSettings = { password: "admin123" };

  async getTourists(): Promise<TouristType[]> {
    try {
      const tourists = await Tourist.find().sort({ timestamp: -1 });
      return tourists.map(tourist => ({
        id: tourist._id.toString(),
        controlNumber: tourist.controlNumber,
        name: tourist.name,
        phone: tourist.phone,
        email: tourist.email,
        timestamp: tourist.timestamp
      }));
    } catch (error) {
      console.error('Error fetching tourists:', error);
      return [];
    }
  }

  async getTouristById(id: string): Promise<TouristType | undefined> {
    try {
      const tourist = await Tourist.findById(id);
      if (!tourist) return undefined;
      
      return {
        id: tourist._id.toString(),
        controlNumber: tourist.controlNumber,
        name: tourist.name,
        phone: tourist.phone,
        email: tourist.email,
        timestamp: tourist.timestamp
      };
    } catch (error) {
      console.error('Error fetching tourist by ID:', error);
      return undefined;
    }
  }

  async createTourist(insertTourist: InsertTourist): Promise<TouristType> {
    try {
      const controlNumber = this.generateControlNumber();
      
      const tourist = new Tourist({
        ...insertTourist,
        controlNumber
      });
      
      const savedTourist = await tourist.save();
      
      return {
        id: savedTourist._id.toString(),
        controlNumber: savedTourist.controlNumber,
        name: savedTourist.name,
        phone: savedTourist.phone,
        email: savedTourist.email,
        timestamp: savedTourist.timestamp
      };
    } catch (error) {
      console.error('Error creating tourist:', error);
      throw new Error('Failed to create tourist entry');
    }
  }

  async deleteTourist(id: string): Promise<boolean> {
    try {
      const result = await Tourist.findByIdAndDelete(id);
      return result !== null;
    } catch (error) {
      console.error('Error deleting tourist:', error);
      return false;
    }
  }

  async getTouristsByDate(date: string): Promise<TouristType[]> {
    try {
      const startDate = new Date(date);
      const endDate = new Date(date);
      endDate.setDate(endDate.getDate() + 1);
      
      const tourists = await Tourist.find({
        timestamp: {
          $gte: startDate,
          $lt: endDate
        }
      }).sort({ timestamp: -1 });
      
      return tourists.map(tourist => ({
        id: tourist._id.toString(),
        controlNumber: tourist.controlNumber,
        name: tourist.name,
        phone: tourist.phone,
        email: tourist.email,
        timestamp: tourist.timestamp
      }));
    } catch (error) {
      console.error('Error fetching tourists by date:', error);
      return [];
    }
  }

  async searchTourists(query: string): Promise<TouristType[]> {
    try {
      const tourists = await Tourist.find({
        $or: [
          { name: { $regex: query, $options: 'i' } },
          { phone: { $regex: query, $options: 'i' } },
          { email: { $regex: query, $options: 'i' } },
          { controlNumber: { $regex: query, $options: 'i' } }
        ]
      }).sort({ timestamp: -1 });
      
      return tourists.map(tourist => ({
        id: tourist._id.toString(),
        controlNumber: tourist.controlNumber,
        name: tourist.name,
        phone: tourist.phone,
        email: tourist.email,
        timestamp: tourist.timestamp
      }));
    } catch (error) {
      console.error('Error searching tourists:', error);
      return [];
    }
  }

  async getAdminSettings(): Promise<AdminSettings> {
    return this.adminSettings;
  }

  private generateControlNumber(): string {
    const date = new Date();
    const year = date.getFullYear().toString().slice(-2);
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    const randomNum = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    return `TL${year}${month}${day}-${randomNum}`;
  }
}