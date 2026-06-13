import {
  doc, setDoc, deleteDoc, collection,
  getDocs, query, orderBy
} from "firebase/firestore";
import { db } from "../config/firebase";

function articleId(article) {
  return btoa(article.url).replace(/[^a-zA-Z0-9]/g, "").slice(0, 40);
}

export async function addBookmark(userId, article) {
  const id = articleId(article);
  await setDoc(doc(db, "users", userId, "bookmarks", id), {
    ...article,
    savedAt: new Date().toISOString(),
  });
}

export async function removeBookmark(userId, article) {
  const id = articleId(article);
  await deleteDoc(doc(db, "users", userId, "bookmarks", id));
}

export async function getBookmarks(userId) {
  const q = query(
    collection(db, "users", userId, "bookmarks"),
    orderBy("savedAt", "desc")
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => d.data());
}

export function getArticleId(article) {
  return articleId(article);
}
