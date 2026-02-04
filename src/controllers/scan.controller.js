const db = require('../config/db');

exports.scanBarrel = async (req, res) => {
  try {
    const userId = req.user.userId; // 👈 OJO ACÁ
    const { barrelId, lotId, actionId } = req.body;

    const result = await db.query(`
      SELECT b.id, b.winery_id
      FROM barrels b
      JOIN wineries w ON w.id = b.winery_id
      WHERE b.id = $1
        AND b.lot_id = $2
        AND b.is_active = true
        AND w.owner_id = $3
    `, [barrelId, lotId, userId]);

    if (result.rowCount === 0) {
      return res.status(403).json({
        success: false,
        message: 'La barrica no pertenece a una bodega del usuario'
      });
    }

    const wineryId = result.rows[0].winery_id;

    await db.query(`
      INSERT INTO movements (
        barrel_id,
        lot_id,
        winery_id,
        action_id,
        user_id,
        scanned_at,
        source
      ) VALUES (
        $1, $2, $3, $4, $5, NOW(), 'single_scan'
      )
    `, [barrelId, lotId, wineryId, actionId, userId]);

    return res.json({ success: true });

  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false });
  }
};
