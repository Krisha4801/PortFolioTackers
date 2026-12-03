import mongoose from 'mongoose';
import Portfolio from '../models/Portfolio.js';

const getPortfolio = (userId) => Portfolio.findOneAndUpdate({ user: userId }, { $setOnInsert: { user: userId } }, { new: true, upsert: true });
const pickAsset = ({ name, symbol, type, quantity, purchasePrice, currentPrice, notes }) => ({ name, symbol, type, quantity, purchasePrice, currentPrice, notes });

export const listAssets = async (req, res, next) => {
  try {
    const portfolio = await getPortfolio(req.user.id);
    let assets = portfolio.assets;
    const { search, type, sort = 'name', order = 'asc', page = '1', limit = '100' } = req.query;
    if (search) assets = assets.filter((asset) => `${asset.name} ${asset.symbol || ''}`.toLowerCase().includes(search.toLowerCase()));
    if (type) assets = assets.filter((asset) => asset.type === type);
    const allowedSorts = ['name', 'currentPrice', 'quantity', 'type', 'createdAt'];
    const sortKey = allowedSorts.includes(sort) ? sort : 'name';
    assets = [...assets].sort((a, b) => String(a[sortKey]).localeCompare(String(b[sortKey]), undefined, { numeric: true }) * (order === 'desc' ? -1 : 1));
    const safeLimit = Math.min(100, Math.max(1, Number.parseInt(limit, 10) || 100));
    const safePage = Math.max(1, Number.parseInt(page, 10) || 1);
    return res.json({ assets: assets.slice((safePage - 1) * safeLimit, safePage * safeLimit), total: assets.length, page: safePage, pages: Math.ceil(assets.length / safeLimit) });
  } catch (error) { return next(error); }
};

export const createAsset = async (req, res, next) => {
  try {
    const { name, quantity, purchasePrice, currentPrice } = req.body;
    if (!name?.trim() || [quantity, purchasePrice, currentPrice].some((value) => !Number.isFinite(Number(value)) || Number(value) < 0)) {
      return res.status(400).json({ message: 'Name and non-negative numeric quantity, purchasePrice, and currentPrice are required' });
    }
    const portfolio = await getPortfolio(req.user.id);
    portfolio.assets.push(pickAsset(req.body));
    await portfolio.save();
    return res.status(201).json({ asset: portfolio.assets.at(-1) });
  } catch (error) { return next(error); }
};

export const updateAsset = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.assetId)) return res.status(404).json({ message: 'Asset not found' });
    const portfolio = await getPortfolio(req.user.id);
    const asset = portfolio.assets.id(req.params.assetId);
    if (!asset) return res.status(404).json({ message: 'Asset not found' });
    Object.assign(asset, pickAsset({ ...asset.toObject(), ...req.body }));
    await portfolio.save();
    return res.status(200).json({ asset });
  } catch (error) { return next(error); }
};

export const patchAsset = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.assetId)) return res.status(404).json({ message: 'Asset not found' });
    const portfolio = await getPortfolio(req.user.id);
    const asset = portfolio.assets.id(req.params.assetId);
    if (!asset) return res.status(404).json({ message: 'Asset not found' });
    for (const [key, value] of Object.entries(req.body)) if (['name', 'symbol', 'type', 'quantity', 'purchasePrice', 'currentPrice', 'notes'].includes(key)) asset[key] = value;
    await portfolio.save();
    return res.status(200).json({ asset });
  } catch (error) { return next(error); }
};

export const deleteAsset = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.assetId)) return res.status(404).json({ message: 'Asset not found' });
    const portfolio = await getPortfolio(req.user.id);
    const asset = portfolio.assets.id(req.params.assetId);
    if (!asset) return res.status(404).json({ message: 'Asset not found' });
    asset.deleteOne();
    await portfolio.save();
    return res.status(200).json({ message: 'Asset deleted' });
  } catch (error) { return next(error); }
};
