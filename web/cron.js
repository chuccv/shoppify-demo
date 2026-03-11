import { todoRepository } from "./helpers/todoRepository.js";

// Thông thường sẽ chạy bằng cron module (như node-cron),
// đây là cách đơn giản dùng setInterval để gọi mỗi 24 giờ.
const ONE_DAY_MS = 24 * 60 * 60 * 1000;

setInterval(async () => {
  try {
    console.log("[Cron] Bắt đầu xóa 5 task cũ nhất...");
    const deletedCount = await todoRepository.deleteOldestTodos();
    console.log(`[Cron] Đã xóa thành công ${deletedCount} task.`);
  } catch (error) {
    console.error("[Cron] Lỗi khi chạy cron xóa task:", error.message);
  }
}, ONE_DAY_MS);

console.log("[Cron] Đã khởi tạo job xóa task mỗi 24h.");
