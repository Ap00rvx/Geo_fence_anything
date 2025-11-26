import Zone from '../model/Zone.js';

export const listZones = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    
    const zones = await Zone.find()
      .limit(limit)
      .skip((page - 1) * limit)
      .exec();

    const count = await Zone.countDocuments();

    res.status(200).json({
      zones,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      totalZones: count
    });
  } catch (error) {
    console.error('Error listing zones:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
};
