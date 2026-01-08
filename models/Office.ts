import mongoose, { Schema, Document, Model } from 'mongoose'

export interface IOffice extends Document {
  _id: mongoose.Types.ObjectId
  name: string
  description?: string
  adminId: mongoose.Types.ObjectId
  createdAt: Date
  updatedAt: Date
}

const OfficeSchema = new Schema<IOffice>(
  {
    name: {
      type: String,
      required: [true, 'Office name is required'],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    adminId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Office admin is required'],
    },
  },
  {
    timestamps: true,
  }
)

const Office: Model<IOffice> = mongoose.models.Office || mongoose.model<IOffice>('Office', OfficeSchema)

export default Office


