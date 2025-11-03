const mongoose = require('mongoose');

const preferencesSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true,
  },
  dataSharing: {
    type: Boolean,
    default: false,
  },
  pushNotifications: {
    type: Boolean,
    default: true,
  },
  emailNotifications: {
    type: Boolean,
    default: false,
  },
  smsNotifications: {
    type: Boolean,
    default: false,
  },
  reminderFrequency: {
    type: String,
    enum: ['hourly', 'daily', 'weekly'],
    default: 'daily',
  },
  preferredMetrics: [{
    type: String,
    enum: ['steps', 'heartRate', 'sleep', 'weight', 'bloodPressure', 'calories', 'water', 'exercise'],
}],
theme: {
type: String,
enum: ['light', 'dark', 'auto'],
default: 'auto',
},
language: {
type: String,
default: 'en',
},
}, {
timestamps: true,
});
// Index for faster queries
module.exports = mongoose.model('Preferences', preferencesSchema);