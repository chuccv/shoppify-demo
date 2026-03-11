import { db } from "../firebase.js";

const COLLECTION_NAME = "todoTasks";

export const todoRepository = {
  // Lấy danh sách tasks có phân trang và search
  getTodos: async (page = 1, limitNum = 10, search = "") => {
    try {
      let query = db.collection(COLLECTION_NAME);

      if (search) {
        query = query
          .where("title", ">=", search)
          .where("title", "<=", search + "\uf8ff");
      } else {
        query = query.orderBy("createdAt", "desc");
      }

      const allSnapshot = await query.get();
      const allDocs = [];
      allSnapshot.forEach(doc => {
        allDocs.push({ id: doc.id, ...doc.data() });
      });

      const total = allDocs.length;
      const startIndex = (page - 1) * limitNum;
      const paginated = allDocs.slice(startIndex, startIndex + limitNum);

      return {
        data: paginated,
        total,
        page: Number(page),
        limit: Number(limitNum)
      };
    } catch (err) {
      console.error("[todoRepository.getTodos] Error:", err.message);
      throw err;
    }
  },

  // Tạo task mới
  createTodo: async (data) => {
    const docRef = await db.collection(COLLECTION_NAME).add({
      ...data,
      createdAt: new Date().toISOString()
    });
    return { id: docRef.id, ...data };
  },

  // Cập nhật task
  updateTodo: async (id, data) => {
    await db.collection(COLLECTION_NAME).doc(id).update({
      ...data,
      updatedAt: new Date().toISOString()
    });
    return { id, ...data };
  },

  // Xóa task
  deleteTodo: async (id) => {
    await db.collection(COLLECTION_NAME).doc(id).delete();
    return { id };
  },

  // Xóa 5 bản ghi cũ nhất (cho cron job)
  deleteOldestTodos: async () => {
    const snapshot = await db.collection(COLLECTION_NAME)
      .orderBy("createdAt", "asc")
      .limit(5)
      .get();

    const batch = db.batch();
    snapshot.forEach(doc => {
      batch.delete(doc.ref);
    });
    await batch.commit();
    return snapshot.size;
  }
};
