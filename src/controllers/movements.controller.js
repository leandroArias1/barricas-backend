const db = require('../config/db');

const getMovements = async (req, res) => {
  const { winery_id } = req.user;

  const client = await db.connect();

  try {
    const result = await client.query(
      `
      SELECT
        id,
        barrel_id,
        lot_id,
        action_id,
        user_id,
        winery_id,
        scanned_at
      FROM movements
      WHERE winery_id = $1
      ORDER BY scanned_at DESC
      `,
      [winery_id]
    );

    return res.status(200).json({
      success: true,
      data: result.rows
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: 'Error interno'
    });
  } finally {
    client.release();
  }
};

module.exports = {
  getMovements
};
