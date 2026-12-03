import mongoose from 'mongoose';

const assetSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  symbol: { type: String, trim: true, uppercase: true, maxlength: 12 },
  type: { type: String, enum: ['stock', 'fund', 'gold', 'cash', 'other'], default: 'other' },
  quantity: { type: Number, required: true, min: 0 },
  purchasePrice: { type: Number, required: true, min: 0 },
  currentPrice: { type: Number, required: true, min: 0 },
  notes: { type: String, maxlength: 500, default: '' }
}, { timestamps: true });
const portfolioSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  assets: [assetSchema]
}, { timestamps: true });
export default mongoose.model('Portfolio', portfolioSchema);
