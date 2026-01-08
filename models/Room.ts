import mongoose, { Schema, Document, Model } from 'mongoose'

export interface IRoom extends Document {
  _id: mongoose.Types.ObjectId
  name: string
  officeId: mongoose.Types.ObjectId
  capacity?: number
  amenities?: string[] | Record<string, any>
  description?: string
  createdAt: Date
  updatedAt: Date
}

const RoomSchema = new Schema<IRoom>(
  {
    name: {
      type: String,
      required: [true, 'Room name is required'],
      trim: true,
    },
    officeId: {
      type: Schema.Types.ObjectId,
      ref: 'Office',
      required: [true, 'Office ID is required'],
    },
    capacity: {
      type: Number,
      min: 1,
    },
    amenities: {
      type: Schema.Types.Mixed,
    },
    description: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
)

const Room: Model<IRoom> = mongoose.models.Room || mongoose.model<IRoom>('Room', RoomSchema)

export default Room


