import mongoose, { Schema, Document, Model } from 'mongoose'

export interface INotification extends Document {
  _id: mongoose.Types.ObjectId
  userId: mongoose.Types.ObjectId
  type: 'request_received' | 'request_approved' | 'request_denied' | 'request_cancelled'
  message: string
  relatedRequestId?: mongoose.Types.ObjectId
  read: boolean
  createdAt: Date
}

const NotificationSchema = new Schema<INotification>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User ID is required'],
    },
    type: {
      type: String,
      enum: ['request_received', 'request_approved', 'request_denied', 'request_cancelled'],
      required: [true, 'Notification type is required'],
    },
    message: {
      type: String,
      required: [true, 'Message is required'],
      trim: true,
    },
    relatedRequestId: {
      type: Schema.Types.ObjectId,
      ref: 'RoomRequest',
    },
    read: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
)

// Index for efficient queries
NotificationSchema.index({ userId: 1, read: 1, createdAt: -1 })

const Notification: Model<INotification> =
  mongoose.models.Notification || mongoose.model<INotification>('Notification', NotificationSchema)

export default Notification


