async function isChatbotEnabled(db) {
  const [rows] = await db.execute(
    `SELECT setting_value
     FROM app_settings
     WHERE setting_key = ?`,
    ["chatbot_enabled"]
  );

  return rows[0]?.setting_value === "true";
}

async function setChatbotEnabled(db, enabled) {
  await db.execute(
    `INSERT INTO app_settings
      (setting_key, setting_value)
     VALUES (?, ?)
     ON DUPLICATE KEY UPDATE setting_value = ?`,
    [
      "chatbot_enabled",
      String(enabled),
      String(enabled)
    ]
  );

  return enabled;
}

module.exports = {
  isChatbotEnabled,
  setChatbotEnabled
};