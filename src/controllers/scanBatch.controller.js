const db = require('../config/db');

const scanBatch = async (req, res) => {
  const { lot_id, action_id, barrel_ids } = req.body;
  const { user_id } = req.user;

  // 1️⃣ Validación básica
  if (!lot_id || !action_id || !Array.isArray(barrel_ids) || barrel_ids.length === 0) {
    return res.status(400).json({
      success: false,
      message: 'Datos inválidos para escaneo por lote'
    });
  }

  const client = await db.connect();

  try {
    const errors = [];
    let inserted = 0;

    // 2️⃣ Obtener barricas válidas del sistema (una sola query)
    const barrelsResult = await client.query(
      `
      SELECT 
        b.id,
        b.lot_id,
        b.winery_id
      FROM barrels b
      JOIN wineries w ON w.id = b.winery_id
      WHERE b.id = ANY($1)
        AND b.is_active = true
        AND w.owner_id = $2
      `,
      [barrel_ids, user_id]
    );

    const barrelsMap = new Map(
      barrelsResult.rows.map(b => [b.id, b])
    );

    for (const barrel_id of barrel_ids) {
      const barrel = barrelsMap.get(barrel_id);

      // 3️⃣ Barrica inexistente o de otra bodega
      if (!barrel) {
        errors.push({
          barrel_id,
          reason: 'La barrica no existe o no pertenece a tu bodega'
        });
        continue;
      }

      // 4️⃣ Lote incorrecto
      if (barrel.lot_id !== lot_id) {
        errors.push({
          barrel_id,
          reason: 'La barrica no pertenece al lote seleccionado'
        });
        continue;
      }

      // 5️⃣ Verificar duplicado
      const duplicated = await client.query(
        `
        SELECT 1
        FROM movements
        WHERE barrel_id = $1
          AND lot_id = $2
          AND action_id = $3
        LIMIT 1
        `,
        [barrel_id, lot_id, action_id]
      );

      if (duplicated.rows.length > 0) {
        errors.push({
          barrel_id,
          reason: 'La barrica ya fue escaneada con esta acción'
        });
        continue;
      }

      // 6️⃣ Insertar movimiento
      await client.query(
        `
        INSERT INTO movements (
          barrel_id,
          lot_id,
          winery_id,
          action_id,
          user_id,
          source,
          scanned_at
        ) VALUES ($1, $2, $3, $4, $5, 'batch_scan', NOW())
        `,
        [
          barrel_id,
          lot_id,
          barrel.winery_id,
          action_id,
          user_id
        ]
      );

      inserted++;
    }

    return res.status(200).json({
      success: true,
      summary: {
        total: barrel_ids.length,
        inserted,
        errors: errors.length
      },
      errors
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
  scanBatch
};
