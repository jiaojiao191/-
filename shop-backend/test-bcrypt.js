const bcrypt = require('bcryptjs');

const hash = '$2b$10$QshZ4ToE5fumk7ZyRNXBBu3JJk4LZ8mGt0nYmSbHcShNFOwxlMAUC';
console.log('Testing admin123:', bcrypt.compareSync('admin123', hash));
console.log('Testing admin:', bcrypt.compareSync('admin', hash));

// 生成新的 hash
const newHash = bcrypt.hashSync('admin123', 10);
console.log('New hash for admin123:', newHash);
console.log('Verify new hash:', bcrypt.compareSync('admin123', newHash));