import mongoose, { Schema, Document, Model } from 'mongoose'

export interface IRecurringPattern {
  frequency: 'daily' | 'weekly' | 'monthly'
  endDate?: Date
  occurrences?: number
}

export interface IRoomRequest extends Document {
  _id: mongoose.Types.ObjectId
  userId: mongoose.Types.ObjectId
  roomId: mongoose.Types.ObjectId
  startDateTime: Date
  endDateTime: Date
  purpose: string
  attendees?: number
  status: 'pending' | 'approved' | 'denied' | 'cancelled'
  recurringPattern?: IRecurringPattern
  createdAt: Date
  updatedAt: Date
  approvedBy?: mongoose.Types.ObjectId
  approvedAt?: Date
}

const RecurringPatternSchema = new Schema<IRecurringPattern>(
  {
    frequency: {
      type: String,
      enum: ['daily', 'weekly', 'monthly'],
      required: true,
    },
    endDate: {
      type: Date,
    },
    occurrences: {
      type: Number,
      min: 1,
    },
  },
  { _id: false }
)

const RoomRequestSchema = new Schema<IRoomRequest>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User ID is required'],
    },
    roomId: {
      type: Schema.Types.ObjectId,
      ref: 'Room',
      required: [true, 'Room ID is required'],
    },
    startDateTime: {
      type: Date,
      required: [true, 'Start date and time is required'],
    },
    endDateTime: {
      type: Date,
      required: [true, 'End date and time is required'],
      validate: {
        validator: function (this: IRoomRequest, value: Date) {
          return value > this.startDateTime
        },
        message: 'End date and time must be after start date and time',
      },
    },
    purpose: {
      type: String,
      required: [true, 'Purpose is required'],
      trim: true,
    },
    attendees: {
      type: Number,
      min: 1,
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'denied', 'cancelled'],
      default: 'pending',
    },
    recurringPattern: {
      type: RecurringPatternSchema,
    },
    approvedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
    approvedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
)

// Index for efficient queries
RoomRequestSchema.index({ roomId: 1, startDateTime: 1, endDateTime: 1 })
RoomRequestSchema.index({ userId: 1, status: 1 })

const RoomRequest: Model<IRoomRequest> =
  mongoose.models.RoomRequest || mongoose.model<IRoomRequest>('RoomRequest', RoomRequestSchema)

export default RoomRequest


